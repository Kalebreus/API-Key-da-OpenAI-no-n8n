import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const MAX_CHARACTERS = 2000;
const MAX_BODY_BYTES = 16 * 1024;
const OPENAI_URL = 'https://api.openai.com/v1/responses';
const DEMO_MODEL = 'modelo-demonstracao';
const PUBLIC_DIRECTORY = new URL('./public/', import.meta.url);

class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Ler a configuração no servidor evita entregar a chave ao JavaScript do navegador.
export function readConfig(env = process.env) {
  const mode = env.APP_MODE?.trim() || 'demonstracao';
  if (!['demonstracao', 'openai'].includes(mode)) {
    throw new Error('APP_MODE deve ser demonstracao ou openai.');
  }
  const apiKey = env.OPENAI_API_KEY?.trim() || '';
  const model = mode === 'openai' ? env.OPENAI_MODEL?.trim() : DEMO_MODEL;
  if (mode === 'openai' && (!apiKey || !model)) {
    throw new Error('Para APP_MODE=openai, preencha OPENAI_API_KEY e OPENAI_MODEL no .env local.');
  }
  return { mode, model, apiKey };
}

function sendJson(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw new AppError(415, 'tipo_invalido', 'Envie os dados como application/json.');
  }
  // Limitar durante a leitura também cobre requests sem Content-Length.
  return new Promise((resolveBody, rejectBody) => {
    let size = 0;
    const chunks = [];
    request.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        rejectBody(new AppError(413, 'corpo_grande', 'A solicitação excedeu o tamanho permitido.'));
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      if (size > MAX_BODY_BYTES) return;
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        rejectBody(new AppError(400, 'json_invalido', 'O corpo precisa conter um JSON válido.'));
      }
    });
    request.on('error', () => rejectBody(new AppError(400, 'leitura_interrompida', 'Não foi possível ler a solicitação.')));
  });
}

function validateQuestion(question) {
  if (typeof question !== 'string' || !question.trim()) {
    throw new AppError(400, 'pergunta_vazia', 'Escreva uma pergunta antes de enviar.');
  }
  if (question.length > MAX_CHARACTERS) {
    throw new AppError(400, 'pergunta_longa', `Use no máximo ${MAX_CHARACTERS} caracteres.`);
  }
  return question.trim();
}

// Respostas fixas para estudar a integração. Não há IA nem tráfego externo aqui.
export function demoAnswer(question) {
  if (/chave|credencial|api key/i.test(question)) {
    return 'Uma API Key é uma credencial secreta usada para autenticar um programa. No n8n, salve-a na credencial OpenAI; neste laboratório demonstrativo, use apenas demonstracao-local.';
  }
  if (/\bapi\b/i.test(question)) {
    return 'Uma API é uma interface que permite a um programa solicitar dados ou operações a outro sistema seguindo regras definidas.';
  }
  if (/n8n|automação|automacao/i.test(question)) {
    return 'O n8n conecta etapas de uma automação: um gatilho inicia o fluxo, um nó processa ou busca dados e os próximos nós usam o resultado.';
  }
  return `O laboratório recebeu: “${question}”. Esta é uma resposta simulada para demonstrar envio, processamento e retorno. Para gerar uma resposta de IA, configure o modo OpenAI no servidor.`;
}

// A API REST retorna output com itens; não se deve depender do output_text dos SDKs.
export function extractText(data) {
  return (Array.isArray(data?.output) ? data.output : [])
    .filter((item) => item.type === 'message')
    .flatMap((item) => Array.isArray(item.content) ? item.content : [])
    .filter((part) => part.type === 'output_text' && typeof part.text === 'string')
    .map((part) => part.text)
    .join('\n')
    .trim();
}

async function askOpenAI(question, config, fetchImpl, timeoutMs) {
  let upstream;
  try {
    upstream = await fetchImpl(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        input: question,
        max_output_tokens: 300,
        store: false,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (['TimeoutError', 'AbortError'].includes(error?.name)) {
      throw new AppError(504, 'tempo_esgotado', 'A OpenAI demorou para responder. A chamada pode ter sido processada; confira o uso antes de repetir.');
    }
    throw new AppError(502, 'conexao_openai', 'Não foi possível conectar à OpenAI. Confira a conexão do servidor.');
  }

  let data;
  try {
    data = await upstream.json();
  } catch {
    throw new AppError(502, 'retorno_invalido', 'O serviço retornou uma resposta que o laboratório não conseguiu interpretar.');
  }

  // Nunca encaminhar a mensagem bruta da API: pode conter dados da requisição.
  if (!upstream.ok) {
    if (upstream.status === 401) {
      throw new AppError(502, 'autenticacao_openai', 'A OpenAI não aceitou a autenticação. Confira a chave e o contexto da conta no servidor.');
    }
    if (upstream.status === 403) {
      throw new AppError(502, 'acesso_openai', 'A OpenAI negou acesso. Confira permissões, modelo e disponibilidade do serviço para a conta.');
    }
    if (upstream.status === 429) {
      const financialCodes = new Set(['insufficient_quota', 'credit_balance_exhausted', 'project_spend_limit_exceeded', 'organization_spend_limit_exceeded', 'organization_usage_limit_exceeded']);
      const financial = financialCodes.has(data?.error?.code);
      throw new AppError(429, financial ? 'limite_financeiro' : 'limite_openai', financial
        ? 'A API informou falta de créditos ou um limite de uso/gastos. Confira cobrança e limites; repetir não corrige essa condição.'
        : 'A API limitou a solicitação. Confira o ritmo de uso e os limites antes de tentar novamente.');
    }
    throw new AppError(502, 'solicitacao_openai', 'A OpenAI não concluiu a solicitação. Confira modelo, parâmetros, permissões e estado do serviço.');
  }
  if (data.status === 'incomplete') {
    throw new AppError(502, 'resposta_incompleta', 'A geração ficou incompleta. Confira a compatibilidade do modelo com o limite de saída antes de repetir.');
  }
  const text = extractText(data);
  if (!text) {
    throw new AppError(502, 'sem_texto', 'A API não retornou texto utilizável. O retorno pode incluir uma recusa ou outro tipo de conteúdo.');
  }
  return text;
}

function mockInputText(input) {
  if (typeof input === 'string') return input;
  if (!Array.isArray(input)) return '';
  return input.map((message) => {
    if (typeof message.content === 'string') return message.content;
    return Array.isArray(message.content)
      ? message.content.map((part) => typeof part.text === 'string' ? part.text : '').join('\n')
      : '';
  }).join('\n');
}

function mockResponse(text) {
  return {
    id: `resp_demo_${randomUUID()}`,
    object: 'response',
    created_at: Math.floor(Date.now() / 1000),
    status: 'completed',
    model: DEMO_MODEL,
    error: null,
    incomplete_details: null,
    output: [{
      id: `msg_demo_${randomUUID()}`,
      type: 'message',
      status: 'completed',
      role: 'assistant',
      content: [{ type: 'output_text', text: `[SIMULAÇÃO LOCAL] ${text}`, annotations: [] }],
    }],
    usage: { input_tokens: 0, output_tokens: 0, total_tokens: 0 },
    simulacao: true,
  };
}

const staticFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
]);

export function createApp({ config = readConfig(), fetchImpl = globalThis.fetch, timeoutMs = 30_000 } = {}) {
  return createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    try {
      const url = new URL(request.url, 'http://localhost');
      const path = url.pathname;
      // O frontend usa JSON e mesma origem. Não oferecemos CORS para outros sites.
      if (request.method === 'POST' && request.headers.origin) {
        let sameOrigin = false;
        try { sameOrigin = new URL(request.headers.origin).host === request.headers.host; } catch { /* origem inválida */ }
        if (!sameOrigin) throw new AppError(403, 'origem_invalida', 'Abra a interface pelo endereço do próprio laboratório.');
      }
      if (request.method === 'GET' && path === '/api/config') {
        return sendJson(response, 200, { modo: config.mode, modelo: config.model, maxCaracteres: MAX_CHARACTERS });
      }
      if (request.method === 'GET' && path === '/api/health') {
        return sendJson(response, 200, { status: 'ok', modo: config.mode });
      }
      if (request.method === 'POST' && path === '/api/perguntar') {
        const body = await readJson(request);
        const question = validateQuestion(body?.pergunta);
        const answer = config.mode === 'openai'
          ? await askOpenAI(question, config, fetchImpl, timeoutMs)
          : demoAnswer(question);
        return sendJson(response, 200, { resposta: answer, modo: config.mode, modelo: config.model });
      }

      // Estes endpoints são SEMPRE simulados, inclusive quando a UI usa APP_MODE=openai.
      // O workflow demo tem credencial fictícia; jamais use sua chave real nesta URL.
      if (path.startsWith('/v1/')) {
        if (request.headers.authorization !== 'Bearer demonstracao-local') {
          return sendJson(response, 401, { error: { code: 'invalid_api_key', message: 'O simulador aceita somente a credencial fictícia demonstracao-local.' } });
        }
        const model = { id: DEMO_MODEL, object: 'model', created: 0, owned_by: 'laboratorio-local' };
        if (request.method === 'GET' && path === '/v1/models') {
          return sendJson(response, 200, { object: 'list', data: [model] });
        }
        if (request.method === 'GET' && path === `/v1/models/${DEMO_MODEL}`) {
          return sendJson(response, 200, model);
        }
        if (request.method === 'POST' && path === '/v1/responses') {
          const body = await readJson(request);
          if (body?.model !== DEMO_MODEL) {
            return sendJson(response, 404, { error: { code: 'model_not_found', message: `No simulador, escolha ${DEMO_MODEL}.` } });
          }
          const question = validateQuestion(mockInputText(body.input));
          return sendJson(response, 200, mockResponse(demoAnswer(question)));
        }
      }
      if (request.method === 'GET' && staticFiles.has(path)) {
        const [file, mime] = staticFiles.get(path);
        const body = await readFile(new URL(file, PUBLIC_DIRECTORY));
        response.writeHead(200, { 'Content-Type': mime });
        return response.end(body);
      }
      sendJson(response, 404, { erro: 'Rota não encontrada.', codigo: 'nao_encontrado' });
    } catch (error) {
      if (response.headersSent) return response.end();
      const known = error instanceof AppError;
      sendJson(response, known ? error.status : 500, {
        erro: known ? error.message : 'Não foi possível concluir a solicitação.',
        codigo: known ? error.code : 'erro_interno',
      });
    }
  });
}

// Importar createApp nos testes não abre portas nem faz chamadas externas.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const config = readConfig();
    const host = process.env.HOST || '127.0.0.1';
    const port = Number(process.env.PORT || 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT precisa ser um número entre 1 e 65535.');
    const server = createApp({ config });
    server.on('error', () => {
      console.error('Não foi possível iniciar o servidor. Confira HOST, PORT e se a porta está disponível.');
      process.exitCode = 1;
    });
    server.listen(port, host, () => {
      console.log(`Laboratório em http://${host}:${port} — modo ${config.mode}.`);
      console.log('Os endpoints /v1 são simulados e aceitam apenas demonstracao-local.');
    });
    for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close());
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
