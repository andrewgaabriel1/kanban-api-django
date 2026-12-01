from django.contrib import admin

from .models import Tarefa


@admin.register(Tarefa)
class TarefaAdmin(admin.ModelAdmin):
    list_display = (
        "id", "titulo", "responsavel", "prioridade", "status", "prazo", "ordem"
    )
    list_filter = ("status", "prioridade", "prazo")
    search_fields = ("titulo", "descricao", "responsavel")
    ordering = ("ordem", "prazo")
