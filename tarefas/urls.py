from rest_framework.routers import DefaultRouter

from .views import TarefaViewSet

router = DefaultRouter()
router.register("tarefas", TarefaViewSet, basename="tarefa")

urlpatterns = router.urls
