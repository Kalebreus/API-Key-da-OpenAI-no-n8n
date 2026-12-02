# Recursos — Pegando chave API do ChatGPT

[Guia principal](README.md) · [Laboratório no n8n](ROTEIRO-N8N.md) · [Exercícios](EXERCICIOS.md)

**Fontes conferidas em 27/11/2026.** Esta é uma aula independente sobre obter uma **chave da API da OpenAI** para configurar uma credencial no n8n. O nome usado na aula faz referência ao ChatGPT, mas a chave pertence à plataforma de API da OpenAI.

Este documento reúne referências para estudo. Para rodar o aplicativo e os workflows do repositório, siga [EXECUTAR.md](EXECUTAR.md).

## Documentação oficial

| Recurso | Idioma consultado | Nível sugerido | Utilidade nesta aula |
| --- | --- | --- | --- |
| OpenAI: [Developer quickstart](https://developers.openai.com/api/docs/quickstart) | Inglês | Iniciante | Visão inicial da API e da autenticação com chave. Os exemplos de programação ajudam a entender o que o n8n faz ao chamar o serviço. |
| OpenAI: [Managing projects in the API platform](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform) | Inglês | Iniciante a intermediário | Referência para selecionar organização e projeto, encontrar **API Keys**, criar uma chave e entender suas permissões. Uma chave pessoal criada em um projeto fica vinculada a esse projeto. |
| OpenAI: [Managing billing for ChatGPT and the API platform](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform) | Inglês | Iniciante | Explica que ChatGPT e plataforma de API possuem sistemas de cobrança separados. A assinatura e os créditos usados dentro do ChatGPT não devem ser confundidos com saldo e cobrança da API. |
| OpenAI: [API credits benefit for eligible ChatGPT subscriptions](https://help.openai.com/en/articles/20001626-api-credits-benefit-for-eligible-chatgpt-subscriptions) | Inglês | Iniciante | Complementa a informação de cobrança: podem existir benefícios de créditos de API para assinaturas elegíveis, sujeitos às condições e à ativação descritas na página. Isso não torna a API ilimitada nem unifica as cobranças. |
| OpenAI: [Pricing](https://developers.openai.com/api/docs/pricing) | Inglês | Iniciante a intermediário | Fonte para consultar preços atuais conforme modelo, operação e recursos utilizados. Não use valores de um vídeo antigo como tabela vigente. |
| OpenAI: [Best practices for API key safety](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety) | Inglês | Iniciante a intermediário | Orientações oficiais para manter o segredo fora de repositórios e aplicações públicas, acompanhar uso e substituir ou revogar chaves quando necessário. |
| n8n: [OpenAI credentials](https://docs.n8n.io/integrations/builtin/credentials/openai/) | Inglês | Iniciante | Referência principal para preencher a credencial **OpenAI** com o campo **API Key** e conferir quando o **Organization ID** é necessário. |
| n8n: [OpenAI node](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-langchain.openai/) | Inglês | Iniciante a intermediário | Mostra as operações disponíveis e a seleção de credenciais para integrar OpenAI a um workflow. A página também registra diferenças entre versões do node. |
| n8n: [Instalação com Docker Compose](https://docs.n8n.io/deploy/host-n8n/install-options/install-using-docker-compose.md) | Inglês | Intermediário | Referência oficial para entender a instalação em contêineres. Para este laboratório local, use o `compose.yaml` e os passos de `EXECUTAR.md`. |
| n8n: [OpenAI Chat Model](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.lmchatopenai/) | Inglês | Iniciante a intermediário | Complemento para aulas que usam um modelo conectado a um agente. Ajuda a distinguir esse subnode do node OpenAI e informa que a lista de modelos depende do acesso da conta. |

As páginas públicas de documentação foram consultadas. Páginas privadas de contas, saldos, credenciais e pagamentos não foram acessadas.

## Conceitos para levar para a prática

- **Chave é uma credencial secreta.** Ela autentica requisições à API; não é o nome do modelo, o ID do projeto ou uma senha do ChatGPT. Criar uma chave não garante acesso a todo modelo nem saldo para executar operações.
- **Cobrança da API é separada.** Confira o estado da organização da API, eventuais créditos e a tabela oficial antes de executar um fluxo. Uma assinatura do ChatGPT, por si só, não demonstra que aquela organização possui créditos disponíveis. Benefícios promocionais devem ser verificados nas condições oficiais.
- **No caminho desta aula, a chave fica na credencial OpenAI do n8n.** O node seleciona essa credencial. Não coloque o segredo no prompt, em um campo de dados, em código, em cabeçalhos escritos manualmente no workflow ou em arquivos JSON publicados no GitHub. Use apenas um marcador como `SUA_CHAVE_AQUI` em exemplos de estudo.
- **Projeto, permissões e acesso importam.** Leia as opções disponíveis no projeto e conceda as permissões necessárias à integração. Confira os campos exigidos na documentação de credenciais do n8n para sua configuração, sem copiar identificadores de exemplos de terceiros.
- **Interfaces mudam.** Tutoriais podem mostrar menus, nomes de operações e versões anteriores dos nodes. A documentação atual do n8n também apresenta Gateway credits no n8n Cloud como alternativa à chave própria; este material estuda especificamente a configuração com API key, sem ativar essa alternativa.
- **Uma chave exposta precisa ser revogada.** Retirar o texto de uma captura ou de um commit novo não invalida o segredo que já vazou. Siga a orientação oficial de substituição e revogação e confira o uso da conta.

## Canais em português

Os links levam aos canais dos próprios autores. Cada canal tem outros assuntos; a relação direta com esta aula está nos vídeos selecionados abaixo.

| Canal | Idioma | Nível sugerido | Por que consultar |
| --- | --- | --- | --- |
| [Caio Arimura](https://www.youtube.com/channel/UCuZYDLRSl3hNBuFDOIUcrXw) | Português | Iniciante | Possui uma aula específica de criação de credencial OpenAI no n8n, com referência à chave da plataforma de API. |
| [Aprendendo Sites](https://www.youtube.com/@aprendendosites) | Português | Iniciante | O curso selecionado apresenta credenciais e inclui um capítulo sobre a credencial OpenAI e os custos da API. |

## Videoaulas específicas verificadas

| Aula e autor | Publicação informada pelo YouTube | Idioma / nível sugerido | O que foi confirmado na descrição |
| --- | --- | --- | --- |
| [#04 Conectando N8N ao Chat GPT: Criando Credenciais da OpenAI (API Key)](https://www.youtube.com/watch?v=B_WyuhFEfgU) — Caio Arimura | 01/12/2025 | Português / iniciante | Demonstra a criação da credencial OpenAI no n8n, o campo para API Key e a referência à página de chaves da OpenAI. É um tutorial anterior à data desta revisão: confira os campos atuais na documentação oficial. |
| [O Curso de N8N Mais Completo do YouTube (Gratuito e Para Iniciantes)](https://www.youtube.com/watch?v=IMLWtPgBiME) — Aprendendo Sites | 23/09/2026 | Português / iniciante | A descrição lista fundamentos de credenciais e o capítulo **“Credencial da OpenAI e custos da API”**, a partir de **1:05:36**. O curso inclui instalação e integrações adicionais; concentre-se nesse capítulo para esta aula. |

O termo “Gratuito” faz parte do título do segundo vídeo; custos de API e serviços demonstrados devem ser conferidos separadamente nas fontes oficiais.

Títulos, autores, URLs, datas e assuntos foram conferidos pelos metadados e descrições do YouTube. A reprodução dos vídeos não foi verificada.

## Roteiro de estudo

1. Leia o quickstart e explique com suas palavras a diferença entre usar o ChatGPT e chamar a API da OpenAI por um workflow.
2. Consulte a documentação de projetos e identifique o caminho até **API Keys**. Estude a relação entre organização, projeto, chave e permissões; não registre nenhum segredo nas anotações.
3. Leia as páginas de cobrança, benefícios elegíveis e preços. Diferencie assinatura do ChatGPT, créditos da API e custo de uma operação. Esta leitura pode ser feita sem executar uma chamada paga.
4. Assista à aula específica de credenciais ou ao capítulo indicado do curso. Compare o que aparece no vídeo com a documentação atual do n8n.
5. Desenhe o fluxo de configuração: **projeto OpenAI → chave secreta → credencial OpenAI no n8n → node que seleciona a credencial**. No desenho, use apenas nomes de campos e marcadores fictícios.
6. Confira se a continuação do curso usa o node **OpenAI** ou o subnode **OpenAI Chat Model** e consulte a página correspondente. Não escolha modelo nem preço apenas pelo exemplo do vídeo.
7. Antes de compartilhar qualquer material de estudo, confira que ele contém apenas instruções e marcadores fictícios. Uma futura configuração real deve manter o segredo exclusivamente na credencial apropriada, fora do repositório e de exports públicos.
