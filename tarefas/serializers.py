from django.utils import timezone
from rest_framework import serializers

from .models import Tarefa


class TarefaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tarefa
        fields = [
            "id",
            "titulo",
            "descricao",
            "responsavel",
            "prioridade",
            "status",
            "prazo",
            "ordem",
            "criado_em",
        ]
        read_only_fields = ["id", "criado_em"]

    def validate_titulo(self, value):
        titulo = value.strip()
        if len(titulo) < 3:
            raise serializers.ValidationError(
                "O título deve ter no mínimo 3 caracteres."
            )
        return titulo

    def validate_prazo(self, value):
        # A regra é aplicada na criação; tarefas existentes podem ser editadas
        # sem bloquear atualizações por causa de um prazo que ficou no passado.
        if self.instance is None and value < timezone.localdate():
            raise serializers.ValidationError(
                "O prazo não pode ser anterior à data de hoje."
            )
        return value
