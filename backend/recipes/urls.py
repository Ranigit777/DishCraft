from rest_framework.routers import DefaultRouter

from .views import CategoryViewSet, FavoriteViewSet, RecipeViewSet

router = DefaultRouter()
router.register(r"categories", CategoryViewSet, basename="category")
router.register(r"recipes", RecipeViewSet, basename="recipe")
router.register(r"favorites", FavoriteViewSet, basename="favorite")

urlpatterns = router.urls

