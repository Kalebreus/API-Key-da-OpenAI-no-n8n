# O que foi testado

[Executar o projeto](EXECUTAR.md) · [Guia da aula](README.md)

Verificação inicial realizada em **27/11/2026**, com **Node.js 24.22.1**, Chromium e **n8n 2.1.4**. Em **02/12/2026**, a sintaxe, os 16 testes do backend e a interface móvel foram conferidos novamente, incluindo o aplicativo em Docker. Nenhuma chave real da OpenAI foi usada e nenhuma chamada paga foi executada.

## Backend JavaScript

`npm run check` conferiu a sintaxe do servidor e do código do navegador. `npm test` executou **16 testes**, todos aprovados, usando o runner nativo do Node.js.

Os testes cobrem:

- Demonstração sem chave e sem chamadas externas.
- Envio HTTP no modo de integração: URL, autenticação, modelo, entrada e leitura do texto no formato da Responses API.
- Configuração pública sem segredo e bloqueio de acesso a arquivos como `.env` e `server.js`.
- Validação de entrada, JSON inválido, tamanho do corpo e origem externa.
- Erros de autenticação, acesso, frequência, créditos, limite de gastos e serviço indisponível.
- Remoção de detalhes privados das mensagens devolvidas ao navegador.
- Timeout, falha de rede, JSON inesperado, geração incompleta e retorno sem texto.
- Simulador compatível com a entrada de mensagens do n8n, isolado da API real.

No teste da integração, um servidor HTTP local representa a OpenAI. Isso verifica o comportamento do código e o contrato de comunicação; não verifica a validade de uma chave real nem o acesso de uma conta a um modelo.

## Interface no navegador

Os testes em Chromium headless verificaram:

- Envio de uma pergunta ao backend em execução e apresentação da resposta simulada.
- Recuperação de falha na configuração inicial pelo botão de reconectar.
- Estado de carregamento, bloqueio de envios duplicados e recuperação após erro.
- Preservação da pergunta e envio pelo atalho de teclado.
- Identificação do modo OpenAI e aviso de custo, usando respostas controladas no teste.
- Exibição de conteúdo como texto, sem executar HTML vindo da resposta.
- Layout em desktop e celular, sem rolagem horizontal no tamanho verificado.

As respostas controladas do teste da interface não vieram da OpenAI.

## Workflows do n8n

Os dois arquivos da pasta [workflows/](workflows/) foram importados no **n8n 2.1.4**. O workflow de demonstração foi executado pela CLI com uma credencial fictícia armazenada somente no banco temporário de teste.

O caminho executado foi:

```text
Quando executar manualmente → Definir pedido → OpenAI → Resultado
```

Os quatro nós concluíram com sucesso. O último nó retornou um texto iniciado por `[SIMULAÇÃO LOCAL]`, `modelo: modelo-demonstracao` e `simulacao: true`. A execução terminou com `finished: true`.

O nó utilizado é o **OpenAI oficial, versão 2.1**, com a operação **Generate a Model Response**. A credencial de demonstração aponta ao simulador do projeto. Esse teste valida uma execução efetiva no n8n sem usar uma conta da OpenAI.

O workflow real foi importado. Sua execução contra a OpenAI exige escolher sua credencial e um modelo disponível; essa etapa não foi executada no teste. Versões diferentes do n8n podem alterar telas, opções e compatibilidade.

## Docker Compose

Em **02/12/2026**, o serviço `laboratorio` iniciou pelo Compose, respondeu à pergunta de demonstração e serviu os mesmos arquivos de interface do projeto. O teste no Chromium confirmou o envio e a apresentação da resposta simulada, sem erro JavaScript nem rolagem horizontal no tamanho móvel verificado.

O arquivo Compose foi validado com `docker compose config --quiet`. A extração da imagem oficial do serviço `n8n` falhou por falta de espaço no armazenamento de 8 GB deste ambiente. Por isso, a inicialização do editor e a comunicação entre os dois contêineres **não foram validadas aqui**. A execução dos quatro nós do workflow foi validada pela CLI, conforme descrito acima.

A opção Docker inclui os dois serviços e exige espaço para baixar e extrair suas imagens. O caminho `npm start` do aplicativo funciona independentemente do editor n8n.

## Reproduzir

```sh
npm run check
npm test
npm start
```

Abra a interface e siga [EXECUTAR.md](EXECUTAR.md) para importar e executar a demonstração no n8n. Mantenha a credencial fictícia separada de qualquer credencial real.
