# Exercícios — API Key da OpenAI no n8n

São seis exercícios progressivos e um desafio final. O objetivo é compreender a configuração e diagnosticar situações de exemplo sem criar uma chave, acessar uma conta privada ou executar chamadas à API.

## Como estudar

Comece pelo [README](./README.md), consulte o [roteiro do n8n](./ROTEIRO-N8N.md) e use as [fontes oficiais](./RECURSOS.md) para conferir as informações. Para o desafio, há um [modelo de registro sanitizado](./MODELO-DE-REGISTRO.md).

Todos os nomes, mensagens e resultados apresentados aqui são fictícios ou descrições conceituais. Eles não comprovam que uma credencial real foi configurada, testada ou autorizada.

Resolva com nomes simbólicos, como `OpenAI - estudos`, e justifique suas decisões. Estes exercícios podem ser feitos no papel. Para praticar com o projeto executável, siga [EXECUTAR.md](EXECUTAR.md) e acompanhe a configuração no [roteiro](./ROTEIRO-N8N.md). Mantenha segredos fora das respostas.

Prefixo, comprimento e regex não comprovam que uma chave autentica, tem permissão, acessa um modelo ou dispõe de créditos. As telas e permissões também podem variar com a versão do n8n e com as configurações da conta.

## 1. Básico — distinguir chave, identificadores e credencial

**Objetivo:** reconhecer a função de cada elemento antes de preencher campos.

Associe as descrições aos conceitos:

| Descrição | Conceito a identificar |
| --- | --- |
| Segredo usado para autenticar requisições | ? |
| Estrutura que reúne projetos e configurações da organização | ? |
| Escopo que organiza recursos e acesso de uma aplicação ou estudo | ? |
| Configuração do n8n que fornece autenticação aos nós | ? |
| Serviço/produto de conversa cuja assinatura não substitui a configuração de cobrança da API | ? |

Depois responda: um ID de projeto pode ocupar o campo de API Key? E o nome da credencial n8n prova que ela funciona?

<details>
<summary>Ver solução e explicação</summary>

As respostas, na ordem, são:

1. **API key**: credencial secreta que autentica a requisição.
2. **Organização**: contexto administrativo que reúne projetos e outras configurações.
3. **Projeto**: escopo para organizar recursos, acesso e acompanhamento de uso.
4. **Credencial OpenAI do n8n**: configuração que um nó seleciona para se autenticar.
5. **ChatGPT**: produto com cobrança separada da API, ainda que algumas assinaturas elegíveis possam oferecer benefícios específicos de créditos.

Um ID de projeto identifica um contexto; não substitui um segredo de autenticação. O mesmo vale para o ID de organização.

`OpenAI - estudos` é apenas um nome simbólico para reconhecer uma credencial no n8n. Dar esse nome a um registro não prova que a chave existe, está ativa ou permite uma determinada operação.

Confira os conceitos e as distinções de cobrança no [README](./README.md).

</details>

## 2. Básico — corrigir um rascunho de configuração

**Objetivo:** identificar o que pertence a cada campo sem preencher segredos reais.

Um rascunho fictício propõe:

| Campo | Rascunho a revisar |
| --- | --- |
| Nome da credencial | `OpenAI - estudos` |
| API Key | `Bearer <VALOR_NAO_INCLUIDO>` |
| Organization ID | `<ID_DO_PROJETO>` |
| Base URL, se exibido | `https://api.openai.com/v1` |
| Autenticação adicional | Copiar o mesmo segredo para um JSON de headers no nó |

Explique o que manter e o que corrigir. Não transforme a tabela em uma credencial importável nem substitua os placeholders por dados reais.

<details>
<summary>Ver solução e explicação</summary>

| Campo | Decisão correta para o planejamento |
| --- | --- |
| Nome da credencial | Pode manter `OpenAI - estudos`; é um nome simbólico. |
| API Key | Em uma configuração futura, o campo recebe somente o valor da chave. Não se acrescenta `Bearer` manualmente. Neste estudo, o valor permanece ausente. |
| Organization ID | Não recebe ID de projeto. A documentação do n8n orienta usar o ID da organização quando necessário para selecionar entre múltiplas organizações; nos demais casos, deixar vazio. |
| Base URL, se exibido | O endereço apresentado é o padrão da API OpenAI para este cenário. |
| Autenticação adicional | Não duplicar o segredo em headers manuais. A credencial OpenAI já fornece a autenticação ao nó. |

O n8n monta o header de autenticação a partir da credencial. Acrescentar `Bearer` ao valor do campo ou copiar a chave para outro lugar pode produzir erros e aumentar a exposição do segredo.

A opção de headers personalizados existe para necessidades específicas; ela não é necessária apenas para repetir a autenticação padrão.

O resultado deste exercício é uma **revisão de campos**, não uma configuração executada. Compare com o [roteiro do n8n](./ROTEIRO-N8N.md) e com a [documentação oficial da credencial](https://docs.n8n.io/integrations/builtin/credentials/openai).

</details>

## 3. Intermediário — separar listagem de modelos e geração

**Objetivo:** planejar permissões suficientes sem conceder acesso administrativo desnecessário.

Considere estes relatos fictícios:

1. “O teste da credencial conseguiu listar modelos. Logo, qualquer geração já está autorizada.”
2. “Para gerar uma resposta curta de texto, vou conceder administração da organização, arquivos, fine-tuning e todos os demais recursos.”
3. “A mesma chave pessoal deve ser compartilhada por toda a equipe e usada permanentemente na automação de produção.”

Corrija os três relatos e descreva uma proposta de acesso para um estudo individual e outra para uma automação implantada.

<details>
<summary>Ver solução e explicação</summary>

**Relato 1:** listar modelos e gerar respostas são operações diferentes. O teste de credencial consultado no código oficial do n8n usa `/models`. Seu sucesso indica acesso àquela operação naquele contexto; não comprova autorização para geração, acesso ao modelo escolhido ou condições de cobrança para a chamada pretendida.

**Relato 2:** planeje o menor acesso necessário. Para este cenário, considere leitura do catálogo e autorização para requisitar o recurso de geração escolhido. A permissão exata depende do nó e do endpoint usado. Não acrescente arquivos, fine-tuning ou administração apenas porque existem na lista.

Uma chave somente de leitura não basta para produzir uma resposta de modelo. Também não adianta a chave permitir uma operação que o usuário ou a conta de serviço proprietária não pode realizar.

**Relato 3:** não use uma chave pessoal compartilhada como identidade permanente de uma equipe ou aplicação. A orientação oficial distingue:

| Situação | Identidade adequada para planejar |
| --- | --- |
| Desenvolvimento ou exploração individual | Chave de projeto pertencente ao próprio usuário. |
| Aplicação, tarefa agendada ou automação implantada | Conta de serviço do projeto, com permissões e ciclo de vida próprios. |
| Administração programática de organizações e projetos | Credencial administrativa separada; não é necessária para uma geração comum. |

Este exercício não exige criar nenhuma dessas identidades. Registre somente a escolha e a justificativa.

Fontes: [chaves e contas de serviço](https://developers.openai.com/api/docs/guides/api-keys), [permissões OpenAI](https://developers.openai.com/api/docs/guides/rbac) e [implementação oficial da credencial n8n](https://github.com/n8n-io/n8n/blob/master/packages/nodes-base/credentials/OpenAiApi.credentials.ts).

</details>

## 4. Intermediário — entender cobrança, alertas e limites

**Objetivo:** evitar conclusões incorretas sobre o que uma assinatura ou orçamento garante.

Analise as situações fictícias:

1. Uma pessoa assina ChatGPT e conclui que toda chamada de API já está incluída sem outra verificação.
2. Um projeto tem alerta em um valor de orçamento; alguém afirma que nenhuma requisição poderá ultrapassar esse valor.
3. O projeto tem enforcement de limite rígido ativado; alguém garante que o gasto registrado nunca poderá ultrapassar o valor, nem ligeiramente.
4. O consumo atingiu um limite e alguém recomenda aumentar todos os limites imediatamente, sem identificar a causa.

Escreva uma correção para cada conclusão, sem alterar cobrança, saldo ou configurações reais.

<details>
<summary>Ver solução e explicação</summary>

1. **ChatGPT e API têm cobrança separada.** A documentação atual menciona benefícios de créditos para assinaturas elegíveis, mas a elegibilidade e a ativação precisam ser conferidas. Não se deve prometer API ilimitada, presumir saldo ou concluir que nenhuma assinatura pode oferecer benefício algum.
2. **Alerta não é bloqueio.** Uma notificação ajuda a acompanhar o gasto, mas não interrompe o tráfego por si só.
3. **Enforcement é um controle diferente.** A documentação atual descreve a opção `Enforce a hard limit` para limites de projeto e organização. Ela pode fazer requisições afetadas falharem quando o gasto acompanhado alcança o limite. A aplicação do bloqueio não é instantânea, portanto pode ocorrer pequena ultrapassagem enquanto a mudança de estado se propaga.
4. **Diagnostique antes de decidir.** É necessário identificar se o problema é crédito, limite de projeto, limite de organização, limite de uso aprovado ou frequência de requisições. Elevar um limite muda uma decisão de gasto e não é uma correção automática para todos os casos.

| Controle ou condição | O que permite concluir |
| --- | --- |
| Alerta de gasto | Uma notificação pode ser emitida; não é garantia de interrupção. |
| Limite com enforcement | Há bloqueio das requisições afetadas, sujeito ao comportamento e ao atraso documentados. |
| Saldo de créditos | É uma condição da cobrança da API; não substitui limites de frequência nem permissões. |
| Limite de frequência | Restringe o ritmo de uso; não é a mesma coisa que orçamento. |

O resultado esperado é um planejamento que distinga esses mecanismos, sem afirmar que um alerta funciona como teto rígido nem que o enforcement é instantâneo.

Fontes: [faturamento ChatGPT e API](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform) e [limites de gastos](https://developers.openai.com/api/docs/guides/spend-limits).

</details>

## 5. Avançado neste tema — diagnosticar por camada

**Objetivo:** usar o contexto e os detalhes do erro, sem atribuir uma causa única ao status HTTP.

Os registros abaixo são **fictícios e sanitizados**, usados apenas para raciocínio. Os formatos e textos de erros reais podem variar. Nenhuma chamada foi feita para produzi-los.

Para cada caso, identifique a camada principal a investigar e o próximo passo de análise. Não faça novas requisições nem altere credenciais, região ou cobrança.

| Caso | Evidência disponível |
| --- | --- |
| A | HTTP `401`; a mensagem informa que a credencial não foi aceita, sem outros detalhes. |
| B | HTTP `401`; a mensagem informa que o IP da requisição não está autorizado. |
| C | HTTP `403`; a mensagem informa acesso negado ao recurso solicitado. |
| D | HTTP `403`; a mensagem informa país ou região não suportada. |
| E | HTTP `429`; `error.code = rate_limit_exceeded`; há orientação de espera no header `Retry-After`. |
| F | HTTP `429`; `error.code = credit_balance_exhausted`. |
| G | HTTP `429`; `error.code = project_spend_limit_exceeded`. |
| H | HTTP `429`; `error.code = organization_spend_limit_exceeded`. |
| I | HTTP `429`; `error.code = organization_usage_limit_exceeded`. |
| J | HTTP `429`; só há o status e uma mensagem genérica, sem código ou contexto suficiente. |

<details>
<summary>Ver solução e explicação</summary>

| Caso | Camada e próximo passo de análise |
| --- | --- |
| A | Autenticação/contexto. Conferir se a credencial selecionada corresponde à organização e ao projeto pretendidos, se está ativa e se há erro de preenchimento. O status isolado não prova que a chave foi revogada nem determina uma causa única. |
| B | Restrição de origem da requisição. Conferir o IP de saída do executor n8n e a política de acesso aplicável. Não concluir que a chave está incorreta apenas porque o status é `401`. |
| C | Autorização/contexto do recurso. Conferir permissões da chave e de seu proprietário, projeto e recurso/modelo solicitado, seguindo a mensagem real. Não recomendar acesso administrativo amplo como solução genérica. |
| D | Disponibilidade regional. Conferir a documentação de regiões suportadas e o contexto do executor. Não confundir automaticamente com saldo, formato da chave ou frequência. |
| E | Frequência. Planejar redução do ritmo e, quando apropriado, tentativas limitadas respeitando `Retry-After`. Não implementar repetição infinita. |
| F | Créditos da API. Conferir a organização e seu saldo/benefício elegível. Repetir a requisição não repõe créditos. |
| G | Limite de gastos do projeto. Conferir qual projeto foi cobrado e se alcançou seu limite com enforcement. Decidir sobre continuidade antes de qualquer alteração do limite. |
| H | Limite de gastos da organização. Conferir o limite e o uso agregado; trocar de projeto não elimina um limite da organização que também se aplica. |
| I | Limite de uso aprovado para a organização. Distinguir esse limite dos limites de gastos configurados e dos limites temporários de frequência. |
| J | Informação insuficiente. Obter detalhes sanitizados do erro e contexto antes de escolher uma ação. Não declarar “acabou o saldo” ou “aguarde alguns segundos” apenas pelo `429`. |

Uma boa ordem de investigação é:

1. **Configuração:** credencial escolhida, nó, operação e endereço usado.
2. **Autenticação e contexto:** identidade, organização, projeto e restrições aplicáveis.
3. **Autorização:** permissão para listar modelos não comprova permissão para gerar uma resposta.
4. **Modelo/recurso:** compatibilidade e acesso ao que foi solicitado.
5. **Uso e cobrança:** frequência, créditos e limites, conforme os detalhes do erro.

Registre status, `error.code` quando existir e uma descrição sanitizada. Não copie headers de autenticação, chaves ou dados de execução sensíveis para o registro.

No caso E, a espera é uma estratégia para uma condição temporária identificada. Nos casos de créditos ou limites de gastos, repetir por conta própria não resolve a condição. A tabela não é uma regra universal de que `401` sempre significa um problema e `403` sempre significa outro.

Consulte [códigos de erro oficiais](https://developers.openai.com/api/docs/guides/error-codes) e as demais [fontes do material](./RECURSOS.md).

</details>

## 6. Avançado neste tema — planejar rotação e resposta a vazamento

**Objetivo:** distinguir uma troca preventiva de credencial de uma chave exposta publicamente.

Analise dois cenários fictícios:

- **Cenário 1:** uma credencial será trocada de forma planejada, sem evidência de exposição.
- **Cenário 2:** um segredo foi publicado em um repositório público. Alguém propõe apenas apagar a linha no próximo commit e continuar usando a mesma chave.

Descreva o plano para cada caso. Não crie, revogue, copie ou teste uma chave real para resolver o exercício.

<details>
<summary>Ver solução e explicação</summary>

**Cenário 1 — rotação planejada:** o plano pode prever emitir uma substituta no contexto correto, atualizar a credencial gerenciada do n8n, verificar seu funcionamento e revogar a antiga. A verificação deve considerar a operação pretendida e seu possível custo; não basta presumir que listar modelos comprova toda a geração.

Nenhum segredo deve aparecer no registro, nos parâmetros públicos do workflow ou em headers copiados manualmente. A chave futura deve ser tratada somente no armazenamento de credenciais apropriado do n8n.

**Cenário 2 — exposição pública:** tratar a chave como comprometida. O plano deve priorizar sua revogação, sem manter a chave exposta ativa apenas para aguardar uma troca conveniente. Depois, corrigir o material publicado e considerar o histórico e outras cópias na limpeza, coordenando mudanças de histórico quando necessário. A remoção de uma linha não invalida uma credencial que já pode ter sido copiada.

Uma substituta, se necessária, deve ser configurada somente pelo canal de credenciais e nunca publicada para “mostrar que o erro foi corrigido”. Também cabe revisar o uso relacionado ao incidente e registrar apenas informações sanitizadas.

Adicionar um arquivo às regras de exclusão do Git não apaga commits anteriores nem revoga segredos. Da mesma forma, ocultar parte do texto em uma captura de tela não resolve uma chave já exposta em outro lugar.

Esses são planos de estudo. Neste exercício não executamos alterações de credenciais, limpeza de repositório nem testes de API.

Fonte: [chaves, armazenamento e ciclo de vida](https://developers.openai.com/api/docs/guides/api-keys). Consulte também as recomendações de segurança reunidas em [RECURSOS.md](./RECURSOS.md).

</details>

## Desafio final — produzir um registro de configuração sem segredos

**Objetivo:** reunir as decisões em um documento revisável, sem apresentar um plano como uma integração já validada.

Use o [modelo de registro](./MODELO-DE-REGISTRO.md) para documentar uma futura configuração de estudo. Não inclua campos com chave, IDs reais de conta, headers de autenticação ou exportações de credenciais.

Seu registro deve explicar:

1. A finalidade e o nome simbólico da credencial.
2. A versão do n8n e o nó/operação, quando conhecidos; caso contrário, a informação deve ficar explicitamente pendente.
3. A identidade apropriada para o contexto e as permissões planejadas.
4. O que listar modelos comprovaria e o que ainda não comprovaria.
5. As condições de cobrança e os controles de gasto a conferir.
6. Um diagnóstico de erro fictício, com status e código suficientes para justificar a análise.
7. O plano de rotação e a ação diferente exigida por uma exposição pública.
8. O status **não executado**, com as limitações dessa revisão documental.

<details>
<summary>Ver exemplo de solução e critérios de revisão</summary>

Um registro adequado pode conter:

| Parte | Exemplo sanitizado |
| --- | --- |
| Finalidade | Estudar a configuração de geração de texto no n8n. |
| Nome simbólico da credencial | `OpenAI - estudos`. |
| Estado | **Planejamento documental; não executado.** |
| Versão do n8n | Não informada; conferir na instalação antes de seguir o roteiro. |
| Nó e operação | A definir conforme a versão instalada e o objetivo de geração. |
| Modelo | Não selecionado; confirmar compatibilidade e acesso posteriormente. |
| Identidade planejada | Chave de projeto do usuário para exploração individual; avaliar conta de serviço para uma automação implantada. |
| Permissões | Leitura do catálogo quando necessária e autorização para o recurso de geração escolhido; sem administração da organização para este objetivo. |
| Local da chave | Somente na credencial gerenciada do n8n, em eventual configuração futura; nenhum valor presente no documento. |
| Teste de credencial | Não realizado. Uma listagem bem-sucedida comprovaria aquela operação naquele contexto, sem garantir geração nem condições de cobrança. |
| Cobrança | API e ChatGPT separados; eventual benefício de créditos depende da elegibilidade e ativação verificadas na conta. Nenhum saldo foi consultado. |
| Controle de gasto | Conferir alertas e enforcement de limite como mecanismos distintos; considerar o atraso documentado de aplicação do bloqueio. |
| Diagnóstico fictício | HTTP `429`, código `project_spend_limit_exceeded`: investigar o limite com enforcement do projeto antes de decidir se o uso deve continuar. Não repetir automaticamente nem concluir que é um simples limite de frequência. |
| Rotação | Procedimento futuro separado, com atualização da credencial e revogação da antiga. Se houver exposição pública, priorizar revogação e retirada do segredo publicado. |
| Limitações | Sem chave criada, sem credencial configurada, sem autenticação testada e sem geração de resposta. |

O exemplo é uma referência de conteúdo, não um arquivo de workflow importável. Adapte-o ao [modelo de registro](./MODELO-DE-REGISTRO.md), mantendo o status de cada informação fiel ao que foi realmente feito.

Confira o resultado por estas perguntas:

- Uma pessoa consegue entender o plano sem receber nenhum segredo ou identificador real de conta?
- O documento distingue informações conhecidas, decisões planejadas e pontos ainda pendentes?
- As permissões estão ligadas a uma operação, em vez de liberar todos os recursos por conveniência?
- O diagnóstico usa a evidência disponível e admite informação insuficiente quando necessário?
- Alertas e limites rígidos estão descritos com seus comportamentos diferentes?
- Nenhum trecho afirma que a chave é válida por seu formato ou que a integração foi testada sem ter sido?
- O plano trata vazamento público como comprometimento, sem confiar apenas na remoção de uma linha?

Concluir este desafio comprova uma revisão conceitual e documental. Não comprova a validade de uma chave, a disponibilidade de um modelo, a autorização de uma conta nem a execução funcional de um workflow n8n.

</details>
