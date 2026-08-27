# 🔒 FSM - Firewall Sentinel Mobile

> **Firewall Móvel Corporativo com Inteligência Integrada e Gestão Centralizada B2B.**

---

## 📌 Visão Geral do Projeto
O **FSM (Firewall Sentinel Mobile)** é uma solução de cibersegurança móvel orientada ao ecossistema corporativo (B2B). A arquitetura foi desenhada para atuar como um firewall DNS e de rede nos smartphones corporativos (Android/iOS via MDM), enquanto todas as políticas de filtragem, telemetria e inteligência de ameaças são coordenadas por um console web centralizado.

### 🌟 Principais Recursos
- **Filtragem Bidirecional (Entrada e Saída):** Controle granular de tráfego Outbound (de dentro pra fora) e defesas de Inbound (de fora pra dentro).
- **Integração com Threat Intelligence (URLhaus Abuse.ch):** Sincronização automatizada de mais de 16.000 URLs e botnets C2 ativas.
- **Worker em Background:** Robô autônomo para download periódico e cacheamento de regras em segundo plano sem impactar a performance web.
- **Console Web Corporativo:** Interface responsiva construída em React + TypeScript + TailwindCSS.
- **Backend de Alta Performance:** API REST em Python (FastAPI) preparada para processamento e ingestão rápida de regras.
- **Provisionamento Zero-Touch (MDM):** Configurações prontas para implantação via Microsoft Intune e Google Workspace.

---

## 📂 Estrutura do Repositório

```bash
FSM/
├── agente/                 # Agente móvel (Kotlin Multiplatform / VpnService / NetworkExtension)
└── painel-web/
    ├── back/               # Backend em Python (FastAPI, Worker de Sincronização URLhaus)
    └── front/              # Frontend Web em React (TypeScript + Vite + TailwindCSS)
```

---

## 🚀 Como Executar Localmente

### 1. Backend (Python + FastAPI)
```bash
cd painel-web/back
python -m venv venv
.\venv\Scripts\activate      # Windows
pip install -r requirements.txt
cp .env.example .env        # Insira sua Auth-Key do URLhaus no .env
uvicorn main:app --reload --port 8000
```

### 2. Worker de Background (URLhaus Sync)
```bash
cd painel-web/back
.\venv\Scripts\activate
python worker.py
```

### 3. Frontend (React + Vite)
```bash
cd painel-web/front
npm install
npm run dev
```
Acesse o console no navegador: `http://localhost:8443` (Senha padrão de demonstração: `admin123`).

---

## 🎓 Autor
- **Desenvolvido para Projeto de TCC / Pesquisa Acadêmica B2B (2027)**
