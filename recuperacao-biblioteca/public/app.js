const form = document.querySelector('#form-livro');
const listaEl = document.querySelector('#lista-livros');
const mensagemErro = document.querySelector('#mensagem-erro');

async function carregarLivros() {
  try {
    const response = await fetch("/livros");

    if (!response.ok) {
      mostrarErro('Erro ao buscar livros');
      return;
    }

    const livros = await response.json();

    renderizarLivros(livros);
    return;
  } catch (error) {
    mostrarErro(error.message);
  }
}

function mostrarErro(msg) {
  mensagemErro.textContent = msg;
  mensagemErro.classList.remove('oculto');
}

// ----- TAREFA 1: renderizar os livros na tela -----
function renderizarLivros(livros) {
  listaEl.innerHTML = '';

  livros.forEach((livro) => {
    const li = document.createElement('li');

    const classeStatus = livro.disponivel === 1 ? 'disponivel' : 'indisponivel';
    const textoStatus = livro.disponivel === 1 ? 'Disponível' : 'Emprestado';
    const textoBotao = livro.disponivel === 1 ? 'Emprestar' : 'Devolver';

    li.classList.add('livro-card', classeStatus);

    li.innerHTML = `
      <h3>${livro.titulo}</h3>
      <p><strong>Autor:</strong> ${livro.autor}</p>
      <p><strong>Ano:</strong> ${livro.ano || 'Não informado'}</p>
      <span class="status-badge ${classeStatus}">${textoStatus}</span>
      <div class="acao-botoes"></div>
    `;

    const botoes = li.querySelector('.acao-botoes');

    const botaoStatus = document.createElement('button');
    botaoStatus.textContent = textoBotao;
    botaoStatus.addEventListener('click', () => alternarStatus(livro));

    const botaoRemover = document.createElement('button');
    botaoRemover.textContent = 'Remover';
    botaoRemover.addEventListener('click', () => removerLivro(livro.id));

    botoes.appendChild(botaoStatus);
    botoes.appendChild(botaoRemover);

    listaEl.appendChild(li);
  });
}

// ----- TAREFA 2: cadastrar um novo livro (POST) -----
form.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    const titulo = document.querySelector('#input-titulo').value;
    const autor = document.querySelector('#input-autor').value;
    const ano = document.querySelector('#input-ano').value;

    const response = await fetch('/livros', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        titulo: titulo,
        autor: autor,
        ano: ano
      })
    });

    if (!response.ok) {
      const erro = await response.json();
      mostrarErro(erro.erro || 'Erro ao cadastrar livro.');
      return;
    }

    form.reset();
    mensagemErro.classList.add('oculto');
    await carregarLivros();
  } catch (error) {
    mostrarErro(error.message);
  }
});

// ----- TAREFA 3: remover um livro (DELETE) -----
async function removerLivro(id) {
  try {
    const res = await fetch(`/livros/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      mostrarErro('Erro ao remover livro.');
      return;
    }

    await carregarLivros();
  } catch (error) {
    mostrarErro(error.message);
  }
}

// ----- TAREFA 4: emprestar / devolver um livro (PUT) -----
async function alternarStatus(livro) {
  try {
    const novoValor = livro.disponivel === 1 ? 0 : 1;

    const response = await fetch(`/livros/${livro.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        disponivel: novoValor
      })
    });

    if (!response.ok) {
      const erro = await response.json();
      mostrarErro(erro.erro || 'Erro ao alterar status do livro.');
      return;
    }

    mensagemErro.classList.add('oculto');
    await carregarLivros();
  } catch (error) {
    mostrarErro(error.message);
  }
}

carregarLivros();
