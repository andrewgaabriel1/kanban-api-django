
const API_URL = "/api/tarefas/";

// ========================================
// 1. RECUPERAR TOKEN CSRF
// ========================================

function obterCSRFToken() {
    const cookies = document.cookie.split(";");

    for (let cookie of cookies) {
        cookie = cookie.trim();

        if (cookie.startsWith("csrftoken=")) {
            return cookie.substring("csrftoken=".length);
        }
    }

    return null;
}

// ========================================
// 2. LOCALIZAR AS COLUNAS DO KANBAN
// ========================================

const colunaAFazer = document.getElementById("a-fazer");
const colunaEmAndamento = document.getElementById("em-andamento");
const colunaConcluido = document.getElementById("concluido");

// ========================================
// 3. ABRIR FORMULÁRIO DE EDIÇÃO
// ========================================

function abrirFormularioEdicao(tarefa) {
    const areaEdicao = document.getElementById("area-edicao");

    areaEdicao.style.display = "block";

    document.getElementById("editar-id").value = tarefa.id;
    document.getElementById("editar-titulo").value = tarefa.titulo;
    document.getElementById("editar-descricao").value =
        tarefa.descricao || "";

    document.getElementById("editar-responsavel").value =
        tarefa.responsavel || "";

    document.getElementById("editar-prioridade").value =
        tarefa.prioridade;

    document.getElementById("editar-status").value =
        tarefa.status;

    document.getElementById("editar-prazo").value =
        tarefa.prazo || "";

    areaEdicao.scrollIntoView({
        behavior: "smooth"
    });
}

// ========================================
// 4. CRIAR CARTÃO DE TAREFA
// ========================================

function criarCartao(tarefa) {
    const cartao = document.createElement("div");
    cartao.classList.add("tarefa");

    const titulo = document.createElement("h3");
    titulo.textContent = tarefa.titulo;

    const descricao = document.createElement("p");
    descricao.textContent = tarefa.descricao || "Sem descrição.";

    const responsavel = document.createElement("p");
    responsavel.textContent =
        `Responsável: ${tarefa.responsavel || "Não definido"}`;

    const prioridade = document.createElement("p");
    prioridade.textContent =
        `Prioridade: ${tarefa.prioridade}`;

    const prazo = document.createElement("p");
    prazo.textContent =
        `Prazo: ${tarefa.prazo || "Não definido"}`;

    cartao.appendChild(titulo);
    cartao.appendChild(descricao);
    cartao.appendChild(responsavel);
    cartao.appendChild(prioridade);
    cartao.appendChild(prazo);

    cartao.draggable = true;

    cartao.addEventListener("dragstart", (evento) => {
        evento.dataTransfer.setData("text/plain", String(tarefa.id));
        evento.dataTransfer.effectAllowed = "move";
        cartao.classList.add("arrastando");
    });

    cartao.addEventListener("dragend", () => {
        cartao.classList.remove("arrastando");
    });

    // Abre a edição ao clicar no cartão
    cartao.addEventListener("click", (evento) => {
        abrirFormularioEdicao(tarefa);
    });

    // Cria o botão de exclusão
    const botaoExcluir = document.createElement("button");

    botaoExcluir.textContent = "Excluir";
    botaoExcluir.classList.add("botao-excluir");

    botaoExcluir.addEventListener("click", (evento) => {
        evento.stopPropagation();

        excluirTarefa(tarefa.id);
    });

    cartao.appendChild(botaoExcluir);

    return cartao;
}

// ========================================
// 5. ADICIONAR TAREFA NA COLUNA CORRETA
// ========================================

function adicionarTarefaNaColuna(tarefa) {
    const cartao = criarCartao(tarefa);

    if (tarefa.status === "a_fazer") {
        colunaAFazer.appendChild(cartao);

    } else if (tarefa.status === "fazendo") {
        colunaEmAndamento.appendChild(cartao);

    } else if (tarefa.status === "feito") {
        colunaConcluido.appendChild(cartao);

    } else {
        console.warn("Status desconhecido:", tarefa.status);
    }
}

// ========================================
// 6. CARREGAR TAREFAS DA API
// ========================================

async function carregarTarefas() {
    try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        const tarefas = await resposta.json();

        // Limpa as colunas antes de atualizar
        colunaAFazer.innerHTML = "";
        colunaEmAndamento.innerHTML = "";
        colunaConcluido.innerHTML = "";

        // Adiciona cada tarefa na coluna correspondente
        tarefas.forEach(adicionarTarefaNaColuna);

    } catch (erro) {
        console.error("Erro ao carregar tarefas:", erro);
    }
}

// ========================================
// 7. CADASTRAR NOVA TAREFA (POST)
// ========================================

const formulario = document.getElementById("form-tarefa");

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const novaTarefa = {
        titulo: document.getElementById("titulo").value,
        descricao: document.getElementById("descricao").value,
        responsavel: document.getElementById("responsavel").value,
        prioridade: document.getElementById("prioridade").value,
        status: document.getElementById("status").value,
        prazo: document.getElementById("prazo").value || null
    };

    try {
        const resposta = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": obterCSRFToken()
            },

            body: JSON.stringify(novaTarefa)
        });

        if (!resposta.ok) {
            const erro = await resposta.json();

            console.error("Erro ao cadastrar tarefa:", erro);

            alert("Não foi possível cadastrar a tarefa.");

            return;
        }

        const tarefaCriada = await resposta.json();

        console.log("Tarefa cadastrada:", tarefaCriada);

        formulario.reset();

        await carregarTarefas();

        alert("Tarefa cadastrada com sucesso!");

    } catch (erro) {
        console.error("Erro na comunicação com a API:", erro);

        alert("Erro ao conectar com o servidor.");
    }
});

// ========================================
// 8. EDITAR TAREFA (PATCH)
// ========================================

const formularioEdicao = document.getElementById("form-edicao");

formularioEdicao.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const id = document.getElementById("editar-id").value;

    const tarefaAtualizada = {
        titulo: document.getElementById("editar-titulo").value,
        descricao: document.getElementById("editar-descricao").value,
        responsavel: document.getElementById("editar-responsavel").value,
        prioridade: document.getElementById("editar-prioridade").value,
        status: document.getElementById("editar-status").value,
        prazo: document.getElementById("editar-prazo").value || null
    };

    try {
        const resposta = await fetch(`${API_URL}${id}/`, {
            method: "PATCH",

            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": obterCSRFToken()
            },

            body: JSON.stringify(tarefaAtualizada)
        });

        if (!resposta.ok) {
            const erro = await resposta.json();

            console.error("Erro ao atualizar tarefa:", erro);

            alert("Não foi possível atualizar a tarefa.");

            return;
        }

        const tarefaSalva = await resposta.json();

        console.log("Tarefa atualizada:", tarefaSalva);

        formularioEdicao.reset();

        document.getElementById("area-edicao").style.display = "none";

        await carregarTarefas();

        alert("Tarefa atualizada com sucesso!");

    } catch (erro) {
        console.error("Erro na comunicação com a API:", erro);

        alert("Erro ao conectar com o servidor.");
    }
});

// ========================================
// 9. CANCELAR EDIÇÃO
// ========================================

const botaoCancelar = document.getElementById("cancelar-edicao");

botaoCancelar.addEventListener("click", () => {
    formularioEdicao.reset();

    document.getElementById("area-edicao").style.display = "none";
});

// ========================================
// 10. EXCLUIR TAREFA (DELETE)
// ========================================

async function excluirTarefa(id) {
    const confirmar = confirm(
        "Tem certeza de que deseja excluir esta tarefa?"
    );

    if (!confirmar) {
        return;
    }

    try {
        const resposta = await fetch(`${API_URL}${id}/`, {
            method: "DELETE",

            headers: {
                "X-CSRFToken": obterCSRFToken()
            }
        });

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        console.log("Tarefa excluída:", id);

        await carregarTarefas();

        alert("Tarefa excluída com sucesso!");

    } catch (erro) {
        console.error("Erro ao excluir tarefa:", erro);

        alert("Não foi possível excluir a tarefa.");
    }
}

const STATUS_POR_COLUNA = {
    "a-fazer": "a_fazer",
    "em-andamento": "fazendo",
    "concluido": "feito"
};

async function moverTarefaParaStatus(id, novoStatus) {
    try {
        const resposta = await fetch(`${API_URL}${id}/`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": obterCSRFToken()
            },
            body: JSON.stringify({ status: novoStatus })
        });

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }
    } catch (erro) {
        console.error("Erro ao mover tarefa:", erro);
        alert("Não foi possível mover a tarefa.");
    }

    await carregarTarefas();
}

[colunaAFazer, colunaEmAndamento, colunaConcluido].forEach((lista) => {
    const coluna = lista.closest(".coluna");

    lista.addEventListener("dragover", (evento) => {
        evento.preventDefault();
        evento.dataTransfer.dropEffect = "move";
        coluna.classList.add("arrastando-sobre");
    });

    lista.addEventListener("dragleave", (evento) => {
        if (!coluna.contains(evento.relatedTarget)) {
            coluna.classList.remove("arrastando-sobre");
        }
    });

    lista.addEventListener("drop", (evento) => {
        evento.preventDefault();
        coluna.classList.remove("arrastando-sobre");

        const id = evento.dataTransfer.getData("text/plain");
        const novoStatus = STATUS_POR_COLUNA[lista.id];

        if (id && novoStatus) {
            moverTarefaParaStatus(id, novoStatus);
        }
    });
});

// ========================================
// 11. CARREGAR TAREFAS AO ABRIR A PÁGINA
// ========================================

carregarTarefas();
