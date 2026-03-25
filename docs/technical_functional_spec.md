# Especificação Técnica e Funcional — Nexus (GMUD)

Este documento detalha o funcionamento interno da plataforma Nexus e as justificativas técnicas (**The "Why"**) por trás de cada decisão arquitetural tomada para a Telefônica/Vivo.

---

## 🏗️ 1. Arquitetura Funcional (O Fluxo de Negócio)
A POC resolve o ciclo de vida inicial de uma Mudança Técnica (CHG) em dois cenários críticos:

### 1.1. Fluxo de Criação (Síncrono/Command)
- **Ação**: O usuário preenche os metadados técnicos (Título, Componente, Ambiente).
- **Tratamento**: A aplicação realiza um comando `POST` síncrono. O botão de submissão é bloqueado e exibe um estado de "Syncing", garantindo que o usuário saiba que a criação é uma operação transacional imediata.
- **Por que Síncrono?**: Para garantir a integridade do ID da GMUD antes de prosseguir. É um padrão "Command" que exige confirmação de recebimento.

### 1.2. Fluxo de Monitoramento (Assíncrono/Event-Driven)
- **Ação**: Uma vez criada, a GMUD entra em uma fila de processamento no "Cluster".
- **Tratamento**: O frontend não faz "refreshes" manuais. Ele utiliza um **Polling Reativo** (simulando um Event Stream/Kafka). A cada 5s, o estado é atualizado e as mudanças de status (`CREATED` -> `PREPARED` -> `COMPLETED`) fluem automaticamente para a tela.
- **Por que Assíncrono?**: Reflete a realidade de sistemas distribuídos onde o deploy e a validação técnica ocorrem em background (Azure DevOps/Pipelines).

---

## 🛠️ 2. Arquitetura Técnica (O "Como" e o "Porquê")

### 2.1. Angular Signals: Gestão de Estado de Fluxo Fino
- **O quê?**: Utilizamos `signal()`, `computed()` e `effect()` em vez de `BehaviorSubject`.
- **Por que?**:
  1.  **Performance**: O Angular Signals introduz o conceito de "Fine-Grained Reactivity", onde apenas os nós do DOM vinculados ao sinal são atualizados.
  2.  **Menos Complexidade**: Reduzimos o uso de operadores complexos de RxJS para tarefas simples de estado, tornando o código mais legível para novos desenvolvedores na Vivo.

### 2.2. Vertical Slice Architecture (Feature Folders)
- **O quê?**: Todo o código da feature de GMUD está dentro de `features/chg/`.
- **Por que?**:
  1.  **Escalabilidade**: Evita o "Big Ball of Mud". Conforme o Nexus cresce para centenas de funcionalidades, cada time pode ser dono de sua pasta/slice.
  2.  **Onboarding**: Um novo desenvolvedor focado em GMUD não precisa vasculhar pastas globais de `services/` ou `models/`. Tudo está no seu contexto.

### 2.3. Luminous Light UI (Experience First)
- **O quê?**: Design baseado em Glassmorphism, Mesh Gradients e Tipografia Luminous.
- **Por que?**:
  1.  **Impacto Percebido**: Em uma "Demonstração da Solução", a percepção de valor e modernidade é crucial. Interfaces brancas e limpas com efeitos modernos transmitem confiança e "estado da arte".
  2.  **Acessibilidade**: Contrastes bem definidos e foco em tipografia legível (Outfit/Inter).

### 2.4. In-Memory Mock Layer (Integration Strategy)
- **O quê?**: Injeção condicional do `HttpClientInMemoryWebApiModule` em `app.config.ts`.
- **Por que?**:
  1.  **Independência de Rede**: Permite apresentar a POC em qualquer ambiente de demonstração, mesmo sem internet ou acesso a um backend real.
  2.  **Contrato Seguro**: O serviço de mock segue rigorosamente o contrato OpenAPI v1, facilitando o "switch" para a API real apenas alterando uma flag no `environment.ts`.

---

## 📡 3. Estratégia de Eventos: Event-Driven Simulation
Para cumprir o requisito de arquitetura orientada a eventos, implementamos:

1.  **Event Stream Component**: Uma visualização lateral que mostra cada evento técnico (`ChangePreparedEvent`, `DeployFinishedEvent`) conforme o status evolui.
2.  **Tracking & Traceability**: O uso de timestamps em cada evento demonstra como a Telefônica pode auditar processos de deploy assíncronos que falharam ou tiveram sucesso.

---

## ✨ Conclusão: Por que esta arquitetura é ideal?
A solução Nexus não apenas resolve o problema atual, mas define um **Blue-print de Engenharia**. Ao adotar **Signals**, **Slices** e **Event-Driven UI**, ela minimiza o custo de manutenção futura (TCO) e maximiza a agilidade de entrega, atendendo plenamente à maturidade exigida pela RFP.
