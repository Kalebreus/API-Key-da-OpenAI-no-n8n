# Executar o projeto: demonstração, API real e n8n

[Guia da aula](README.md) · [Configurar a credencial](ROTEIRO-N8N.md) · [Exercícios](EXERCICIOS.md) · [Referências e vídeos](RECURSOS.md)

Comece pela demonstração: ela funciona sem chave da OpenAI e sem chamadas pagas. Depois, você pode configurar sua conta para experimentar a API real ou importar os workflows no n8n.

## 1. Iniciar a demonstração no navegador

Para executar o aplicativo diretamente, use **Node.js 22.9 ou superior** e npm. A validação local usou **Node.js 24.22.1**. A opção de carregar um `.env` opcional foi introduzida no [Node.js 22.9](https://nodejs.org/api/cli.html#--env-file-if-existsfile).

| Caminho | Requisito no computador |
| --- | --- |
| Aplicativo com `npm start` | Node.js `>=22.9.0` e npm |
| Aplicativo e editor do n8n com Compose | Docker Engine e Docker Compose; as imagens fornecem o ambiente de execução, sem exigir Node.js no host |

Para iniciar também o editor do n8n, siga o caminho Docker da seção 4.

Na pasta do projeto, confira o Node.js e inicie:

```sh
node --version
npm start
```

O aplicativo não tem dependências externas; não precisa de `npm install`. Sem um arquivo `.env`, o modo padrão é `demonstracao`.

Abra **http://localhost:3000**. Confira **Modo demonstração** no painel **Seu ambiente**, digite uma pergunta e clique em **Enviar pergunta**. Observe o estado de carregamento e a resposta identificada como simulada. O texto simulado serve para testar a integração e a interface; ele não é uma resposta gerada por um modelo da OpenAI.

Experimente também enviar uma pergunta vazia para conferir a validação. A pergunta pode ter até 2.000 caracteres; a seção de estudo da API mostra como testar o limite diretamente no servidor. Para encerrar o servidor, use **Ctrl+C** no terminal.

O endereço padrão escuta apenas na interface local `127.0.0.1`, porta `3000`. Se já houver outro processo nessa porta, encerre-o ou configure outra porta no `.env`.

## 2. Configurar o modo real do aplicativo

Esta etapa é opcional e pode consumir créditos ou gerar cobrança na sua organização da API. Ter uma chave não garante saldo, acesso a todos os modelos ou permissão para toda operação. Confira [modelos disponíveis](https://developers.openai.com/api/docs/models), [preços](https://developers.openai.com/api/docs/pricing) e [cobrança da API](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform) antes de executar.

1. Se iniciou o aplicativo com `npm start`, pare-o com **Ctrl+C**.
2. Copie `.env.example` para um arquivo local chamado `.env`. Você pode fazer isso pelo editor; no terminal de Linux/macOS, use `cp .env.example .env`, ou no PowerShell, `Copy-Item .env.example .env`.
3. Edite o `.env` local e preencha os valores abaixo. Os marcadores deste exemplo precisam ser substituídos por seus dados reais; não publique o arquivo.

```dotenv
APP_MODE=openai
OPENAI_API_KEY=SUA_CHAVE_PRIVADA
OPENAI_MODEL=UM_MODELO_DISPONIVEL_NO_SEU_PROJETO
```

4. Escolha um modelo que esteja disponível no seu projeto e aceite a operação de geração usada pela **Responses API**. O aplicativo exige `OPENAI_MODEL`; ele não escolhe um modelo real automaticamente.
5. No caminho Node, inicie novamente com `npm start`. No caminho Docker, aplique a configuração com `docker compose up -d --force-recreate laboratorio`. Abra a página e confira que o modo indicado é o real antes de enviar uma pergunta curta.

A chave fica no servidor. O navegador envia a pergunta ao aplicativo, e o servidor chama a OpenAI; a interface não solicita nem recebe a chave. Não coloque esse segredo em JavaScript público, mensagens, capturas, exports ou arquivos do GitHub. O `.env` local não deve ser versionado.

O projeto usa o endpoint **Responses**, não uma sessão do site ChatGPT. A cobrança da API é separada da assinatura do ChatGPT; eventuais benefícios de créditos dependem das condições oficiais. Consulte também as [políticas de uso](https://openai.com/policies/usage-policies/) e as [orientações de proteção de chaves](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety).

Para voltar à demonstração, altere `APP_MODE=demonstracao` no `.env`. No caminho Node, reinicie `npm start`; no caminho Docker, execute novamente `docker compose up -d --force-recreate laboratorio`. Alterar o arquivo não muda um processo que já está em execução.

## 3. Entender os dois caminhos

| Caminho | Origem da resposta | Credencial | Pode gerar cobrança da API? |
| --- | --- | --- | --- |
| Aplicativo em `APP_MODE=demonstracao` | Código local que simula a resposta | Não precisa de chave | Não |
| Aplicativo em `APP_MODE=openai` | API da OpenAI pelo servidor | `.env` local, lido apenas pelo servidor | Sim, conforme sua conta e operação |
| Workflow de demonstração no n8n | Endpoint simulado local deste projeto | Credencial fictícia separada | Não |
| Workflow real no n8n | API da OpenAI chamada pelo serviço do n8n | Credencial OpenAI salva no editor do n8n | Sim, conforme sua conta e operação |

Os endpoints locais `/v1/models` e `/v1/responses` existem para a demonstração no n8n. **Eles continuam simulados mesmo quando o aplicativo usa `APP_MODE=openai`.** Não encaminham requisições à OpenAI e não devem receber uma chave real.

O `.env` do aplicativo não configura automaticamente a credencial do n8n. Cada caminho mantém sua própria configuração.

## 4. Importar os workflows no n8n

Os dois arquivos estão na pasta `workflows/`:

- [`openai-demonstracao.json`](workflows/openai-demonstracao.json): usa o node oficial OpenAI com a Responses API contra o simulador local.
- [`openai-real.json`](workflows/openai-real.json): usa o node oficial OpenAI com a Responses API contra a OpenAI.

Os arquivos não contêm uma chave real. Depois de importar um workflow, selecione ou crie a credencial correspondente no editor.

O fluxo é **Quando executar manualmente → Definir pedido → OpenAI → Resultado**. O node **Definir pedido** concentra o `prompt` e o `modelo`; **Resultado** organiza o texto retornado, o modelo, a indicação de simulação e o ID da resposta.

### Iniciar o aplicativo e o editor com Docker Compose

Use [Docker Engine com Compose ou Docker Desktop](https://docs.docker.com/compose/install/). Mantenha o Docker iniciado e abra um terminal na pasta deste projeto. Se o aplicativo estiver rodando por `npm start`, encerre-o com **Ctrl+C** para liberar a porta `3000`.

Para uma primeira execução demonstrativa, deixe o `.env` ausente ou mantenha `APP_MODE=demonstracao`. Em seguida:

```sh
docker compose version
docker compose up -d --build
docker compose ps
```

Na primeira execução, o Docker precisa baixar as imagens e construir a imagem do aplicativo. O arquivo [compose.yaml](compose.yaml) define somente dois serviços:

| Serviço | Função | Endereço para abrir no navegador |
| --- | --- | --- |
| `laboratorio` | Aplicativo e simulador da API | **http://localhost:3000** |
| `n8n` | Editor do n8n, com imagem fixada em `2.1.4` | **http://localhost:5678** |

Aguarde os serviços ficarem disponíveis; use `docker compose ps` para acompanhar o estado e a indicação `healthy`. Na primeira abertura do n8n, **você configura o proprietário local da instância** pelo editor. Essa conta administra o seu n8n; ela não é uma chave da OpenAI. A demonstração usa apenas a credencial fictícia indicada abaixo.

As portas são publicadas em `127.0.0.1`, para acesso local. O n8n salva configuração, workflows e credenciais no volume persistente `n8n_dados`. Para parar os dois serviços, execute:

```sh
docker compose down
```

Esse comando preserva o volume. Ao executar `docker compose up -d --build` novamente, o n8n reutiliza os dados persistidos.

O Compose lê `APP_MODE`, `OPENAI_API_KEY` e `OPENAI_MODEL` do `.env` para o serviço `laboratorio`. Ao mudar esses valores, aplique-os com:

```sh
docker compose up -d --force-recreate laboratorio
```

A credencial do n8n continua independente: o `.env` do aplicativo não cria nem altera a credencial selecionada no workflow. No Compose deste projeto, `HOST` e `PORT` internos são definidos pelo próprio arquivo, e as portas publicadas são `3000` e `5678`.

### Demonstração local

1. Inicie os dois serviços pelo Compose, conforme os passos anteriores.
2. Abra **http://localhost:5678**.
3. Importe `workflows/openai-demonstracao.json` pela opção de importar um arquivo de workflow.
4. No node OpenAI, crie uma credencial com os campos abaixo e selecione-a no node:

| Campo | Valor da demonstração |
| --- | --- |
| Nome da credencial | `OpenAI - demonstracao local` |
| API Key | `demonstracao-local` — texto fictício, sem relação com uma conta OpenAI |
| Base URL no Compose | `http://laboratorio:3000/v1` |
| Organization ID | Vazio |

5. Execute o workflow manualmente e abra a saída dos nodes. O resultado deve estar identificado como simulado.

**Use somente a credencial fictícia com essa Base URL.** Entre os contêineres deste Compose, `laboratorio` é o endereço do serviço; `127.0.0.1` dentro do contêiner do n8n apontaria para o próprio n8n.

Se você já executa o n8n diretamente no host, junto do aplicativo iniciado por `npm start`, use a Base URL **`http://127.0.0.1:3000/v1`**. Nesse caminho, ajuste a porta se alterou `PORT` no `.env`.

O n8n Cloud pode usar o workflow real com sua própria credencial. Ele não alcança este simulador usando `127.0.0.1` nem o nome interno `laboratorio`; a demonstração deste guia considera execução local.

### Integração real no n8n

1. Importe `workflows/openai-real.json`.
2. Crie uma credencial separada chamada `OpenAI - sua credencial`. Cole sua chave apenas no campo **API Key** dessa credencial. Mantenha a **Base URL** padrão `https://api.openai.com/v1`; confira o **Organization ID** conforme a [documentação do n8n](https://docs.n8n.io/integrations/builtin/credentials/openai/).
3. Selecione essa credencial no node OpenAI. No node **Definir pedido**, substitua `SELECIONE_UM_MODELO_DISPONIVEL` no campo `modelo` por um modelo disponível no seu projeto e compatível com a operação. Ajuste o `prompt` se quiser. O identificador `modelo-demonstracao` serve somente ao simulador.
4. Confira custos, permissões e limites antes de executar uma vez. Observe o texto da resposta e a execução; um teste de credencial bem-sucedido não comprova que a geração com aquele modelo está autorizada.

O workflow real não precisa do servidor simulado. A chave fica na credencial do n8n; não deve ser colada dentro do JSON do workflow nem enviada para o repositório.

## 5. Diagnosticar problemas

| Situação | O que conferir |
| --- | --- |
| `npm start` não reconhece `--env-file-if-exists` | Use Node.js 22.9 ou superior para o aplicativo. O ambiente validado usou Node.js 24.22.1. |
| Porta `3000` ou `5678` ocupada | Encerre o processo que ocupa a porta antes de iniciar o Compose. No caminho Node, você também pode alterar `PORT` no `.env`; isso não muda as portas publicadas no `compose.yaml`. |
| Modo real não inicia | Confira `APP_MODE=openai`, `OPENAI_API_KEY` e `OPENAI_MODEL` no `.env`. Reinicie o processo Node ou recrie o serviço `laboratorio`, conforme o caminho escolhido. Não copie o segredo para mensagens de diagnóstico. |
| Pergunta rejeitada | Envie texto não vazio de até 2.000 caracteres. |
| n8n não alcança o simulador | No Compose, use `http://laboratorio:3000/v1` e confira o estado do serviço `laboratorio`. Com os dois processos diretamente no host, use `http://127.0.0.1:3000/v1`. |
| Chave aceita, mas geração real falha | Confira permissão da operação, disponibilidade do modelo, parâmetros, saldo e limites; leia o código de erro antes de repetir. |
| Erro `429` | Diferencie frequência de chamadas, créditos esgotados e limites de gastos. Repetir não corrige falta de créditos nem muda o limite. |

Uma resposta simulada confirma apenas o funcionamento local. Uma resposta real confirma aquela execução com sua conta, modelo e configuração; não comprova acesso a todos os recursos da API.

## 6. Estudar o endpoint do aplicativo

Com o servidor ligado, você pode testar a mesma API que a interface usa. Este exemplo usa `curl` em um terminal de Linux/macOS ou Git Bash:

```sh
curl --request POST http://localhost:3000/api/perguntar \
  --header 'Content-Type: application/json' \
  --data '{"pergunta":"O que e uma API?"}'
```

No PowerShell, a requisição equivalente pode ser escrita assim:

```powershell
$corpoEstudo = @{ pergunta = "O que e uma API?" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/perguntar" -Method Post -ContentType "application/json" -Body $corpoEstudo
```

A resposta contém `resposta`, `modo` e `modelo`. Na demonstração, `modo` vale `demonstracao` e `modelo` vale `modelo-demonstracao`. No modo real, esse mesmo comando usa a configuração do servidor e pode gerar cobrança; ele não precisa receber a chave no corpo ou no terminal.

O servidor exige JSON e verifica a pergunta independentemente da interface:

| Experimento no corpo da requisição | Resultado esperado |
| --- | --- |
| `{"pergunta":"O que e uma API?"}` | Resposta com os três campos descritos acima |
| `{"pergunta":""}` | HTTP `400`, código `pergunta_vazia` |
| Texto com mais de 2.000 caracteres em `pergunta` | HTTP `400`, código `pergunta_longa` |
| Corpo que não é JSON válido | HTTP `400`, código `json_invalido` |
| Requisição sem `Content-Type: application/json` | HTTP `415`, código `tipo_invalido` |

Os erros do aplicativo têm os campos `erro` e `codigo`. No modo real, o servidor apresenta uma mensagem de diagnóstico sem encaminhar mensagens brutas da OpenAI ou o segredo para o navegador. O aplicativo limita a saída solicitada a 300 tokens e usa um prazo de 30 segundos; uma geração pode ficar incompleta ou expirar. Um prazo expirado não comprova que a OpenAI deixou de processar a chamada: confira o consumo antes de repetir.

## 7. Continuar o estudo

Depois da primeira execução, acompanhe o caminho da pergunta no código, compare as respostas HTTP de sucesso e erro e resolva os [exercícios](EXERCICIOS.md). Em seguida, experimente o workflow de demonstração antes de avançar para sua conta real.

Para aprofundar, estude validação de entrada, tratamento de erros, limites de saída, controle de consumo e rotação de credenciais. Os [recursos conferidos](RECURSOS.md) incluem documentação oficial e aulas em português.

## 8. Validação e alcance dos testes

Em **27/11/2026**, a validação local usou **Node.js 24.22.1** e **n8n 2.1.4**. Os dois workflows foram importados pela CLI. O workflow de demonstração foi executado até **Resultado**, com os quatro nodes concluídos e saída contendo `modelo-demonstracao` e `simulacao: true`.

A importação do workflow real verifica a estrutura do arquivo. A criação de chave e a geração na OpenAI com uma conta real não foram executadas. Os testes locais do backend usam simulações para verificar também o caminho real sem consumir API.

Em **02/12/2026**, `npm run check` e os **16 testes do backend** passaram novamente. O serviço `laboratorio` também respondeu pelo Docker; seus arquivos públicos foram conferidos contra os arquivos do projeto.

Consulte [VALIDACAO.md](VALIDACAO.md) para os resultados do backend e da interface, os comandos de verificação e o estado da validação do editor do n8n no Docker. Disponibilidade do editor, importação de arquivos e execução de workflows são verificações distintas; confira ali a evidência de cada uma.

Não foram criados cadastros remotos nem chaves durante a preparação deste material. A configuração do proprietário local do n8n e de eventuais credenciais reais cabe ao usuário, ao seguir o guia.
