import json

from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Category, Comment, Favorite, Ingredient, Rating, Recipe, RecipeIngredient, Step

User = get_user_model()


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "name", "slug")


class IngredientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ingredient
        fields = ("id", "name")


class RecipeIngredientWriteSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=120)
    quantity = serializers.CharField(max_length=40, required=False, allow_blank=True)
    unit = serializers.CharField(max_length=40, required=False, allow_blank=True)


class StepWriteSerializer(serializers.Serializer):
    order = serializers.IntegerField(min_value=1)
    text = serializers.CharField()


class RecipeListSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source="author.username", read_only=True)
    category = CategorySerializer(read_only=True)
    avg_rating = serializers.FloatField(read_only=True)
    favorites_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Recipe
        fields = (
            "id",
            "title",
            "description",
            "image",
            "prep_time_minutes",
            "cook_time_minutes",
            "category",
            "author_username",
            "created_at",
            "avg_rating",
            "favorites_count",
        )


class RecipeDetailSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source="author.username", read_only=True)
    category = CategorySerializer(read_only=True)
    ingredients = serializers.SerializerMethodField()
    steps = serializers.SerializerMethodField()
    avg_rating = serializers.FloatField(read_only=True)
    favorites_count = serializers.IntegerField(read_only=True)
    is_favorited = serializers.BooleanField(read_only=True)
    my_rating = serializers.IntegerField(read_only=True, allow_null=True)

    class Meta:
        model = Recipe
        fields = (
            "id",
            "title",
            "description",
            "image",
            "prep_time_minutes",
            "cook_time_minutes",
            "category",
            "author_username",
            "created_at",
            "updated_at",
            "ingredients",
            "steps",
            "avg_rating",
            "favorites_count",
            "is_favorited",
            "my_rating",
        )

    def get_ingredients(self, obj):
        rows = (
            RecipeIngredient.objects.filter(recipe=obj)
            .select_related("ingredient")
            .order_by("ingredient__name")
        )
        return [
            {
                "id": r.ingredient_id,
                "name": r.ingredient.name,
                "quantity": r.quantity,
                "unit": r.unit,
            }
            for r in rows
        ]

    def get_steps(self, obj):
        return [{"order": s.order, "text": s.text} for s in obj.steps.all().order_by("order")]


class RecipeWriteSerializer(serializers.ModelSerializer):
    category_slug = serializers.SlugField(required=False, allow_blank=True, write_only=True)
    ingredients = RecipeIngredientWriteSerializer(many=True, required=False, write_only=True)
    steps = StepWriteSerializer(many=True, required=False, write_only=True)

    class Meta:
        model = Recipe
        fields = (
            "id",
            "title",
            "description",
            "image",
            "prep_time_minutes",
            "cook_time_minutes",
            "category_slug",
            "ingredients",
            "steps",
        )

    def to_internal_value(self, data):
        # Support multipart form uploads where nested arrays arrive as JSON strings.
        if isinstance(data, dict):
            mutable = dict(data)
            for key in ("ingredients", "steps"):
                if key in mutable and isinstance(mutable[key], str) and mutable[key].strip():
                    try:
                        mutable[key] = json.loads(mutable[key])
                    except json.JSONDecodeError:
                        pass
            data = mutable
        return super().to_internal_value(data)

    def _set_category(self, recipe: Recipe, category_slug: str | None):
        if category_slug is None or category_slug == "":
            recipe.category = None
            recipe.save(update_fields=["category"])
            return
        category = Category.objects.get(slug=category_slug)
        recipe.category = category
        recipe.save(update_fields=["category"])

    def _set_ingredients(self, recipe: Recipe, ingredients_payload):
        if ingredients_payload is None:
            return
        RecipeIngredient.objects.filter(recipe=recipe).delete()
        for item in ingredients_payload:
            ing, _ = Ingredient.objects.get_or_create(name=item["name"].strip())
            RecipeIngredient.objects.create(
                recipe=recipe,
                ingredient=ing,
                quantity=item.get("quantity", ""),
                unit=item.get("unit", ""),
            )

    def _set_steps(self, recipe: Recipe, steps_payload):
        if steps_payload is None:
            return
        recipe.steps.all().delete()
        for step in steps_payload:
            Step.objects.create(recipe=recipe, order=step["order"], text=step["text"])

    def create(self, validated_data):
        category_slug = validated_data.pop("category_slug", None)
        ingredients_payload = validated_data.pop("ingredients", None)
        steps_payload = validated_data.pop("steps", None)

        recipe = Recipe.objects.create(**validated_data)
        if category_slug is not None:
            self._set_category(recipe, category_slug)
        self._set_ingredients(recipe, ingredients_payload)
        self._set_steps(recipe, steps_payload)
        return recipe

    def update(self, instance, validated_data):
        category_slug = validated_data.pop("category_slug", None)
        ingredients_payload = validated_data.pop("ingredients", None)
        steps_payload = validated_data.pop("steps", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if category_slug is not None:
            self._set_category(instance, category_slug)
        self._set_ingredients(instance, ingredients_payload)
        self._set_steps(instance, steps_payload)
        return instance


class CommentSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Comment
        fields = ("id", "user_username", "text", "created_at")


class RateSerializer(serializers.Serializer):
    score = serializers.IntegerField(min_value=1, max_value=5)


class FavoriteSerializer(serializers.ModelSerializer):
    recipe = RecipeListSerializer(read_only=True)

    class Meta:
        model = Favorite
        fields = ("id", "recipe", "created_at")

