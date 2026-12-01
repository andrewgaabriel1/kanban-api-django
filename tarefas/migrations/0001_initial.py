# Generated for the Kanban tasks API.
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="Tarefa",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("titulo", models.CharField(max_length=150, verbose_name="Título")),
                ("descricao", models.TextField(blank=True, verbose_name="Descrição")),
                ("responsavel", models.CharField(max_length=120, verbose_name="Responsável")),
                ("prioridade", models.CharField(choices=[("baixa", "Baixa"), ("media", "Média"), ("alta", "Alta")], default="media", max_length=10, verbose_name="Prioridade")),
                ("status", models.CharField(choices=[("a_fazer", "A fazer"), ("fazendo", "Fazendo"), ("feito", "Feito")], default="a_fazer", max_length=10, verbose_name="Status")),
                ("prazo", models.DateField(verbose_name="Prazo")),
                ("ordem", models.IntegerField(default=0, verbose_name="Ordem")),
                ("criado_em", models.DateTimeField(auto_now_add=True, verbose_name="Criado em")),
            ],
            options={
                "verbose_name": "Tarefa",
                "verbose_name_plural": "Tarefas",
                "ordering": ["ordem", "prazo", "id"],
            },
        ),
    ]
