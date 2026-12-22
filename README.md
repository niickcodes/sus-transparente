# SUS Transparente

> **Protótipo de transparência explicável para filas da saúde pública** - desenvolvido para o **1º Hackathon Tech Girls (Tema: Saúde Pública)**.

---

## 1. O Problema: Por que olhar o SUS Transparente se o SUS já marca dia de consulta?

Nas Unidades Básicas de Saúde (UBS), consultas simples costumam sair com data marcada. **Porém, para especialidades (Ortopedia, Cardiologia, Oftalmologia), exames complexos e cirurgias**, o cidadão **não sai com data definida**: ele recebe um protocolo de encaminhamento e entra na **fila de regulação**, onde pode aguardar semanas ou meses até surgir uma vaga.

É justamente **nesse período de espera** (entre o pedido e o dia da marcação, ou quando há remarcações por imprevistos) que hoje falta transparência:
- O paciente não sabe sua posição nem **por qual motivo** outras pessoas foram chamadas antes;
- Não enxerga se falta algum exame pré-operatório para liberar sua vaga;
- A falta de informação gera ansiedade, idas desnecessárias à UBS e judicialização;
- Na ponta da gestão, falta visibilidade rápida de **em qual etapa** a fila regional travou (agenda, anestesista, equipamento, desistências ou faltas).

> **Em resumo:** quando a vaga já tem dia marcado, o paciente só precisa comparecer. O **SUS Transparente** resolve o **antes**: transforma os meses de espera na fila da regulação em informação clara, auditável e humana.

---

## 2. Como a Solução Funciona

O sistema conecta **duas visões em tempo real** sobre os mesmos dados:

### Visão do Cidadão (Fila Explicável + LGPD)
- **Busca por protocolo sintético** (sem exigir cadastro ou senha, pensado para todas as idades, com botão **Aumentar Letra (A+)**).
- **Resumo da Posição:** posição atual, faixa estimada de espera, unidade, especialidade e classificação de risco.
- **Sua Pontuação Individual (`0–100 pts`):** decomposição transparente dos critérios aplicados (*Classificação de Risco Clínica*, *Tempo de Espera Acumulado*, *Janela Terapêutica* e *Elegibilidade a Mutirão*).
- **Comparação com a Fila (LGPD):** explica quem está **na frente** e quem está **atrás** usando apenas **grupos clínicos anonimizados** - zero exposição de nomes, CPFs ou prontuários de terceiros.
- **Histórico de Mudanças (Auditoria):** linha do tempo cronológica mostrando avanços e recuos na fila (ex.: entrada de urgências ou abertura de mutirão).
- **Comprovante Versionado:** gera resumo verificável com data/hora, versão da fila e hash simulado.
- **Avisos Regionais:** comunicado de campanhas da região (ex.: *Mutirão da Dengue*, *Dia D de Vacinação*, *Mutirão Preventivo*).

### Visão do Gestor (Detector de Gargalo Regional – Efeito Funil)
- **Funil de 4 Etapas:** compara volume e taxa de retenção entre *Solicitação/Triagem → Oferta de Agenda → Pré-requisito Clínico → Execução/Atendimento*.
- **Alertas Automáticos de Gargalo:** identifica onde a rede travou, o código padronizado (`FALTA_ANESTESISTA`, `EQUIPAMENTO_MANUTENCAO`, `FALTA_INSUMO`, `AUSENCIA_PACIENTE`, `REMANEJAMENTO_URGENCIA`), o impacto em dias extras e a ação sugerida.
- **Simulador de Eventos ao Vivo:** permite clicar em **"Registrar Bloqueio"** ou **"Simular Mutirão (+10)"** e ver o funil, os alertas, a espera média e a **linha do tempo do cidadão atualizarem imediatamente**.

### Visão Visual das Campanhas Regionais

O sistema adapta o comunicado regional automaticamente conforme a localidade do cidadão ou da unidade selecionada:

| Mutirão da Dengue (Sul / Leste) | Dia D de Vacinação (Norte) | Mutirão Preventivo (Centro) |
| :---: | :---: | :---: |
| ![Mutirão da Dengue](./public/campaigns/dengue.jpg) | ![Dia D de Vacinação](./public/campaigns/vacinacao.jpg) | ![Mutirão Preventivo](./public/campaigns/preventivo.jpg) |

### Fluxo em Tempo Real (Cidadão ↔ Gestor)

```mermaid
flowchart LR
    A["Protocolo Sintético<br/>(ex: SUS-2026-0142)"] --> B["Motor de Regras<br/>(queueEngine.ts)"]
    C["Simulador do Gestor<br/>(Bloqueio ou Mutirão +10)"] --> B
    B --> D["Visão do Cidadão<br/>Posição, Pontuação e Histórico"]
    B --> E["Visão do Gestor<br/>Funil 4 Etapas e Gargalos"]
```

---

## 3. Roteiro Rápido para Testar (Demo em 30 segundos)

Para facilitar a avaliação técnica, as duas visões estão acessíveis diretamente no topo (sem barreira de login) com protocolos fictícios pré-carregados:

1. Na aba **Para o Cidadão**, teste os protocolos `SUS-2026-0142` (Ortopedia), `SUS-2026-0891` (Cardiologia), `SUS-2026-0334` (Oftalmologia) e `SUS-2026-0518` (Cirurgia Geral).
2. Clique em **Emitir Comprovante** para visualizar o registro versionado e teste o botão **Aumentar Letra (A+)** no cabeçalho.
3. Vá na aba **Para o Gestor**, selecione *Hospital Regional São Lucas* + *Ortopedia* e clique em **Registrar Bloqueio** ou **Simular Mutirão (+10)**.
4. Clique em **Ver na Visão do Cidadão** e observe a posição, a previsão e o topo do **Histórico de mudanças na sua fila** atualizados em tempo real.

---

## 4. Escalabilidade, Integração e Privacidade

- **Arquitetura desacoplada:** toda a lógica de priorização e simulação fica isolada em [`src/utils/queueEngine.ts`](src/utils/queueEngine.ts) e os dados em [`src/data/mockData.ts`](src/data/mockData.ts). Em produção, basta substituir a fonte local por uma API integrada ao **SISREG / RNDS** (Rede Nacional de Dados em Saúde) e incluir autenticação **Gov.br / CNES** para gestores e acesso via **QR Code / WhatsApp** para cidadãos — inclusive para casos de **Alta Complexidade / TFD (Tratamento Fora de Domicílio)**.
- **Privacidade (LGPD) e Ética Médica:** todos os dados exibidos são **100% fictícios** (sem nomes, CPFs ou prontuários reais). A interface informa explicitamente que o sistema é apoio à transparência e à regulação, **não substituindo avaliação médica presencial**.

---

## 5. Tecnologias e Estrutura do Projeto

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Vite
- **Hospedagem:** Build 100% estático (`npm run build` → pasta `dist/` com `base: './'`), compatível com hospedagem compartilhada (**HostGator** / Apache) sem necessidade de servidor Node.js.

```text
src/
├── components/
│   ├── CitizenView.tsx             # Visão do Cidadão (busca, posição, explicabilidade, histórico)
│   ├── ManagerView.tsx             # Visão do Gestor (funil 4 etapas, gargalos, simulador)
│   ├── RegionalCampaignBanner.tsx  # Avisos regionais (Dengue, Vacinação, Preventivo)
│   ├── ReceiptModal.tsx            # Comprovante versionado com hash simulado
│   └── IconBadge.tsx               # Componente padronizado de ícones acessíveis
├── data/
│   └── mockData.ts                 # Unidades, especialidades, protocolos e campanhas fictícias
├── utils/
│   └── queueEngine.ts              # Motor transparente de score, espera e simulações
└── App.tsx                         # Navegação, acessibilidade (A+) e estado reativo global
```

### Como rodar localmente

```bash
npm install
npm run dev
```

Para gerar o build de produção (pasta `dist/`):

```bash
npm run build
```
