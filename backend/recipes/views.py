from django.db.models import Avg, Count, Exists, OuterRef, Prefetch, Subquery
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsCreatorOrAdmin

from .models import Category, Comment, Favorite, Rating, Recipe
from .permissions import IsAuthorOrAdminOrReadOnly
from .serializers import (
    CategorySerializer,
    CommentSerializer,
    FavoriteSerializer,
    RateSerializer,
    RecipeDetailSerializer,
    RecipeListSerializer,
    RecipeWriteSerializer,
)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    lookup_field = "slug"

    def get_permissions(self):
        if self.request.method not in ("GET", "HEAD", "OPTIONS"):
            return [permissions.IsAdminUser()]
        return super().get_permissions()


class RecipeViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthorOrAdminOrReadOnly]
    filterset_fields = ("category__slug",)
    search_fields = ("title", "description", "ingredients__name")
    ordering_fields = ("created_at", "updated_at", "title")

    def get_queryset(self):
        qs = (
            Recipe.objects.all()
            .select_related("author", "category")
            .prefetch_related("steps")
            .annotate(
                avg_rating=Avg("ratings__score"),
                favorites_count=Count("favorited_by", distinct=True),
            )
            .distinct()
        )
        user = self.request.user
        if user and user.is_authenticated:
            fav_sub = Favorite.objects.filter(user=user, recipe=OuterRef("pk"))
            my_rating_sub = Rating.objects.filter(user=user, recipe=OuterRef("pk")).values("score")[:1]
            qs = qs.annotate(
                is_favorited=Exists(fav_sub),
                my_rating=Subquery(my_rating_sub),
            )
        return qs

    def get_serializer_class(self):
        if self.action in ("list",):
            return RecipeListSerializer
        if self.action in ("retrieve",):
            return RecipeDetailSerializer
        return RecipeWriteSerializer

    def get_permissions(self):
        if self.action in ("create",):
            return [IsCreatorOrAdmin()]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def favorite(self, request, pk=None):
        recipe = self.get_object()
        Favorite.objects.get_or_create(user=request.user, recipe=recipe)
        return Response({"detail": "Favorited."}, status=status.HTTP_200_OK)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def unfavorite(self, request, pk=None):
        recipe = self.get_object()
        Favorite.objects.filter(user=request.user, recipe=recipe).delete()
        return Response({"detail": "Unfavorited."}, status=status.HTTP_200_OK)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def rate(self, request, pk=None):
        recipe = self.get_object()
        serializer = RateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        score = serializer.validated_data["score"]
        Rating.objects.update_or_create(user=request.user, recipe=recipe, defaults={"score": score})
        return Response({"detail": "Rated.", "score": score}, status=status.HTTP_200_OK)

    @action(detail=True, methods=["get", "post"], permission_classes=[permissions.IsAuthenticatedOrReadOnly])
    def comments(self, request, pk=None):
        recipe = self.get_object()
        if request.method == "GET":
            qs = Comment.objects.filter(recipe=recipe).select_related("user")
            page = self.paginate_queryset(qs)
            serializer = CommentSerializer(page or qs, many=True)
            if page is not None:
                return self.get_paginated_response(serializer.data)
            return Response(serializer.data)

        if not request.user or not request.user.is_authenticated:
            return Response({"detail": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)
        serializer = CommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        Comment.objects.create(user=request.user, recipe=recipe, text=serializer.validated_data["text"])
        return Response({"detail": "Comment added."}, status=status.HTTP_201_CREATED)


class FavoriteViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = FavoriteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        recipe_qs = (
            Recipe.objects.all()
            .select_related("author", "category")
            .annotate(
                avg_rating=Avg("ratings__score"),
                favorites_count=Count("favorited_by", distinct=True),
            )
        )
        return Favorite.objects.filter(user=self.request.user).order_by("-created_at").prefetch_related(
            Prefetch("recipe", queryset=recipe_qs)
        )
