# Documentação de Arquitetura Frontend — Projeto Nexus (GMUD)

## 1. Introdução e Propósito
Este documento descreve a arquitetura do frontend para a POC **Nexus**, desenvolvida como parte da "Demonstração da Solução" para a Telefônica/Vivo. O objetivo é demonstrar maturidade técnica, aderência a padrões modernos de engenharia e capacidade de entrega em ecossistemas complexos e orientados a eventos.

---

## 2. Visão Geral da Arquitetura (Angular 2026)
A solução adota os padrões de **Arquitetura Enterprise de 2026**, focada em performance máxima, manutenibilidade e escalabilidade.

### 2.1. Core Tecnológico
- **Framework**: Angular 19+ (Standalone-first).
- **Reatividade**: **Angular Signals** para gerenciamento de estado granular e alto desempenho (Change Detection otimizado).
- **Paradigma**: **Zoneless Application**, reduzindo o overhead do Zone.js e melhorando o Core Web Vitals.

### 2.2. Organização: Feature-Based / Vertical Slice
Em vez da divisão tradicional por tipo de arquivo, utilizamos a estrutura de **Slices Verticais**, onde cada funcionalidade de negócio contém sua própria lógica, componentes e serviços.

**Estrutura da POC:**
- `src/app/features/chg`: Domínio de Gestão de Mudanças.
  - `gmud-main/`: Dashboard e formulário.
  - `gmud.service.ts`: Orquestração de dados e polling.
- `src/app/core/`: Componentes transversais (Auth, HTTP Interceptors, Mock Layer).
- `src/app/shared/`: Componentes reusáveis (UI/UX) e modelos de dados comuns.

---

## 3. Padrões e Decisões Arquiteturais (ADR)

### 3.1. Estado e Reatividade: Signals vs RxJS
**Decisão**: Uso predominante de Signals para estado de UI.
- **Motivador**: Redução de boilerplate e maior performance em aplicações complexas da Telefônica.
- **Vantagem**: O Angular 2026 permite detecção de mudanças cirúrgica. O RxJS é mantido apenas para fluxos complexos de stream (como o polling de eventos).

### 3.2. Comunicação e Integração de Eventos
**Decisão**: Implementação de **Polling Inteligente** simulando Event-Driven via Frontend.
- **Cenário 1 (Síncrono)**: O formulário de criação de CHG utiliza Command Pattern via POST, com bloqueio de UI (UX Síncrona).
- **Cenário 2 (Assíncrono)**: O monitoramento de status utiliza uma arquitetura de recepção de eventos simulada por polling de 5 segundos, refletindo mudanças de estado (Kafka-like) sem intervenção do usuário.

### 3.3. Mock Data Layer (In-Memory vs External)
**Decisão**: Camada de Mock controlada via `Environments`.
- **Benefício**: Permite desenvolvimento isolado sem backend (In-Memory) ou testes de integração reais via Docker (JSON-Server).

---

## 4. Comparativo e Justificativa Técnica
A escolha por **Standalone + Slices + Signals** sobre o padrão tradicional de **NgModules + Service-per-Type** baseia-se em:

| Critério | Padrão 2026 (Nexus) | Padrão Tradicional |
| :--- | :--- | :--- |
| **Escala** | Alta (Isolamento por Feature) | Média (Dependência de Módulos) |
| **Performance** | Otimizada (Zoneless/Signals) | Pesada (Zone.js/Check-Always) |
| **Manutenibilidade** | Clean Code / Redução de Boilerplate | Alto volume de arquivos boilerplate |
| **Teste** | Testes Unitários Granulares | Testes complexos de integração |

---

## 5. Estratégia de Qualidade e Segurança
- **Clean Code**: Nomes expressivos, funções pequenas e única responsabilidade.
- **Testes**: Cobertura de testes unitários para Services (lógica) e Components (UI).
- **Segurança**:
  - Sanitização de inputs nativa do Angular.
  - Interceptadores de token (Auth Service isolado).
  - Tratamento de erro centralizado para evitar vazamento de dados técnicos.

---

## 6. Observabilidade
A aplicação implementa **Logging Estruturado** no serviço de GMUD, permitindo rastrear:
- Latência de respostas da API.
- Ciclo de vida de eventos assíncronos (Creation -> Prepared -> Completed).
- Falhas de rede com política de retentativa automática.

---

## 7. Instruções de Execução (Vertical Slice)
A solução está containerizada e pode ser iniciada com:
```bash
docker compose up --build
```
Acesse o portal em: `http://localhost:4200`
