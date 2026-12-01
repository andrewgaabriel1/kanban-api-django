from datetime import timedelta

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Tarefa


class TarefaAPITests(APITestCase):
    def setUp(self):
        self.payload = {
            "titulo": "Preparar apresentação",
            "descricao": "Revisar a API do quadro.",
            "responsavel": "Ana",
            "prioridade": "alta",
            "status": "a_fazer",
            "prazo": (timezone.localdate() + timedelta(days=7)).isoformat(),
            "ordem": 1,
        }

    def test_criar_e_listar_tarefa(self):
        response = self.client.post("/api/tarefas/", self.payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["titulo"], self.payload["titulo"])
        lista = self.client.get("/api/tarefas/")
        self.assertEqual(lista.status_code, status.HTTP_200_OK)
        self.assertEqual(len(lista.data), 1)

    def test_titulo_curto_retorna_400(self):
        payload = {**self.payload, "titulo": "Oi"}
        response = self.client.post("/api/tarefas/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("mínimo 3 caracteres", str(response.data["titulo"]))

    def test_prazo_passado_na_criacao_retorna_400(self):
        payload = {**self.payload, "prazo": (timezone.localdate() - timedelta(days=1)).isoformat()}
        response = self.client.post("/api/tarefas/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_filtros(self):
        Tarefa.objects.create(**{**self.payload, "prazo": timezone.localdate() + timedelta(days=7)})
        response = self.client.get("/api/tarefas/?status=a_fazer&prioridade=alta&responsavel=an")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_mover_ate_feito_e_bloquear_avanco(self):
        tarefa = Tarefa.objects.create(
            **{**self.payload, "prazo": timezone.localdate() + timedelta(days=7)}
        )
        url = f"/api/tarefas/{tarefa.pk}/mover/"
        primeira = self.client.post(url)
        self.assertEqual(primeira.status_code, status.HTTP_200_OK)
        self.assertEqual(primeira.data["status"], "fazendo")
        segunda = self.client.post(url)
        self.assertEqual(segunda.data["status"], "feito")
        terceira = self.client.post(url)
        self.assertEqual(terceira.status_code, status.HTTP_400_BAD_REQUEST)

    def test_resumo(self):
        response = self.client.get("/api/tarefas/resumo/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["total"], 0)

    def test_id_inexistente(self):
        response = self.client.get("/api/tarefas/999999/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
