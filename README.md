# API Key da OpenAI no n8n

Projeto executável e aula independente para aprender a usar a **API da OpenAI** e configurar sua credencial no **n8n**. Há uma interface para enviar perguntas, um backend JavaScript, uma demonstração sem chave, uma integração com a API real e dois workflows importáveis no n8n.

Embora a aula use o nome “chave do ChatGPT”, configuramos o acesso programático à API da OpenAI. O login no aplicativo ChatGPT é uma configuração diferente.

## Rodar o projeto

Com **Node.js 22.9 ou superior**, execute:

```sh
git clone https://github.com/Kalebreus/API-Key-da-OpenAI-no-n8n.git
cd API-Key-da-OpenAI-no-n8n
npm start
```

Abra **http://localhost:3000** e clique em **Enviar pergunta**. O modo padrão é **demonstração**, com respostas locais identificadas como simuladas. Não precisa de chave nem de instalação de dependências.

Para usar IA real na interface, copie `.env.example` para `.env`, configure `APP_MODE=openai`, `OPENAI_API_KEY` e `OPENAI_MODEL`, e reinicie o servidor. A chave fica no backend; o modo real pode gerar cobrança na sua conta da API. Veja o [passo a passo completo](EXECUTAR.md).

| Caminho | Como funciona |
| --- | --- |
| Interface em modo demonstração | Navegador → backend → resposta fixa simulada; sem chamadas externas. |
| Interface em modo OpenAI | Navegador → backend → Responses API; chave no `.env` local. |
| [Workflow de demonstração](workflows/openai-demonstracao.json) | n8n → simulador local; usa apenas a credencial fictícia `demonstracao-local`. |
| [Workflow real](workflows/openai-real.json) | n8n → OpenAI; selecione sua credencial no editor e configure o modelo. |

O n8n é opcional para rodar a interface. Para executar os workflows no n8n, siga [EXECUTAR.md](EXECUTAR.md); a configuração da credencial do n8n é independente do `.env` do aplicativo.

Para iniciar **o aplicativo e o editor do n8n juntos**, também há uma opção com Docker Compose:

```sh
docker compose up --build
```

Abra o aplicativo em **http://localhost:3000** e o editor em **http://localhost:5678**. Pare uma execução anterior de `npm start` antes de usar essa opção, pois ambos usam a porta `3000`. Na credencial fictícia do workflow de demonstração via Docker, a Base URL é `http://laboratorio:3000/v1`. Veja a configuração completa em [EXECUTAR.md](EXECUTAR.md).

Para conferir o código localmente:

```sh
npm run check
npm test
```

O laboratório foi feito para execução local. Disponibilizar o backend com sua chave para outras pessoas exige autenticação e controles de uso próprios.

## Estudar do básico ao avançado

Comece pelos conceitos deste guia, siga o [roteiro de configuração no n8n](./ROTEIRO-N8N.md) e pratique nos [exercícios com soluções](./EXERCICIOS.md). As [fontes e videoaulas](./RECURSOS.md) permitem conferir as orientações. A documentação foi consultada em **27/11/2026**; nomes de campos e opções podem variar conforme a versão e as permissões da conta.

## 1. Entender as peças antes de configurar

Uma API permite que um programa solicite uma operação a outro serviço. O n8n organiza essas operações em um fluxo: um gatilho inicia a execução, um nó envia uma solicitação e os próximos nós usam o resultado.

Pense na chave como um **crachá de acesso**. O nome da organização identifica o lugar; o crachá permite entrar nas áreas autorizadas. Saber o identificador de uma organização não substitui a credencial.

| Conceito | Papel nesta aula |
| --- | --- |
| Conta ou login | Acesso humano aos produtos e painéis. Não deve ser colocado no campo API Key. |
| ChatGPT | Aplicativo de conversas, com configurações e cobrança próprias. |
| API Key | Segredo usado para autenticar solicitações à API. |
| Organização da API | Contexto que reúne administração, faturamento e projetos. |
| Projeto | Separa recursos e acesso de um trabalho dentro da organização. |
| Organization ID | Identificador da organização; não é senha nem chave. |
| Credencial do n8n | Configuração em que o n8n guarda os dados de autenticação usados pelos nós. |

Para a exploração pessoal, use uma **chave de projeto pertencente ao seu usuário**. Uma automação implantada pode ter uma **conta de serviço do projeto**, com identidade própria. Uma **Admin API key** serve para administração da organização, não é a credencial indicada para gerar respostas neste exercício. Veja a [orientação oficial sobre chaves e contas de serviço](https://developers.openai.com/api/docs/guides/api-keys).

## 2. Preparar o ambiente de estudo

Você precisa acessar a plataforma da API da OpenAI, ter acesso ao projeto desejado e abrir uma instância do n8n. Pode estudar os conceitos e resolver os exercícios conceituais antes de criar uma credencial.

No n8n, um nó é uma etapa do fluxo. Uma credencial pode ser selecionada por nós compatíveis, sem copiar o segredo para cada campo de texto. A chave deve ficar na **credencial OpenAI**, enquanto o fluxo registra o que fazer e com quais dados.

Exemplo sanitizado de planejamento, sem qualquer segredo real:

```text
Projeto de estudo: estudos-n8n
Nome da credencial: OpenAI — estudos
Tarefa inicial: produzir uma resposta curta em português
API Key: inserida somente no campo protegido da credencial
```

Esse registro serve para organizar o estudo; não é uma configuração importável nem uma credencial utilizável.

## 3. Conferir faturamento e controlar o teste

**ChatGPT e API têm sistemas de faturamento separados.** Uma assinatura elegível pode oferecer créditos promocionais para uma organização da API vinculada; isso não transforma a assinatura em uso ilimitado da API. Confira o saldo, a elegibilidade e as condições efetivas da sua organização antes de executar. A referência é a [explicação oficial de faturamento dos dois produtos](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform).

O custo depende do modelo, dos dados de entrada e saída e dos recursos usados. Tokens são unidades de processamento de texto; não equivalem necessariamente a palavras. Uma execução do n8n pode fazer várias chamadas, sobretudo com agentes, repetição ou processamento de muitos itens. Para começar, planeje uma execução manual com entrada pequena e resposta curta, conferindo os preços atuais nas fontes de [RECURSOS.md](./RECURSOS.md).

Os limites de gastos da organização e do projeto podem ter comportamentos diferentes conforme a configuração:

| Controle | O que acontece |
| --- | --- |
| Alerta ou limite sem bloqueio habilitado | Notifica ou acompanha o gasto; não interrompe as chamadas por si só. |
| **Enforce a hard limit** habilitado | Bloqueia solicitações afetadas quando o gasto acompanhado atinge o limite. |

A aplicação do bloqueio não é instantânea: pode ocorrer um pequeno excedente durante a propagação. Limites da organização e do projeto podem se aplicar à mesma solicitação. Não confunda limite financeiro com limite de requisições por minuto. Confira os [controles de gastos atuais](https://developers.openai.com/api/docs/guides/spend-limits).

## 4. Criar a chave no contexto certo

O roteiro completo está em [ROTEIRO-N8N.md](./ROTEIRO-N8N.md). A sequência resumida é:

1. Entre na plataforma da API e confira a organização selecionada.
2. Selecione o projeto do estudo; crie um projeto separado se tiver a permissão necessária.
3. Abra a área de chaves desse projeto e crie uma nova chave secreta para seu usuário.
4. Dê um nome que explique o uso, como `estudos-n8n`, e revise permissões e validade disponíveis.
5. Transfira o segredo para a credencial do n8n. Não o use como anotação da aula.

O projeto escolhido determina o contexto da chave. Se uma opção de criação não aparecer, confira sua função e seu acesso ao projeto, em vez de supor que qualquer conta pode administrar tudo. A [documentação de projetos](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform) explica essas diferenças.

## 5. Entender as permissões

Uma chave aceita não significa autorização para qualquer operação. As permissões da identidade e as restrições da chave precisam permitir a tarefa.

**Read Only não permite gerar uma resposta.** Gerar texto envolve uma operação de criação; uma chave restrita precisa permitir a operação e os recursos exigidos pelo nó. O n8n também pode precisar ler informações para preencher seletores ou verificar a conexão.

Escolha o acesso necessário para o fluxo, sem conceder permissões administrativas para tentar resolver qualquer erro. Os conjuntos de permissões podem variar por recurso: use a [referência de permissões de chaves](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform) para orientar a configuração.

## 6. Preencher a credencial OpenAI do n8n

No n8n, crie ou selecione uma credencial do tipo **OpenAI**. No campo **API Key**, cole **somente a chave**: sem aspas, sem um objeto JSON e sem acrescentar `Bearer`. O conector prepara a autenticação; você não está escrevendo manualmente um cabeçalho HTTP.

O campo **Organization ID** não recebe a chave nem o nome do projeto. Segundo a [documentação da credencial do n8n](https://docs.n8n.io/integrations/builtin/credentials/openai/), ele é necessário quando você pertence a múltiplas organizações; caso contrário, deixe-o vazio. Confira a organização correta antes de preencher.

Salve a credencial e selecione-a no nó OpenAI apropriado. Siga o roteiro para montar o primeiro fluxo manual e conferir cada campo na sua versão do n8n.

## 7. Separar teste de conexão e geração

Um teste de credencial é uma verificação específica do conector. Mesmo que passe, não comprova que uma geração completa funcionará com qualquer modelo, operação, permissão ou condição de cobrança.

Faça essa distinção ao registrar o aprendizado:

| Etapa | O que você observa |
| --- | --- |
| Salvar a credencial | A configuração foi armazenada no n8n. |
| Testar a credencial | O teste oferecido pelo conector retornou seu resultado. |
| Executar o nó | Uma operação real foi solicitada ao serviço. |
| Conferir saída e uso | O retorno e o consumo correspondem à execução realizada. |

Selecione um modelo disponível para o projeto e compatível com a operação e a versão do nó. O nome de um modelo visto em uma videoaula não garante acesso atual.

Uma entrada simples para o primeiro teste é:

```text
Explique em uma frase, em português, o que é uma API.
```

Esse texto é uma sugestão de entrada, não uma resposta obtida durante a preparação do material. Depois de executar no seu ambiente, observe a saída real e o consumo correspondente, sem colocar credenciais no registro.

## 8. Investigar falhas sem trocar tudo de uma vez

Leia a mensagem e o código de erro antes de repetir a execução:

- **Autenticação:** confira a credencial selecionada, a chave completa, sua validade e uma possível revogação.
- **Permissão:** compare a operação do nó com os acessos da chave e da identidade.
- **Modelo:** confira disponibilidade, identificador e compatibilidade com o nó.
- **Cobrança ou limite:** veja saldo, uso e limites do projeto e da organização.

Um erro `429` pode exigir investigar a causa específica: limite financeiro e limite de frequência não são a mesma coisa. Repetir imediatamente uma chamada bloqueada por gasto não corrige o motivo do bloqueio.

Para pedir ajuda, compartilhe a mensagem sanitizada, a operação e a versão do n8n. Não envie a chave, nem uma captura de tela que a revele.

## 9. Avançar para uma automação implantada

Uma conta de serviço separa a identidade da automação da pessoa que a desenvolveu. Ao evoluir o estudo para implantação, revise projeto, permissões, validade e responsáveis pela operação. A orientação oficial distingue [desenvolvimento pessoal e identidade da aplicação](https://developers.openai.com/api/docs/guides/api-keys).

Não coloque o segredo em README, workflow exportado, código versionado, logs ou JavaScript entregue ao navegador do usuário. No n8n, ele pertence à credencial, não ao prompt ou ao conteúdo de um nó comum. O acesso administrativo à interface do n8n também precisa ser controlado.

Se uma chave for exposta, revogue-a e substitua-a na credencial; apagar o texto publicado não invalida o segredo. Em uma rotação planejada, atualize a automação, confira a nova credencial e retire a anterior. Consulte as [boas práticas oficiais de proteção de chaves](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety).

## 10. Praticar e registrar o resultado

Em [EXERCICIOS.md](./EXERCICIOS.md), há seis exercícios e um desafio final com soluções, do reconhecimento dos campos ao diagnóstico de uma configuração. Use [RECURSOS.md](./RECURSOS.md) para continuar pelas fontes oficiais e videoaulas verificadas.

Use o [modelo de registro](./MODELO-DE-REGISTRO.md) para explicar o projeto utilizado, a operação escolhida, o motivo das permissões e o resultado observado, sempre sem segredos. Isso documenta o aprendizado melhor do que uma captura da chave.

## Arquivos e alcance da validação

| Arquivo | Conteúdo |
| --- | --- |
| `README.md` | Conceitos e progressão do estudo. |
| [EXECUTAR.md](EXECUTAR.md) | Como rodar a interface, ativar a API real e importar os workflows. |
| [server.js](server.js) | Backend, integração Responses, validação e simulador local. |
| [public/](public/) | Interface com carregamento, resposta, erros e identificação do modo. |
| [workflows/](workflows/) | Fluxos importáveis de demonstração e de integração real com OpenAI. |
| [compose.yaml](compose.yaml) | Aplicativo e editor n8n local em contêineres, com dados do n8n em volume persistente. |
| [.env.example](.env.example) | Modelo de configuração; copie para um `.env` local. |
| [test/server.test.js](test/server.test.js) | Testes de integração HTTP e tratamento de falhas, sem chamadas pagas. |
| [ROTEIRO-N8N.md](./ROTEIRO-N8N.md) | Passo a passo para configurar e experimentar no n8n. |
| [EXERCICIOS.md](./EXERCICIOS.md) | Exercícios, desafio e soluções. |
| [RECURSOS.md](./RECURSOS.md) | Documentação e vídeos conferidos. |
| [MODELO-DE-REGISTRO.md](./MODELO-DE-REGISTRO.md) | Estrutura para documentar sua prática sem publicar segredos. |

Consulte [VALIDACAO.md](VALIDACAO.md) para saber o que foi executado nos testes e seus limites. A integração com uma conta real da OpenAI exige sua credencial e não foi usada nos testes deste repositório.
