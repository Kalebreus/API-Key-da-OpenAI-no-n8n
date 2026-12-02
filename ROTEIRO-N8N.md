# Laboratório: conectar a OpenAI ao n8n

[Voltar ao guia](README.md) · [Exercícios com soluções](EXERCICIOS.md) · [Fontes e vídeos](RECURSOS.md)

**Projeto para praticar:** [EXECUTAR.md](EXECUTAR.md) mostra como iniciar a interface, executar o simulador e importar os workflows prontos. Este roteiro explica a configuração passo a passo, inclusive para montar o fluxo por conta própria.

Este roteiro começa com a configuração da credencial e termina com um fluxo mínimo. Você pode estudar e desenhar tudo antes de criar uma chave. A execução com sua conta é uma etapa opcional que pode consumir créditos ou gerar cobrança de API.

Os nomes abaixo foram conferidos na documentação em **27 de novembro de 2026**. A posição dos botões pode variar conforme a versão, o idioma e as permissões da sua conta. O roteiro usa o nó **OpenAI**, sem precisar de um AI Agent.

## 1. Prepare o ambiente e entenda o caminho

Você precisa de acesso a uma instância do n8n, à plataforma de API da OpenAI e a um projeto em que possa criar uma chave. No n8n hospedado por você, proteja também a instância e os acessos administrativos: guardar a chave como credencial não protege uma instalação inteira mal configurada.

O fluxo que vamos montar é:

```text
Você inicia o teste
        ↓
Manual Trigger
        ↓
OpenAI — envia um texto usando a credencial salva no n8n
        ↓
Saída da execução — mostra a resposta ou o erro
```

O navegador abre o editor do n8n. Quem usa a chave para chamar a API é o serviço do n8n; ela não deve virar código JavaScript de uma página pública.

Antes da execução, consulte [preços](https://openai.com/api/pricing/) e [modelos](https://developers.openai.com/api/docs/models). Não há um modelo ou valor fixo obrigatório para esta aula. Confira a disponibilidade no seu projeto e a compatibilidade com a operação escolhida.

## 2. Escolha o projeto e crie a chave

1. Entre na [plataforma da OpenAI](https://platform.openai.com/). Confira a organização e o projeto selecionados.
2. Abra **Settings**, selecione seu projeto e procure **API Keys**. O [link fornecido na aula](https://platform.openai.com/settings/organization/api-keys) pode abrir uma tela que exige selecionar o projeto.
3. Escolha **Create new secret key**. Para seu estudo individual, use uma chave de projeto vinculada ao seu usuário e um nome descritivo, como `estudo-n8n`.
4. Revise as permissões. O princípio é permitir apenas as operações necessárias. Uma chave **Read Only** não autoriza gerar respostas. Se usar **Restricted**, permita a leitura de modelos necessária à seleção/teste e a operação de geração utilizada pelo nó.
5. Copie o segredo no momento da criação e guarde-o em um gerenciador de senhas ou outro armazenamento de segredos apropriado. O valor completo não fica disponível para consulta posterior. Se perdê-lo, crie uma substituta.

Se a opção de criar a chave não aparecer, confira sua participação e permissões no projeto. Não é necessário criar uma **Admin API key** para este laboratório. Para uma automação implantada, estude uma conta de serviço do projeto, com acesso próprio, conforme o [guia de identidades e chaves](https://developers.openai.com/api/docs/guides/api-keys).

## 3. Salve a credencial no n8n

Abra um workflow novo e adicione o nó **OpenAI**. No seletor de credenciais, crie uma credencial **OpenAI**. Você também pode criá-la pela área de credenciais da instância.

| Campo | Como preencher |
| --- | --- |
| Nome da credencial | Um nome reconhecível, como `OpenAI — estudos`. Não é o segredo. |
| API Key | Cole somente o valor da chave. Não adicione `Bearer`, aspas nem um objeto JSON. |
| Organization ID | Conforme a documentação do n8n, preencha se pertencer a múltiplas organizações; nos demais casos, deixe vazio. Não use o ID do projeto neste campo. |

Salve a credencial e use o teste de conexão oferecido pela interface. Não mude endereços de API ou configurações avançadas para tentar corrigir uma chave inválida.

**O que o teste comprova?** A implementação consultada do n8n testa a credencial acessando o catálogo de modelos. Passar nesse teste não comprova permissão para gerar texto, acesso ao modelo escolhido ou disponibilidade de créditos. A geração precisa ser observada separadamente. Veja a [documentação de credenciais](https://docs.n8n.io/integrations/builtin/credentials/openai/) e a [implementação oficial](https://github.com/n8n-io/n8n/blob/master/packages/nodes-base/credentials/OpenAiApi.credentials.ts).

## 4. Monte uma geração simples

Conecte **Manual Trigger → OpenAI**. Configure o nó:

| Configuração | Valor do laboratório |
| --- | --- |
| Credencial | A credencial OpenAI que você acabou de salvar |
| Resource | `Text` |
| Operation | `Generate a Model Response` |
| Model | Um modelo disponível no seu projeto, compatível com a operação e com custo que você conferiu |
| Messages | Adicione uma mensagem do tipo `Text`, com papel `User` |
| Texto da mensagem | `Explique o que é uma API em uma frase curta, em português.` |

Essa operação usa a **Responses API** e está no nó OpenAI V2, disponível desde o n8n **1.117.0**. A [documentação de operações de texto](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-langchain.openai/text-operations/) descreve os campos. A operação antiga `Message a Model` usava a API **Chat Completions**, e foi renomeada para `Generate a Chat Completion`. Se sua versão mostrar apenas a operação antiga, consulte a documentação correspondente ou atualize sua instalação para seguir este roteiro com Responses.

Não coloque chaves, dados pessoais ou documentos privados na mensagem. Deixe ferramentas adicionais, imagens e arquivos para outro laboratório. Se houver um campo de limite de saída, configure-o de acordo com o modelo: limitar a resposta ajuda a controlar consumo, mas não garante um teto exato de gasto.

## 5. Execute uma vez e observe

Quando quiser realizar a parte prática com sua conta, confira cobrança, limites e modelo antes de iniciar o workflow manualmente. Uma execução pode gerar custo mesmo que a resposta não siga perfeitamente o pedido.

Na saída, procure o conteúdo de texto retornado. O formato varia com a versão e opções do nó; não pressuponha um caminho JSON fixo. Uma resposta curta sobre API confirma que **aquela execução** funcionou. Não comprova que todos os modelos e operações estejam liberados.

Se a chamada falhar, leia o status, a mensagem e o campo `error.code`, quando disponível. Evite clicar repetidamente em executar. Primeiro descubra a camada que falhou:

| Evidência | Investigação útil |
| --- | --- |
| Não conecta nem lista modelos | Verifique chave, organização, rede e permissões de leitura; confira a mensagem exata. |
| Conecta, mas não gera | Confira permissão da operação, acesso ao modelo, parâmetros e condições de uso/cobrança. |
| `429` por frequência | Reduza simultaneidade e frequência. Retentativas limitadas, com espera progressiva, podem ajudar. |
| `429` por créditos ou gasto | Confira saldo e limites indicados pelo código. Repetir a mesma chamada não repõe créditos nem muda limites. |

Use o [guia oficial de erros](https://developers.openai.com/api/docs/guides/error-codes) para o diagnóstico completo. Uma falha de autenticação e uma falta de saldo são problemas diferentes, mesmo que ambas impeçam o fluxo.

## 6. Controle consumo e preserve a credencial

Revise gastos no projeto e na organização. Os [controles atuais de gastos](https://developers.openai.com/api/docs/guides/spend-limits) distinguem alertas de bloqueio: um alerta avisa e mantém as chamadas; **Enforce a hard limit** pode bloquear chamadas ao atingir o gasto contabilizado. A aplicação do bloqueio tem atraso e pode haver pequena ultrapassagem. Isso é diferente dos limites de requisições por minuto.

Uma automação com vários itens pode fazer várias chamadas. Comece com um item, um disparo manual e uma mensagem curta. Só depois acrescente agendamento, repetição e tratamento de erros.

Para uma troca planejada de chave: crie a substituta, atualize a credencial no n8n, verifique o fluxo e revogue a antiga. **Se houver vazamento, revogue a chave comprometida imediatamente**, confira o uso e substitua-a; apagar o texto de um commit não elimina o segredo do histórico nem invalida a chave.

Antes de compartilhar um workflow, revise o arquivo exportado e os dados de execução. Credenciais inseridas manualmente em headers, mensagens ou outros campos podem aparecer no export. Compartilhe somente uma versão revisada, sem segredos nem dados privados. Este repositório não precisa receber export de credenciais.

## 7. Registre o aprendizado

Copie o [modelo de registro](MODELO-DE-REGISTRO.md) e escreva o que montou, o que observou e o que ainda não executou. Use nomes simbólicos. Não publique a chave nem capturas do campo de segredo.

Depois resolva os [seis exercícios e o desafio](EXERCICIOS.md). O objetivo é conseguir explicar por que cada configuração existe, além de reconhecer os botões.

**Verificação:** consulte [VALIDACAO.md](VALIDACAO.md) para os testes executados do aplicativo e dos workflows. A conexão com uma conta real da OpenAI não foi usada nos testes.
