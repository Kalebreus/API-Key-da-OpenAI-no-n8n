import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createApp, readConfig } from '../server.js';

const demoConfig = { mode: 'demonstracao', model: 'modelo-demonstracao', apiKey: '' };
const fakeKey = 'segredo-ficticio-apenas-para-teste';
const realConfig = { mode: 'openai', model: 'modelo-de-teste', apiKey: fakeKey };

async function listen(t, server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });
  return `http://127.0.0.1:${server.address().port}`;
}

function post(base, value, headers = {}) {
  return fetch(`${base}/api/perguntar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(value),
  });
}

test('a demonstração funciona sem chave e não faz chamadas externas', async (t) => {
  let externalCalls = 0;
  const base = await listen(t, createApp({ config: demoConfig, fetchImpl: () => { externalCalls++; throw new Error('não deve chamar'); } }));
  const response = await post(base, { pergunta: 'O que é uma API?' });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.modo, 'demonstracao');
  assert.equal(body.modelo, 'modelo-demonstracao');
  assert.match(body.resposta, /interface/);
  assert.equal(externalCalls, 0);
});

test('configuração pública e rotas estáticas não expõem chave nem arquivos locais', async (t) => {
  const base = await listen(t, createApp({ config: realConfig }));
  const config = await fetch(`${base}/api/config`);
  const serialized = await config.text();
  assert.deepEqual(JSON.parse(serialized), { modo: 'openai', modelo: 'modelo-de-teste', maxCaracteres: 2000 });
  assert.ok(!serialized.includes(fakeKey));
  for (const path of ['/.env', '/server.js', '/package.json', '/public/../.env']) {
    assert.equal((await fetch(`${base}${path}`)).status, 404);
  }
  const health = await fetch(`${base}/api/health`);
  assert.equal((await health.json()).status, 'ok');
  assert.equal(health.headers.get('cache-control'), 'no-store');
});

test('entrada vazia, longa, inválida e origem externa são rejeitadas', async (t) => {
  let externalCalls = 0;
  const base = await listen(t, createApp({ config: realConfig, fetchImpl: () => { externalCalls++; } }));
  for (const value of [null, [], {}, { pergunta: 12 }, { pergunta: '   ' }, { pergunta: 'a'.repeat(2001) }]) {
    assert.equal((await post(base, value)).status, 400);
  }
  const malformed = await fetch(`${base}/api/perguntar`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
  assert.equal(malformed.status, 400);
  assert.equal((await post(base, { pergunta: 'a'.repeat(20000) })).status, 413);
  assert.equal((await post(base, { pergunta: 'API' }, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post(base, { pergunta: 'API' }, { Origin: 'https://outro-site.example' })).status, 403);
  assert.equal(externalCalls, 0);
});

test('modo OpenAI envia autenticação somente ao servidor upstream e extrai o texto REST', async (t) => {
  let received;
  const upstream = await listen(t, createServer(async (request, response) => {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    received = { authorization: request.headers.authorization, body: JSON.parse(raw) };
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ status: 'completed', output: [
      { type: 'reasoning', summary: [] },
      { type: 'message', content: [{ type: 'output_text', text: 'Resposta de integração.' }] },
    ] }));
  }));
  const fetchImpl = (url, init) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    return fetch(upstream, init); // Só o transporte do teste aponta para o servidor local.
  };
  const base = await listen(t, createApp({ config: realConfig, fetchImpl }));
  const response = await post(base, { pergunta: '  Explique uma API.  ' });
  assert.equal(response.status, 200);
  const serialized = await response.text();
  assert.deepEqual(JSON.parse(serialized), { resposta: 'Resposta de integração.', modo: 'openai', modelo: 'modelo-de-teste' });
  assert.ok(!serialized.includes(fakeKey));
  assert.equal(received.authorization, `Bearer ${fakeKey}`);
  assert.deepEqual(received.body, { model: 'modelo-de-teste', input: 'Explique uma API.', max_output_tokens: 300, store: false });
});

test('erros upstream são sanitizados, com distinção entre gasto e frequência', async (t) => {
  const cases = [
    { status: 401, code: 'invalid_api_key', expectedStatus: 502, expectedCode: 'autenticacao_openai' },
    { status: 403, code: 'access_denied', expectedStatus: 502, expectedCode: 'acesso_openai' },
    { status: 429, code: 'rate_limit_exceeded', expectedStatus: 429, expectedCode: 'limite_openai' },
    { status: 429, code: 'project_spend_limit_exceeded', expectedStatus: 429, expectedCode: 'limite_financeiro' },
    { status: 429, code: 'insufficient_quota', expectedStatus: 429, expectedCode: 'limite_financeiro' },
    { status: 500, code: 'server_error', expectedStatus: 502, expectedCode: 'solicitacao_openai' },
  ];
  for (const scenario of cases) {
    await t.test(`${scenario.status} / ${scenario.code}`, async (subtest) => {
      const base = await listen(subtest, createApp({ config: realConfig, fetchImpl: async () => Response.json(
        { error: { code: scenario.code, message: `Detalhe privado: ${fakeKey}` } }, { status: scenario.status },
      ) }));
      const response = await post(base, { pergunta: 'API' });
      assert.equal(response.status, scenario.expectedStatus);
      const serialized = await response.text();
      assert.equal(JSON.parse(serialized).codigo, scenario.expectedCode);
      assert.ok(!serialized.includes(fakeKey));
      assert.ok(!serialized.includes('Detalhe privado'));
    });
  }
});

test('falhas de rede e timeout recebem mensagens utilizáveis sem detalhes privados', async (t) => {
  for (const [name, status, code] of [['TimeoutError', 504, 'tempo_esgotado'], ['TypeError', 502, 'conexao_openai']]) {
    const base = await listen(t, createApp({ config: realConfig, fetchImpl: async () => { const error = new Error(fakeKey); error.name = name; throw error; } }));
    const response = await post(base, { pergunta: 'API' });
    assert.equal(response.status, status);
    const serialized = await response.text();
    assert.equal(JSON.parse(serialized).codigo, code);
    assert.ok(!serialized.includes(fakeKey));
  }
});

test('timeout interrompe a espera por um servidor HTTP local lento', async (t) => {
  const timers = new Set();
  t.after(() => { for (const timer of timers) clearTimeout(timer); });
  const upstream = await listen(t, createServer((request, response) => {
    const timer = setTimeout(() => response.end('{}'), 1000);
    timers.add(timer);
  }));
  const base = await listen(t, createApp({ config: realConfig, timeoutMs: 30, fetchImpl: (url, init) => fetch(upstream, init) }));
  const response = await post(base, { pergunta: 'API' });
  assert.equal(response.status, 504);
  assert.equal((await response.json()).codigo, 'tempo_esgotado');
});

test('JSON inválido, recusa sem texto e geração incompleta não viram sucesso vazio', async (t) => {
  const cases = [
    { response: () => new Response('não é JSON'), code: 'retorno_invalido' },
    { response: () => Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'refusal', refusal: 'não' }] }] }), code: 'sem_texto' },
    { response: () => Response.json({ status: 'incomplete', output: [] }), code: 'resposta_incompleta' },
  ];
  for (const scenario of cases) {
    const base = await listen(t, createApp({ config: realConfig, fetchImpl: async () => scenario.response() }));
    const response = await post(base, { pergunta: 'API' });
    assert.equal(response.status, 502);
    assert.equal((await response.json()).codigo, scenario.code);
  }
});

test('simulador Responses autentica só a credencial fictícia e aceita mensagens do n8n', async (t) => {
  let externalCalls = 0;
  // Mesmo com o app no modo OpenAI, /v1 segue isolado e simulado.
  const base = await listen(t, createApp({ config: realConfig, fetchImpl: () => { externalCalls++; } }));
  assert.equal((await fetch(`${base}/v1/models`)).status, 401);
  assert.equal((await fetch(`${base}/v1/models`, { headers: { Authorization: `Bearer ${fakeKey}` } })).status, 401);
  const headers = { Authorization: 'Bearer demonstracao-local', 'Content-Type': 'application/json' };
  const models = await fetch(`${base}/v1/models`, { headers });
  assert.equal((await models.json()).data[0].id, 'modelo-demonstracao');
  for (const input of ['O que é API?', [{ role: 'user', content: [{ type: 'input_text', text: 'O que é API?' }] }]]) {
    const response = await fetch(`${base}/v1/responses`, { method: 'POST', headers, body: JSON.stringify({ model: 'modelo-demonstracao', input }) });
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.simulacao, true);
    assert.match(body.output[0].content[0].text, /^\[SIMULAÇÃO LOCAL\]/);
    assert.equal(body.usage.total_tokens, 0);
  }
  const unknownModel = await fetch(`${base}/v1/responses`, { method: 'POST', headers, body: JSON.stringify({ model: 'outro-modelo', input: 'API' }) });
  assert.equal(unknownModel.status, 404);
  assert.equal(externalCalls, 0);
});

test('modo real exige configuração explícita; modo padrão continua sem chave', () => {
  assert.equal(readConfig({}).mode, 'demonstracao');
  assert.throws(() => readConfig({ APP_MODE: 'openai' }), /OPENAI_API_KEY e OPENAI_MODEL/);
  assert.throws(() => readConfig({ APP_MODE: 'openai', OPENAI_API_KEY: fakeKey }), /OPENAI_API_KEY e OPENAI_MODEL/);
  assert.throws(() => readConfig({ APP_MODE: 'inexistente' }), /APP_MODE/);
});
