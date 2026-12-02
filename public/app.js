(function () {
  'use strict';

  const formulario = document.getElementById('form-pergunta');
  const pergunta = document.getElementById('pergunta');
  const enviar = document.getElementById('enviar');
  const enviarTexto = document.getElementById('enviar-texto');
  const enviarSeta = document.getElementById('enviar-seta');
  const spinner = document.getElementById('spinner');
  const erroVisivel = document.getElementById('erro');
  const estadoEnvio = document.getElementById('estado-envio');
  const contador = document.getElementById('contador-caracteres');
  const modo = document.getElementById('modo');
  const modelo = document.getElementById('modelo');
  const descricaoModo = document.getElementById('descricao-modo');
  const connectionDot = document.getElementById('connection-dot');
  const avisoCusto = document.getElementById('aviso-custo');
  const reconectar = document.getElementById('reconectar');
  const painelResposta = document.getElementById('painel-resposta');
  const respostaVazia = document.getElementById('resposta-vazia');
  const vazioTitulo = document.getElementById('vazio-titulo');
  const vazioDescricao = document.getElementById('vazio-descricao');
  const resultado = document.getElementById('resultado');
  const resposta = document.getElementById('resposta');
  const origemResposta = document.getElementById('origem-resposta');
  const detalheResposta = document.getElementById('detalhe-resposta');
  const sugestoes = Array.from(document.querySelectorAll('[data-pergunta]'));
  let configuracao = null;
  let enviando = false;

  function modoValido(valor) {
    return valor === 'demonstracao' || valor === 'openai';
  }

  function atualizarContador() {
    contador.textContent = pergunta.value.length + ' / ' + pergunta.maxLength;
  }

  function atualizarControles() {
    enviar.disabled = enviando || configuracao === null;
    pergunta.disabled = enviando;
    sugestoes.forEach(function (botao) { botao.disabled = enviando; });
    formulario.setAttribute('aria-busy', String(enviando));
    painelResposta.setAttribute('aria-busy', String(enviando));
    enviarTexto.textContent = enviando ? 'Aguardando resposta' : 'Enviar pergunta';
    spinner.hidden = !enviando;
    enviarSeta.hidden = enviando;
  }

  function limparErro() {
    erroVisivel.hidden = true;
    erroVisivel.textContent = '';
    pergunta.removeAttribute('aria-invalid');
  }

  function mostrarErro(mensagem) {
    erroVisivel.textContent = mensagem;
    erroVisivel.hidden = false;
  }

  function atualizarModo(dados) {
    const real = dados.modo === 'openai';
    modo.dataset.mode = dados.modo;
    modo.textContent = real ? 'OpenAI · chamada real' : 'Modo demonstração';
    modelo.textContent = dados.modelo;
    descricaoModo.textContent = real
      ? 'A pergunta será enviada à OpenAI pelo servidor. A chave não é exposta nesta interface.'
      : 'Uma resposta simulada para praticar o fluxo. Não consulta a OpenAI nem utiliza créditos da API.';
    connectionDot.dataset.status = 'connected';
    avisoCusto.hidden = !real;
  }

  async function lerRespostaHttp(http) {
    let dados;
    try {
      dados = await http.json();
    } catch (_erro) {
      throw new Error('O servidor não enviou uma resposta válida. Tente novamente.');
    }
    if (!http.ok) {
      const mensagem = dados && typeof dados.erro === 'string' ? dados.erro
        : dados && typeof dados.message === 'string' ? dados.message
          : 'Não foi possível concluir a solicitação. Tente novamente.';
      throw new Error(mensagem);
    }
    return dados;
  }

  async function carregarConfiguracao() {
    configuracao = null;
    limparErro();
    atualizarControles();
    reconectar.hidden = true;
    modo.dataset.mode = 'loading';
    modo.textContent = 'Verificando modo…';
    modelo.textContent = 'Aguardando configuração';
    connectionDot.dataset.status = 'loading';
    descricaoModo.textContent = 'Conferindo a configuração do servidor antes de começar.';
    estadoEnvio.textContent = 'Carregando configuração…';
    avisoCusto.hidden = true;

    try {
      const http = await fetch('/api/config', { cache: 'no-store' });
      const dados = await lerRespostaHttp(http);
      if (!dados || !modoValido(dados.modo) || typeof dados.modelo !== 'string') {
        throw new Error('A configuração recebida não identifica um modo válido. Verifique o servidor.');
      }
      configuracao = dados;
      if (Number.isInteger(dados.maxCaracteres) && dados.maxCaracteres > 0) {
        pergunta.maxLength = dados.maxCaracteres;
      }
      atualizarModo(dados);
      atualizarContador();
      estadoEnvio.textContent = dados.modo === 'demonstracao'
        ? 'Pronto para uma demonstração local.'
        : 'Pronto para uma chamada real à API.';
    } catch (erro) {
      modo.dataset.mode = 'error';
      modo.textContent = 'Conexão indisponível';
      modelo.textContent = 'Não identificado';
      connectionDot.dataset.status = 'error';
      descricaoModo.textContent = 'É preciso confirmar o modo do servidor antes de enviar uma pergunta.';
      estadoEnvio.textContent = 'O envio está indisponível.';
      reconectar.hidden = false;
      mostrarErro(erro instanceof TypeError
        ? 'Não consegui conectar ao servidor. Verifique se o projeto está em execução e tente novamente.'
        : erro.message);
    } finally {
      atualizarControles();
    }
  }

  async function enviarPergunta(evento) {
    evento.preventDefault();
    if (enviando || configuracao === null) return;
    limparErro();
    const texto = pergunta.value.trim();

    if (texto.length === 0 || texto.length > pergunta.maxLength) {
      pergunta.setAttribute('aria-invalid', 'true');
      mostrarErro(texto.length === 0
        ? 'Escreva uma pergunta antes de enviar.'
        : 'Use no máximo ' + pergunta.maxLength + ' caracteres na pergunta.');
      pergunta.focus();
      return;
    }

    enviando = true;
    atualizarControles();
    estadoEnvio.textContent = configuracao.modo === 'openai'
      ? 'Aguardando a resposta da OpenAI…'
      : 'Preparando a demonstração…';
    resultado.hidden = true;
    resposta.textContent = '';
    respostaVazia.hidden = false;
    vazioTitulo.textContent = 'Sua pergunta está a caminho.';
    vazioDescricao.textContent = 'Aguarde a conclusão desta solicitação.';

    try {
      const http = await fetch('/api/perguntar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ pergunta: texto })
      });
      const dados = await lerRespostaHttp(http);
      if (!dados || typeof dados.resposta !== 'string' || dados.resposta.trim() === '' ||
          !modoValido(dados.modo) || typeof dados.modelo !== 'string') {
        throw new Error('A resposta recebida está incompleta. Tente novamente.');
      }

      configuracao = Object.assign({}, configuracao, { modo: dados.modo, modelo: dados.modelo });
      atualizarModo(configuracao);
      resposta.textContent = dados.resposta;
      origemResposta.dataset.mode = dados.modo;
      origemResposta.textContent = dados.modo === 'demonstracao'
        ? 'Resposta simulada · sem chamada à OpenAI'
        : 'Resposta da OpenAI · chamada real';
      detalheResposta.textContent = dados.modo === 'demonstracao'
        ? 'Modelo de demonstração: ' + dados.modelo + '. Este resultado serve para observar o funcionamento do projeto.'
        : 'Modelo informado pelo servidor: ' + dados.modelo + '. Confira o uso e a cobrança no projeto da API.';
      respostaVazia.hidden = true;
      resultado.hidden = false;
      estadoEnvio.textContent = dados.modo === 'demonstracao'
        ? 'Demonstração concluída.'
        : 'Resposta recebida da OpenAI.';
      document.getElementById('resposta-titulo').focus();
    } catch (erro) {
      mostrarErro(erro instanceof TypeError
        ? 'A conexão com o servidor falhou. Verifique sua conexão e tente novamente.'
        : erro.message);
      estadoEnvio.textContent = 'A solicitação não foi concluída.';
      vazioTitulo.textContent = 'Vamos tentar novamente?';
      vazioDescricao.textContent = 'Sua pergunta foi mantida. Confira a mensagem ao lado antes de reenviar.';
    } finally {
      enviando = false;
      atualizarControles();
    }
  }

  pergunta.addEventListener('input', function () { atualizarContador(); limparErro(); });
  pergunta.addEventListener('keydown', function (evento) {
    if (evento.key === 'Enter' && (evento.ctrlKey || evento.metaKey) && !enviar.disabled) {
      evento.preventDefault();
      formulario.requestSubmit();
    }
  });
  sugestoes.forEach(function (botao) {
    botao.addEventListener('click', function () {
      pergunta.value = botao.dataset.pergunta;
      atualizarContador();
      limparErro();
      pergunta.focus();
    });
  });
  reconectar.addEventListener('click', carregarConfiguracao);
  formulario.addEventListener('submit', enviarPergunta);
  atualizarContador();
  carregarConfiguracao();
})();
