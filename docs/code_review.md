# Code Review Técnica: Projeto Nexus GMUD

## 🏅 Pontos Fortes e Melhores Práticas
- **Angular 19 Standalone**: Uso de componentes standalone e `inject()` em vez de injeção por construtor, seguindo as diretivas modernas do framework.
- **Signals**: Gestão de estado reativa e eficiente usando `signal()` e `computed()`, eliminando a necessidade de Zone.js em arquiteturas zoneless futuras.
- **Modern Syntax**: Implementação do novo fluxo de controle `@if`, `@for` e `@empty`, tornando o template mais limpo e legível.
- **Mock Layer Isolado**: A separação entre `InMemoryDataService` e um `docker-compose` com `json-server` permite testar diferentes níveis de rede e latência.
- **Polling Resiliente**: O serviço `GmudService` gerencia a subscrição de polling de forma segura, garantindo a atualização assíncrona da timeline.

## ⚠️ Áreas de Melhoria (Recomendações)
- **Tipagem de Formulários**: O `gmudForm` usa tipagem implícita. Recomenda-se o uso de `FormControl<string>` para maior segurança em tempo de compilação.
- **Gerenciamento de Erros**: Atualmente o erro causa console logs ou desativa o `isSubmitting`. Seria ideal um interceptor global para exibir `Snackbars` / `Toasts`.
- **Intervalos Hardcoded**: O tempo de polling (5s) e do mock (10s) está fixo no código. Poderia ser movido para o objeto `environment`.
- **Modularização de CSS**: O componente principal possui quase 200 linhas de CSS inline. Mover para um arquivo `.scss` separado facilitaria a manutenção.

---

## 🧪 Estratégia de Testes

Estamos aplicando **Testes Unitários** focados em:
1.  **Service**: Garantir que as chamadas HTTP seguem a especificação OpenAPI v1 e que os sinais são atualizados corretamente.
2.  **Component**: Validar o ciclo de vida do formulário e o comportamento da interface ao clicar em uma GMUD (ativação da timeline).

### Execução dos Testes:
```bash
npm test
```
