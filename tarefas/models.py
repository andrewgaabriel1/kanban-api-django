from django.db import models


class Tarefa(models.Model):
    class Prioridade(models.TextChoices):
        BAIXA = "baixa", "Baixa"
        MEDIA = "media", "Média"
        ALTA = "alta", "Alta"

    class Status(models.TextChoices):
        A_FAZER = "a_fazer", "A fazer"
        FAZENDO = "fazendo", "Fazendo"
        FEITO = "feito", "Feito"

    titulo = models.CharField("Título", max_length=150)
    descricao = models.TextField("Descrição", blank=True)
    responsavel = models.CharField("Responsável", max_length=120)
    prioridade = models.CharField(
        "Prioridade", max_length=10, choices=Prioridade.choices,
        default=Prioridade.MEDIA,
    )
    status = models.CharField(
        "Status", max_length=10, choices=Status.choices,
        default=Status.A_FAZER,
    )
    prazo = models.DateField("Prazo")
    ordem = models.IntegerField("Ordem", default=0)
    criado_em = models.DateTimeField("Criado em", auto_now_add=True)

    class Meta:
        ordering = ["ordem", "prazo", "id"]
        verbose_name = "Tarefa"
        verbose_name_plural = "Tarefas"

    def __str__(self):
        return self.titulo
