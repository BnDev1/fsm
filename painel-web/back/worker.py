"""
FSM Worker - Robô de Sincronização com URLhaus
Roda em background a cada X minutos.
Baixa o CSV, processa e salva em cache local (futuramente Firebase).
"""

import os
import json
import time
import requests
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()
API_KEY = os.getenv("URLHAUS_API_KEY")

CACHE_FILE = os.path.join(os.path.dirname(__file__), "regras_cache.json")

def baixar_e_processar_csv():
    """Baixa o CSV do URLhaus V2 e retorna lista de regras."""
    url_csv = f"https://urlhaus-api.abuse.ch/v2/files/exports/{API_KEY}/recent.csv"
    
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Baixando CSV do URLhaus...")
    response = requests.get(url_csv)
    
    if response.status_code != 200:
        print(f"ERRO: HTTP {response.status_code}")
        return []
    
    linhas = response.text.split("\n")
    regras = []
    
    for linha in linhas:
        if not linha.strip() or linha.startswith("#"):
            continue
        
        colunas = linha.split('","')
        colunas = [c.replace('"', '').strip() for c in colunas]
        
        if len(colunas) >= 7:
            regras.append({
                "id": colunas[0],
                "url": colunas[2],
                "status": colunas[3],
                "ameaca": colunas[5],
                "tags": colunas[6]
            })
    
    return regras

def salvar_cache(regras):
    """Salva as regras processadas em arquivo JSON local."""
    payload = {
        "ultima_atualizacao": datetime.now().isoformat(),
        "total_regras": len(regras),
        "regras": regras
    }
    
    with open(CACHE_FILE, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)
    
    print(f"[{datetime.now().strftime('%H:%M:%S')}] {len(regras)} regras salvas no cache.")

def executar_sync():
    """Executa um ciclo de sincronização."""
    regras = baixar_e_processar_csv()
    if regras:
        salvar_cache(regras)
    return len(regras)

if __name__ == "__main__":
    INTERVALO_MINUTOS = 30
    
    print("=" * 50)
    print("  FSM Worker - Firewall Sentinel Mobile")
    print(f"  Sincronizando a cada {INTERVALO_MINUTOS} minutos")
    print("=" * 50)
    
    while True:
        try:
            total = executar_sync()
            print(f"  Próxima sync em {INTERVALO_MINUTOS} min...")
            time.sleep(INTERVALO_MINUTOS * 60)
        except KeyboardInterrupt:
            print("\nWorker encerrado.")
            break
        except Exception as e:
            print(f"ERRO: {e}. Tentando novamente em 60s...")
            time.sleep(60)
