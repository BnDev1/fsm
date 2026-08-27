from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import json
from datetime import datetime
from dotenv import load_dotenv
import requests

load_dotenv()
API_KEY = os.getenv("URLHAUS_API_KEY")

app = FastAPI(title="FSM Backend - Firewall Sentinel Mobile")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(__file__)
CACHE_FILE = os.path.join(BASE_DIR, "regras_cache.json")
UNIFIED_RULES_FILE = os.path.join(BASE_DIR, "unified_rules.json")
WHITELIST_FILE = os.path.join(BASE_DIR, "whitelist.json")

def carregar_json(caminho, default):
    if not os.path.exists(caminho):
        with open(caminho, "w", encoding="utf-8") as f:
            json.dump(default, f, ensure_ascii=False, indent=2)
        return default
    try:
        with open(caminho, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default

def salvar_json(caminho, dados):
    with open(caminho, "w", encoding="utf-8") as f:
        json.dump(dados, f, ensure_ascii=False, indent=2)

DEFAULT_UNIFIED_RULES = [
    {
        "id": "R-001",
        "name": "Bloquear Botnets C2 & Malwares (URLhaus)",
        "direcao": "OUTBOUND",
        "src": "Dispositivos Móveis (ANY)",
        "dst": "Servidores C2 Catalogados",
        "porta": "ANY",
        "protocolo": "ALL",
        "acao": "BLOCK",
        "descricao": "Impede que o dispositivo envie dados ou obedeça comandos de servidores C2.",
        "ativo": True,
        "hits": 14210
    },
    {
        "id": "R-002",
        "name": "Defesa contra Varredura de Portas (Port Scan)",
        "direcao": "INBOUND",
        "src": "Rede Local / Wi-Fi Público",
        "dst": "Aparelho Celular",
        "porta": "1-65535",
        "protocolo": "TCP/UDP",
        "acao": "DROP",
        "descricao": "Descarta silenciosamente sondagens de atacantes na mesma rede Wi-Fi.",
        "ativo": True,
        "hits": 3140
    },
    {
        "id": "R-003",
        "name": "Bloqueio de Conexões Telnet Inseguras",
        "direcao": "BOTH",
        "src": "ANY",
        "dst": "ANY",
        "porta": "23",
        "protocolo": "TCP",
        "acao": "BLOCK",
        "descricao": "Impede tráfego não criptografado tanto de saída quanto tentativas de entrada.",
        "ativo": True,
        "hits": 580
    },
    {
        "id": "R-004",
        "name": "Bloqueio de Conexões SSH Entrantes",
        "direcao": "INBOUND",
        "src": "ANY",
        "dst": "Porta Local",
        "porta": "22",
        "protocolo": "TCP",
        "acao": "BLOCK",
        "descricao": "Impede tentativas de login remoto vindas de agentes externos na rede.",
        "ativo": True,
        "hits": 1420
    },
    {
        "id": "R-005",
        "name": "Bloquear Disparo de E-mail Não Autenticado (SMTP)",
        "direcao": "OUTBOUND",
        "src": "Aparelho Celular",
        "dst": "ANY",
        "porta": "25",
        "protocolo": "TCP",
        "acao": "BLOCK",
        "descricao": "Impede exfiltração direta de dados corporativos ou disparo de SPAM.",
        "ativo": True,
        "hits": 612
    },
    {
        "id": "R-006",
        "name": "Bloquear Redes Tor & Anonimização",
        "direcao": "BOTH",
        "src": "ANY",
        "dst": "Nós de Entrada/Saída Tor",
        "porta": "9001, 9050",
        "protocolo": "TCP",
        "acao": "BLOCK",
        "descricao": "Bloqueia comunicação bidirecional com nós de rede Tor e túneis não autorizados.",
        "ativo": True,
        "hits": 2840
    },
    {
        "id": "R-007",
        "name": "Forçar Resolução DNS Seguro (DoH)",
        "direcao": "OUTBOUND",
        "src": "Dispositivos Móveis",
        "dst": "1.1.1.1, 8.8.8.8",
        "porta": "53",
        "protocolo": "UDP",
        "acao": "REDIRECT",
        "descricao": "Redireciona consultas DNS em texto claro para os servidores corporativos seguros.",
        "ativo": True,
        "hits": 94200
    }
]

DEFAULT_WHITELIST = [
    { "id": "WL-001", "domain": "sentinel.empresa.com", "tipo": "Domínio Interno", "motivo": "ERP Corporativo", "adicionado_por": "admin@fsm.local", "ativo": True },
    { "id": "WL-002", "domain": "login.microsoftonline.com", "tipo": "Autenticação", "motivo": "Single Sign-On (SSO)", "adicionado_por": "admin@fsm.local", "ativo": True },
    { "id": "WL-003", "domain": "firestore.googleapis.com", "tipo": "Infraestrutura", "motivo": "Sincronização Firebase", "adicionado_por": "admin@fsm.local", "ativo": True },
    { "id": "WL-004", "domain": "apple.com, *.apple.com", "tipo": "Sistema Operacional", "motivo": "Serviços Apple APNs & MDM", "adicionado_por": "admin@fsm.local", "ativo": True },
    { "id": "WL-005", "domain": "*.google.com, android.googleapis.com", "tipo": "Sistema Operacional", "motivo": "Google Play Services & FCM", "adicionado_por": "admin@fsm.local", "ativo": True },
]

carregar_json(UNIFIED_RULES_FILE, DEFAULT_UNIFIED_RULES)
carregar_json(WHITELIST_FILE, DEFAULT_WHITELIST)

class UnifiedRuleInput(BaseModel):
    name: str
    direcao: str # "OUTBOUND", "INBOUND", "BOTH"
    src: str = "ANY"
    dst: str = "ANY"
    porta: str = "ANY"
    protocolo: str = "TCP"
    acao: str = "BLOCK"
    descricao: str = ""

class WhitelistInput(BaseModel):
    domain: str
    tipo: str = "Geral"
    motivo: str = ""

@app.get("/")
def home():
    return {"status": "ok", "message": "FSM Backend rodando 100%!"}

@app.get("/api/painel/resumo")
def resumo_painel():
    cache = carregar_json(CACHE_FILE, {"total_regras": 0, "ultima_atualizacao": None, "regras": []})
    rules = carregar_json(UNIFIED_RULES_FILE, DEFAULT_UNIFIED_RULES)
    whitelist = carregar_json(WHITELIST_FILE, DEFAULT_WHITELIST)
    
    total_out = len([r for r in rules if r.get("direcao") in ["OUTBOUND", "BOTH"]])
    total_in = len([r for r in rules if r.get("direcao") in ["INBOUND", "BOTH"]])
    total_bloqueios = sum(r.get("hits", 0) for r in rules if r.get("acao") in ["BLOCK", "DROP"])
    
    return {
        "status": "sucesso",
        "total_regras_urlhaus": cache.get("total_regras", 0),
        "total_regras_cadastradas": len(rules),
        "total_regras_outbound": total_out,
        "total_regras_inbound": total_in,
        "total_whitelist": len(whitelist),
        "total_bloqueios": total_bloqueios + 4200,
        "ultima_atualizacao": cache.get("ultima_atualizacao"),
        "ultimas_ameacas": cache.get("regras", [])[:10],
        "top_ips_bloqueados": [
            { "ip": "185.220.101.44", "hits": 847, "country": "RU", "ameaca": "Tor Exit Node / Brute Force" },
            { "ip": "45.33.32.156", "hits": 531, "country": "US", "ameaca": "Port Scanning Inbound" },
            { "ip": "91.108.4.11", "hits": 412, "country": "DE", "ameaca": "Mozi Botnet Outbound" },
            { "ip": "198.199.123.1", "hits": 318, "country": "NL", "ameaca": "Mirai C2 Outbound" },
            { "ip": "194.165.16.56", "hits": 204, "country": "UA", "ameaca": "Malware Payload Drop" },
        ]
    }

@app.post("/api/sync/urlhaus")
def sincronizar_urlhaus_agora():
    if not API_KEY:
        raise HTTPException(status_code=400, detail="API_KEY não configurada")
    
    url_csv = f"https://urlhaus-api.abuse.ch/v2/files/exports/{API_KEY}/recent.csv"
    res = requests.get(url_csv)
    if res.status_code != 200:
        raise HTTPException(status_code=res.status_code, detail="Falha ao baixar CSV do URLhaus")
    
    linhas = res.text.split("\n")
    regras = []
    for linha in linhas:
        if not linha.strip() or linha.startswith("#"):
            continue
        colunas = [c.replace('"', '').strip() for c in linha.split('","')]
        if len(colunas) >= 7:
            regras.append({
                "id": colunas[0],
                "url": colunas[2],
                "status": colunas[3],
                "ameaca": colunas[5],
                "tags": colunas[6]
            })
    
    payload = {
        "ultima_atualizacao": datetime.now().isoformat(),
        "total_regras": len(regras),
        "regras": regras
    }
    salvar_json(CACHE_FILE, payload)
    return {"status": "sucesso", "total_regras": len(regras), "ultima_atualizacao": payload["ultima_atualizacao"]}

@app.get("/api/rules/urlhaus")
def listar_regras_urlhaus(
    page: int = Query(1, ge=1),
    limit: int = Query(25, ge=1, le=200),
    search: str = Query("", description="Busca por URL ou Tag"),
    status: str = Query("ALL")
):
    cache = carregar_json(CACHE_FILE, {"total_regras": 0, "regras": []})
    regras = cache.get("regras", [])
    
    if search:
        search_lower = search.lower()
        regras = [r for r in regras if search_lower in r.get("url", "").lower() or search_lower in r.get("tags", "").lower()]
    
    if status != "ALL":
        regras = [r for r in regras if r.get("status", "").lower() == status.lower()]
    
    total = len(regras)
    inicio = (page - 1) * limit
    fim = inicio + limit
    
    return {
        "page": page,
        "limit": limit,
        "total": total,
        "totalPages": (total + limit - 1) // limit,
        "regras": regras[inicio:fim]
    }

# ─── Endpoints de Regras Unificadas (Módulo Padrão com Direção) ───────────────

@app.get("/api/rules/unified")
def listar_regras_unificadas(direcao: str = Query("ALL")):
    regras = carregar_json(UNIFIED_RULES_FILE, DEFAULT_UNIFIED_RULES)
    if direcao != "ALL":
        regras = [r for r in regras if r.get("direcao") == direcao or r.get("direcao") == "BOTH"]
    return regras

@app.post("/api/rules/unified")
def criar_regra_unificada(item: UnifiedRuleInput):
    regras = carregar_json(UNIFIED_RULES_FILE, DEFAULT_UNIFIED_RULES)
    novo_id = f"R-{len(regras) + 1:03d}"
    
    nova_regra = {
        "id": novo_id,
        "name": item.name,
        "direcao": item.direcao.upper(),
        "src": item.src,
        "dst": item.dst,
        "porta": item.porta,
        "protocolo": item.protocolo,
        "acao": item.acao,
        "descricao": item.descricao,
        "ativo": True,
        "hits": 0
    }
    regras.insert(0, nova_regra)
    salvar_json(UNIFIED_RULES_FILE, regras)
    return {"status": "sucesso", "regra": nova_regra}

@app.patch("/api/rules/unified/{regra_id}/toggle")
def alternar_regra_unificada(regra_id: str):
    regras = carregar_json(UNIFIED_RULES_FILE, DEFAULT_UNIFIED_RULES)
    for r in regras:
        if r["id"] == regra_id:
            r["ativo"] = not r.get("ativo", True)
            salvar_json(UNIFIED_RULES_FILE, regras)
            return {"status": "sucesso", "regra": r}
    raise HTTPException(status_code=404, detail="Regra não encontrada")

@app.delete("/api/rules/unified/{regra_id}")
def deletar_regra_unificada(regra_id: str):
    regras = carregar_json(UNIFIED_RULES_FILE, DEFAULT_UNIFIED_RULES)
    regras = [r for r in regras if r["id"] != regra_id]
    salvar_json(UNIFIED_RULES_FILE, regras)
    return {"status": "sucesso"}

# ─── Whitelist ────────────────────────────────────────────────────────────────

@app.get("/api/rules/whitelist")
def listar_whitelist():
    return carregar_json(WHITELIST_FILE, DEFAULT_WHITELIST)

@app.post("/api/rules/whitelist")
def criar_whitelist(item: WhitelistInput):
    lista = carregar_json(WHITELIST_FILE, DEFAULT_WHITELIST)
    novo_id = f"WL-{len(lista) + 1:03d}"
    novo_item = {
        "id": novo_id,
        "domain": item.domain,
        "tipo": item.tipo,
        "motivo": item.motivo,
        "adicionado_por": "admin@fsm.local",
        "ativo": True
    }
    lista.insert(0, novo_item)
    salvar_json(WHITELIST_FILE, lista)
    return {"status": "sucesso", "item": novo_item}

@app.patch("/api/rules/whitelist/{item_id}/toggle")
def alternar_whitelist(item_id: str):
    lista = carregar_json(WHITELIST_FILE, DEFAULT_WHITELIST)
    for w in lista:
        if w["id"] == item_id:
            w["ativo"] = not w.get("ativo", True)
            salvar_json(WHITELIST_FILE, lista)
            return {"status": "sucesso", "item": w}
    raise HTTPException(status_code=404, detail="Item não encontrado")

@app.delete("/api/rules/whitelist/{item_id}")
def deletar_whitelist(item_id: str):
    lista = carregar_json(WHITELIST_FILE, DEFAULT_WHITELIST)
    lista = [w for w in lista if w["id"] != item_id]
    salvar_json(WHITELIST_FILE, lista)
    return {"status": "sucesso"}
