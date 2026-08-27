import { useState, useEffect } from "react";

// ─── Tipos e Páginas ──────────────────────────────────────────────────────────

type Page =
  | "dashboard"
  | "rules_custom"
  | "rules_global"
  | "rules_whitelist"
  | "logs"
  | "alerts"
  | "devices_agentes"
  | "devices_usuarios"
  | "devices_integracao"
  | "settings";

interface UrlhausRule {
  id: string;
  url: string;
  status: string;
  ameaca: string;
  tags: string;
}

interface UnifiedRule {
  id: string;
  name: string;
  direcao: "OUTBOUND" | "INBOUND" | "BOTH";
  src: string;
  dst: string;
  porta: string;
  protocolo: string;
  acao: "BLOCK" | "DROP" | "REDIRECT" | "ALLOW";
  descricao: string;
  ativo: boolean;
  hits: number;
}

interface WhitelistItem {
  id: string;
  domain: string;
  tipo: string;
  motivo: string;
  adicionado_por: string;
  ativo: boolean;
}

interface LogEntry {
  id: string;
  time: string;
  src: string;
  dst: string;
  port: string;
  protocol: string;
  action: "ALLOWED" | "BLOCKED" | "DROPPED";
  direcao: "OUTBOUND" | "INBOUND";
  rule: string;
}

interface Alert {
  id: string;
  time: string;
  level: "critical" | "warning" | "info";
  message: string;
  src: string;
  acknowledged: boolean;
}

const API_BASE = "http://127.0.0.1:8000";

// ─── Ícones SVG ───────────────────────────────────────────────────────────────

function IconShield({ size = 20, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
function IconGrid({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}
function IconList({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}
function IconBell({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}
function IconMonitor({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}
function IconSettings({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
function IconLogout({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
function IconChevronRight({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>;
}
function IconChevronDown({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>;
}
function IconSmartphone({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  );
}
function IconDownload({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}
function IconUsers({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function IconCode({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
    </svg>
  );
}
function IconGlobe({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
function IconCheckCircle({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
function IconRefresh({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );
}
function IconPlus({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function IconSliders({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  );
}
function IconAndroid({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M6.18 15.64a2.18 2.18 0 0 1-2.18 2.18C2.98 17.82 2 16.84 2 15.64V10.5c0-1.2.98-2.18 2-2.18s2 .98 2 2.18v5.14zm11.64 0c0 1.2.98 2.18 2.18 2.18 1.2 0 2.18-.98 2.18-2.18V10.5c0-1.2-.98-2.18-2.18-2.18-1.2 0-2.18.98-2.18 2.18v5.14zM17.45 2.43l1.27-1.27a.5.5 0 0 0-.71-.71L16.64 1.8a6.93 6.93 0 0 0-9.28 0L5.99.45a.5.5 0 0 0-.71.71l1.27 1.27A6.93 6.93 0 0 0 4.5 7.5h15a6.93 6.93 0 0 0-2.05-5.07zM9 5.5a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1zm6 0a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1zM4.5 9v9.5C4.5 19.88 5.62 21 7 21h10c1.38 0 2.5-1.12 2.5-2.5V9h-15z" />
    </svg>
  );
}
function IconApple({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}
function IconCopy({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>;
}

// ─── Login Screen ─────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [user, setUser] = useState("admin@fsm.local");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pass) {
      setError("Senha obrigatória.");
      return;
    }
    setLoading(true);
    setError("");
    setTimeout(() => {
      if (pass === "admin123") {
        onLogin();
      } else {
        setLoading(false);
        setError("Credenciais inválidas. Acesso negado.");
      }
    }, 500);
  }

  return (
    <div className="flex min-h-screen w-full">
      <div className="w-80 shrink-0 flex flex-col justify-between p-10 text-white" style={{ background: "#0f2557" }}>
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "#1d4ed8" }}>
              <IconShield size={20} />
            </div>
            <div>
              <div className="font-bold text-base leading-none">FSM Enterprise</div>
              <div className="text-xs uppercase font-medium tracking-widest mt-1" style={{ color: "#60a5fa", fontSize: "9px" }}>
                Firewall Sentinel Mobile
              </div>
            </div>
          </div>

          <p className="text-sm leading-relaxed mb-6" style={{ color: "#94a3b8" }}>
            Console B2B para gestão e criação de regras de firewall de Entrada (Inbound), Saída (Outbound) e Bidirecional para dispositivos móveis corporativos.
          </p>

          <div className="space-y-2.5 text-xs" style={{ color: "#cbd5e1" }}>
            {[
              "Módulo Padrão de Cadastro de Regras",
              "Classificação de Direção (Entrada, Saída ou Ambos)",
              "Feed de Inteligência URLhaus Global",
              "Provisionamento MDM (Intune / Google Workspace)",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <span style={{ color: "#3b82f6", fontWeight: "bold" }}>—</span>
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="text-xs" style={{ color: "#475569" }}>
          FSM v3.4.1 · Projeto TCC 2027
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8" style={{ background: "#f4f6f9" }}>
        <div className="w-full max-w-sm">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Entrar no Console</h1>
            <p className="text-sm text-gray-500 mt-1">Acesse a gestão do firewall corporativo</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">E-mail Administrativo</label>
              <input
                type="text"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-blue-600 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Senha de Acesso</label>
              <input
                type="password"
                value={pass}
                onChange={(e) => {
                  setPass(e.target.value);
                  setError("");
                }}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-blue-600 bg-white font-mono"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg text-xs bg-red-50 text-red-600 border border-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white transition-all"
              style={{ background: loading ? "#93c5fd" : "#0f2557" }}
            >
              {loading ? "Autenticando..." : "Entrar no Painel"}
            </button>
          </form>

          <p className="mt-5 text-xs text-gray-400">
            Demo de Demonstração — senha: <span className="font-mono font-bold text-blue-700">admin123</span>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const isRulesPage = (p: Page) => p.startsWith("rules_");
const isDevicesPage = (p: Page) => p.startsWith("devices_");

function Sidebar({
  page,
  setPage,
  onLogout,
  alertCount,
}: {
  page: Page;
  setPage: (p: Page) => void;
  onLogout: () => void;
  alertCount: number;
}) {
  const [rulesOpen, setRulesOpen] = useState(isRulesPage(page) || true);
  const [devicesOpen, setDevicesOpen] = useState(isDevicesPage(page));

  const navItem = (id: Page, label: string, icon: React.ReactNode, badge?: React.ReactNode) => {
    const active = page === id;
    return (
      <button
        key={id}
        onClick={() => setPage(id)}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
        style={{
          color: active ? "#ffffff" : "#94a3b8",
          background: active ? "#1d4ed8" : "transparent",
        }}
        onMouseEnter={(e) => {
          if (!active) e.currentTarget.style.background = "#1e3a8a";
        }}
        onMouseLeave={(e) => {
          if (!active) e.currentTarget.style.background = "transparent";
        }}
      >
        <span style={{ opacity: active ? 1 : 0.7 }}>{icon}</span>
        <span className="flex-1 text-left">{label}</span>
        {badge}
      </button>
    );
  };

  return (
    <aside className="flex flex-col w-60 shrink-0 h-screen sticky top-0 border-r" style={{ background: "#0f2557", borderColor: "#1e3a8a" }}>
      <div className="px-5 py-4 border-b" style={{ borderColor: "#1e3a8a" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center rounded-lg" style={{ background: "#1d4ed8" }}>
            <IconShield size={18} />
          </div>
          <div>
            <div className="text-white font-bold text-sm leading-none">FSM</div>
            <div className="text-xs font-semibold uppercase tracking-wider mt-1" style={{ color: "#60a5fa", fontSize: "9px" }}>
              Firewall Sentinel
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 py-2.5 border-b" style={{ borderColor: "#1e3a8a" }}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#10b981" }} />
          <span className="text-xs font-medium" style={{ color: "#6ee7b7" }}>
            Firewall & Worker Ativos
          </span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItem("dashboard", "Dashboard", <IconGrid />)}

        {/* ─── Accordion de Regras com Módulo Padrão ─── */}
        <div>
          <button
            onClick={() => setRulesOpen(!rulesOpen)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={{
              color: isRulesPage(page) ? "#ffffff" : "#94a3b8",
              background: isRulesPage(page) && !rulesOpen ? "#1e3a8a" : "transparent",
            }}
            onMouseEnter={(e) => {
              if (!isRulesPage(page)) e.currentTarget.style.background = "#1e3a8a";
            }}
            onMouseLeave={(e) => {
              if (!isRulesPage(page) || rulesOpen) e.currentTarget.style.background = "transparent";
            }}
          >
            <span style={{ opacity: isRulesPage(page) ? 1 : 0.7 }}><IconList /></span>
            <span className="flex-1 text-left">Regras de Firewall</span>
            <span className="transition-transform duration-200" style={{ transform: rulesOpen ? "rotate(0deg)" : "rotate(-90deg)", color: "#64748b" }}>
              <IconChevronDown size={13} />
            </span>
          </button>

          {rulesOpen && (
            <div className="mt-1 ml-3 pl-3 space-y-0.5" style={{ borderLeft: "1px solid #1e3a8a" }}>
              {[
                { id: "rules_custom" as Page, label: "Cadastro de Regras", icon: <IconSliders size={14} /> },
                { id: "rules_global" as Page, label: "Feed URLhaus (Global)", icon: <IconGlobe size={14} /> },
                { id: "rules_whitelist" as Page, label: "Exceções (Whitelist)", icon: <IconCheckCircle size={14} /> },
              ].map(({ id, label, icon }) => {
                const active = page === id;
                return (
                  <button
                    key={id}
                    onClick={() => setPage(id)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all text-left"
                    style={{
                      color: active ? "#ffffff" : "#94a3b8",
                      background: active ? "#1d4ed8" : "transparent",
                    }}
                    onMouseEnter={(e) => {
                      if (!active) e.currentTarget.style.background = "#1e3a8a";
                    }}
                    onMouseLeave={(e) => {
                      if (!active) e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <span style={{ opacity: active ? 1 : 0.6 }}>{icon}</span>
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {navItem("logs", "Logs ao Vivo", <IconMonitor />)}
        {navItem(
          "alerts",
          "Alertas",
          <IconBell />,
          alertCount > 0 ? (
            <span className="text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center" style={{ background: "#ef4444", color: "#ffffff" }}>
              {alertCount}
            </span>
          ) : undefined
        )}

        <div>
          <button
            onClick={() => setDevicesOpen(!devicesOpen)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={{
              color: isDevicesPage(page) ? "#ffffff" : "#94a3b8",
              background: isDevicesPage(page) && !devicesOpen ? "#1e3a8a" : "transparent",
            }}
            onMouseEnter={(e) => {
              if (!isDevicesPage(page)) e.currentTarget.style.background = "#1e3a8a";
            }}
            onMouseLeave={(e) => {
              if (!isDevicesPage(page) || devicesOpen) e.currentTarget.style.background = "transparent";
            }}
          >
            <span style={{ opacity: isDevicesPage(page) ? 1 : 0.7 }}><IconSmartphone /></span>
            <span className="flex-1 text-left">Dispositivos</span>
            <span className="transition-transform duration-200" style={{ transform: devicesOpen ? "rotate(0deg)" : "rotate(-90deg)", color: "#64748b" }}>
              <IconChevronDown size={13} />
            </span>
          </button>

          {devicesOpen && (
            <div className="mt-1 ml-3 pl-3 space-y-0.5" style={{ borderLeft: "1px solid #1e3a8a" }}>
              {[
                { id: "devices_agentes" as Page, label: "Agentes Móveis", icon: <IconSmartphone size={14} /> },
                { id: "devices_usuarios" as Page, label: "Usuários & Aparelhos", icon: <IconUsers size={14} /> },
                { id: "devices_integracao" as Page, label: "Integração & MDM", icon: <IconCode size={14} /> },
              ].map(({ id, label, icon }) => {
                const active = page === id;
                return (
                  <button
                    key={id}
                    onClick={() => setPage(id)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all text-left"
                    style={{
                      color: active ? "#ffffff" : "#94a3b8",
                      background: active ? "#1d4ed8" : "transparent",
                    }}
                    onMouseEnter={(e) => {
                      if (!active) e.currentTarget.style.background = "#1e3a8a";
                    }}
                    onMouseLeave={(e) => {
                      if (!active) e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <span style={{ opacity: active ? 1 : 0.6 }}>{icon}</span>
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {navItem("settings", "Configurações", <IconSettings />)}
      </nav>

      <div className="px-3 py-3 border-t" style={{ borderColor: "#1e3a8a" }}>
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg mb-1" style={{ background: "#1e3a8a" }}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: "#1d4ed8" }}>
            A
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-white truncate">Administrador</div>
            <div className="truncate text-blue-300" style={{ fontSize: "10px" }}>admin@fsm.local</div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-1.5 rounded-lg text-xs transition-all text-gray-400 hover:text-white hover:bg-blue-900"
        >
          <IconLogout size={14} />
          Sair do Console
        </button>
      </div>
    </aside>
  );
}

// ─── Header & Badges ──────────────────────────────────────────────────────────

function PageHeader({
  title,
  sub,
  actions,
}: {
  title: string;
  sub?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
      {actions && <div>{actions}</div>}
    </div>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color?: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
      <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">{label}</div>
      <div className="text-3xl font-bold font-mono mb-1" style={{ color: color ?? "#0f172a" }}>
        {value}
      </div>
      <div className="text-xs text-gray-400">{sub}</div>
    </div>
  );
}

function ActionBadge({ action }: { action: string }) {
  const isBlock = action === "BLOCK" || action === "BLOCKED" || action === "DROP" || action === "DROPPED";
  const isRedirect = action === "REDIRECT";
  return (
    <span
      className={`text-xs font-bold px-2 py-0.5 rounded font-mono ${
        isBlock
          ? "bg-red-50 text-red-700 border border-red-200"
          : isRedirect
          ? "bg-amber-50 text-amber-700 border border-amber-200"
          : "bg-emerald-50 text-emerald-700 border border-emerald-200"
      }`}
    >
      {action}
    </span>
  );
}

function DirectionBadge({ direcao }: { direcao: "OUTBOUND" | "INBOUND" | "BOTH" }) {
  if (direcao === "OUTBOUND") {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-bold font-mono bg-red-50 text-red-700 border border-red-200">
        📤 SAÍDA (OUTBOUND)
      </span>
    );
  }
  if (direcao === "INBOUND") {
    return (
      <span className="px-2 py-0.5 rounded text-xs font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200">
        📥 ENTRADA (INBOUND)
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded text-xs font-bold font-mono bg-purple-50 text-purple-700 border border-purple-200">
      🔄 AMBOS (BIDIRECIONAL)
    </span>
  );
}

function AlertBadge({ level }: { level: "critical" | "warning" | "info" }) {
  const map = {
    critical: { bg: "#fef2f2", color: "#dc2626", border: "#fecaca" },
    warning: { bg: "#fffbeb", color: "#d97706", border: "#fde68a" },
    info: { bg: "#eff6ff", color: "#2563eb", border: "#bfdbfe" },
  };
  const s = map[level];
  return (
    <span
      className="text-xs font-bold px-2 py-0.5 rounded uppercase font-mono"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}
    >
      {level}
    </span>
  );
}

// ─── 1. Dashboard ─────────────────────────────────────────────────────────────

function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/painel/resumo`)
      .then((res) => res.json())
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        title="Dashboard de Tráfego"
        sub={`Status operacional — Última sync URLhaus: ${
          data?.ultima_atualizacao ? new Date(data.ultima_atualizacao).toLocaleString("pt-BR") : "Aguardando..."
        }`}
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Ameaças URLhaus"
          value={loading ? "..." : (data?.total_regras_urlhaus || 0).toLocaleString()}
          sub="Malwares e C2s bloqueados no agente"
          color="#1d4ed8"
        />
        <StatCard
          label="Regras Cadastradas"
          value={loading ? "..." : `${data?.total_regras_cadastradas || 7} ativas`}
          sub="Regras de Entrada, Saída e Ambos"
          color="#0f172a"
        />
        <StatCard
          label="Total de Bloqueios"
          value={loading ? "..." : `${(data?.total_bloqueios || 18450).toLocaleString()} hits`}
          sub="Eventos de segurança interceptados"
          color="#dc2626"
        />
        <StatCard
          label="Exceções (Whitelist)"
          value={loading ? "..." : `${data?.total_whitelist || 5} domínios`}
          sub="Serviços essenciais liberados"
          color="#16a34a"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
          <div className="text-sm font-bold text-gray-900 mb-4">Top Ameaças & Sondagens Bloqueadas</div>
          <div className="space-y-3">
            {(data?.top_ips_bloqueados || []).map((r: any) => (
              <div key={r.ip} className="flex items-center gap-3">
                <span className="text-xs font-bold rounded px-1.5 py-0.5 font-mono bg-gray-100 text-gray-700">
                  {r.country}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-mono font-medium text-gray-800 truncate">{r.ip}</div>
                  <div className="text-xs text-gray-400 truncate">{r.ameaca}</div>
                </div>
                <span className="text-xs font-bold font-mono text-red-600">{r.hits.toLocaleString()} hits</span>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-bold text-gray-900">Amostra do Feed Global (URLhaus)</div>
              <div className="text-xs text-gray-500">Últimas ameaças bloqueadas pelo robô em background</div>
            </div>
            <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full font-medium">
              Feed Ativo
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider text-left">
                  <th className="px-3 py-2">ID</th>
                  <th className="px-3 py-2">URL Alvo</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Tipo Ameaça</th>
                  <th className="px-3 py-2">Tags</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(data?.ultimas_ameacas || []).map((a: any) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 font-mono text-gray-500">{a.id}</td>
                    <td className="px-3 py-2 font-mono text-gray-800 max-w-xs truncate">{a.url}</td>
                    <td className="px-3 py-2">
                      <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700">
                        {a.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-gray-600">{a.ameaca}</td>
                    <td className="px-3 py-2 text-gray-500">{a.tags || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 2. NOVO: Módulo Padrão de Cadastro de Regras (Com Direção) ───────────────

function RulesCustomPage() {
  const [filterDirecao, setFilterDirecao] = useState<"ALL" | "OUTBOUND" | "INBOUND" | "BOTH">("ALL");
  const [rules, setRules] = useState<UnifiedRule[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  // Campos do formulário padrão de regra
  const [name, setName] = useState("");
  const [direcao, setDirecao] = useState<"OUTBOUND" | "INBOUND" | "BOTH">("OUTBOUND");
  const [src, setSrc] = useState("Dispositivos Móveis (ANY)");
  const [dst, setDst] = useState("ANY");
  const [porta, setPorta] = useState("ANY");
  const [protocolo, setProtocolo] = useState("TCP");
  const [acao, setAcao] = useState<"BLOCK" | "DROP" | "REDIRECT" | "ALLOW">("BLOCK");
  const [descricao, setDescricao] = useState("");

  const loadRules = () => {
    fetch(`${API_BASE}/api/rules/unified?direcao=${filterDirecao}`)
      .then((res) => res.json())
      .then((data) => setRules(data));
  };

  useEffect(() => {
    loadRules();
  }, [filterDirecao]);

  const handleToggle = (id: string) => {
    fetch(`${API_BASE}/api/rules/unified/${id}/toggle`, { method: "PATCH" })
      .then(() => loadRules());
  };

  const handleDelete = (id: string) => {
    if (confirm("Deseja remover esta regra de firewall?")) {
      fetch(`${API_BASE}/api/rules/unified/${id}`, { method: "DELETE" })
        .then(() => loadRules());
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    fetch(`${API_BASE}/api/rules/unified`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        direcao,
        src,
        dst,
        porta,
        protocolo,
        acao,
        descricao,
      }),
    })
      .then((res) => res.json())
      .then(() => {
        setModalOpen(false);
        setName("");
        setDst("ANY");
        setPorta("ANY");
        setDescricao("");
        loadRules();
      });
  };

  return (
    <div>
      <PageHeader
        title="Cadastro & Gerenciamento de Regras"
        sub="Módulo unificado para criação de regras definindo a direção do tráfego (Entrada, Saída ou Ambos)"
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all shadow-xs"
            style={{ background: "#0f2557" }}
          >
            <IconPlus size={14} />
            Nova Regra de Firewall
          </button>
        }
      />

      {/* Filtros rápidos por direção */}
      <div className="flex gap-2 mb-4">
        {[
          { id: "ALL" as const, label: "TODAS AS REGRAS" },
          { id: "OUTBOUND" as const, label: "📤 SAÍDA (OUTBOUND)" },
          { id: "INBOUND" as const, label: "📥 ENTRADA (INBOUND)" },
          { id: "BOTH" as const, label: "🔄 AMBOS (BIDIRECIONAL)" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilterDirecao(f.id)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              filterDirecao === f.id
                ? "bg-blue-900 text-white shadow-xs"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Tabela de Regras Unificada */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider text-left border-b border-gray-200">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Direção</th>
              <th className="px-4 py-3">Nome da Regra</th>
              <th className="px-4 py-3">Origem (Src)</th>
              <th className="px-4 py-3">Destino (Dst)</th>
              <th className="px-4 py-3">Porta / Proto</th>
              <th className="px-4 py-3">Ação</th>
              <th className="px-4 py-3">Hits</th>
              <th className="px-4 py-3">Ativo</th>
              <th className="px-4 py-3">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rules.map((r) => (
              <tr key={r.id} className={r.ativo ? "hover:bg-gray-50" : "opacity-50 hover:bg-gray-50"}>
                <td className="px-4 py-3 font-mono font-bold text-gray-700">{r.id}</td>
                <td className="px-4 py-3"><DirectionBadge direcao={r.direcao} /></td>
                <td className="px-4 py-3">
                  <div className="font-bold text-gray-900">{r.name}</div>
                  <div className="text-xs text-gray-400 truncate max-w-xs">{r.descricao}</div>
                </td>
                <td className="px-4 py-3 font-mono text-gray-700">{r.src}</td>
                <td className="px-4 py-3 font-mono text-gray-700">{r.dst}</td>
                <td className="px-4 py-3 font-mono text-gray-600">{r.porta}/{r.protocolo}</td>
                <td className="px-4 py-3"><ActionBadge action={r.acao} /></td>
                <td className="px-4 py-3 font-mono font-semibold text-red-600">{r.hits.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleToggle(r.id)}
                    className="w-10 h-5 rounded-full transition-all relative"
                    style={{ background: r.ativo ? "#1d4ed8" : "#cbd5e1" }}
                  >
                    <span
                      className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all"
                      style={{ left: r.ativo ? "22px" : "2px" }}
                    />
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="text-red-600 hover:text-red-800 font-semibold text-xs"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Padrão de Cadastro de Regra */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 border border-gray-200">
            <h3 className="text-base font-bold text-gray-900 mb-1">Módulo de Cadastro de Regra</h3>
            <p className="text-xs text-gray-500 mb-4">
              Defina os parâmetros técnicos e selecione a direção em que o tráfego será inspecionado.
            </p>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Nome da Regra</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Bloquear Saída SMTP, Descartar Port Scan"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600 font-medium"
                  required
                />
              </div>

              {/* ─── SELETOR DE DIREÇÃO ─── */}
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <label className="block font-bold text-gray-800 mb-2">Direção do Tráfego:</label>
                <div className="grid grid-cols-3 gap-2">
                  <label
                    className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-center cursor-pointer transition-all ${
                      direcao === "OUTBOUND"
                        ? "bg-red-50 border-red-500 text-red-800 font-bold"
                        : "bg-white border-gray-200 text-gray-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="direcao"
                      value="OUTBOUND"
                      checked={direcao === "OUTBOUND"}
                      onChange={() => setDirecao("OUTBOUND")}
                      className="sr-only"
                    />
                    <span className="text-sm mb-0.5">📤</span>
                    <span>Saída (Outbound)</span>
                    <span className="text-gray-400" style={{ fontSize: "9px" }}>De dentro pra fora</span>
                  </label>

                  <label
                    className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-center cursor-pointer transition-all ${
                      direcao === "INBOUND"
                        ? "bg-blue-50 border-blue-600 text-blue-800 font-bold"
                        : "bg-white border-gray-200 text-gray-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="direcao"
                      value="INBOUND"
                      checked={direcao === "INBOUND"}
                      onChange={() => setDirecao("INBOUND")}
                      className="sr-only"
                    />
                    <span className="text-sm mb-0.5">📥</span>
                    <span>Entrada (Inbound)</span>
                    <span className="text-gray-400" style={{ fontSize: "9px" }}>De fora pra dentro</span>
                  </label>

                  <label
                    className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-center cursor-pointer transition-all ${
                      direcao === "BOTH"
                        ? "bg-purple-50 border-purple-600 text-purple-800 font-bold"
                        : "bg-white border-gray-200 text-gray-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="direcao"
                      value="BOTH"
                      checked={direcao === "BOTH"}
                      onChange={() => setDirecao("BOTH")}
                      className="sr-only"
                    />
                    <span className="text-sm mb-0.5">🔄</span>
                    <span>Ambos (Bidirecional)</span>
                    <span className="text-gray-400" style={{ fontSize: "9px" }}>Entrada & Saída</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Origem (Source)</label>
                  <input
                    type="text"
                    value={src}
                    onChange={(e) => setSrc(e.target.value)}
                    placeholder="ANY, 10.0.0.0/8, Celular"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Destino (Destination)</label>
                  <input
                    type="text"
                    value={dst}
                    onChange={(e) => setDst(e.target.value)}
                    placeholder="ANY, 1.1.1.1, *.site.com"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Porta / Range</label>
                  <input
                    type="text"
                    value={porta}
                    onChange={(e) => setPorta(e.target.value)}
                    placeholder="ANY, 25, 1-65535"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Protocolo</label>
                  <select
                    value={protocolo}
                    onChange={(e) => setProtocolo(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option>TCP</option>
                    <option>UDP</option>
                    <option>TCP/UDP</option>
                    <option>ICMP</option>
                    <option>ALL</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Ação</label>
                  <select
                    value={acao}
                    onChange={(e) => setAcao(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600 font-bold"
                  >
                    <option value="BLOCK">BLOCK (Bloquear)</option>
                    <option value="DROP">DROP (Descartar)</option>
                    <option value="REDIRECT">REDIRECT</option>
                    <option value="ALLOW">ALLOW (Permitir)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Descrição / Justificativa</label>
                <textarea
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Finalidade da regra de segurança..."
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600 h-14"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg font-bold"
                >
                  Salvar Regra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── 3. Feed URLhaus ──────────────────────────────────────────────────────────

function RulesGlobalPage() {
  const [rules, setRules] = useState<UrlhausRule[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchRules = () => {
    setLoading(true);
    fetch(`${API_BASE}/api/rules/urlhaus?page=${page}&limit=25&search=${encodeURIComponent(search)}`)
      .then((res) => res.json())
      .then((res) => {
        setRules(res.regras || []);
        setTotal(res.total || 0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchRules();
  }, [page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchRules();
  };

  const handleSyncNow = () => {
    setSyncing(true);
    fetch(`${API_BASE}/api/sync/urlhaus`, { method: "POST" })
      .then((res) => res.json())
      .then(() => {
        setSyncing(false);
        fetchRules();
      })
      .catch(() => setSyncing(false));
  };

  return (
    <div>
      <PageHeader
        title="Feed Global de Ameaças URLhaus"
        sub={`${total.toLocaleString()} URLs e Botnets bloqueadas em tempo real nos agentes`}
        actions={
          <button
            onClick={handleSyncNow}
            disabled={syncing}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all shadow-xs"
            style={{ background: syncing ? "#93c5fd" : "#1d4ed8" }}
          >
            <IconRefresh size={14} className={syncing ? "animate-spin" : ""} />
            {syncing ? "Sincronizando..." : "Sincronizar Feed Agora"}
          </button>
        }
      />

      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filtrar por URL, IP ou Tag (ex: mirai, mozi, bin.sh)..."
          className="flex-1 px-4 py-2 text-xs rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-blue-600 font-mono"
        />
        <button
          type="submit"
          className="px-5 py-2 text-xs font-semibold text-white rounded-lg transition-all"
          style={{ background: "#0f2557" }}
        >
          Buscar
        </button>
      </form>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider text-left border-b border-gray-200">
                <th className="px-4 py-3">ID URLhaus</th>
                <th className="px-4 py-3">URL / Domínio Bloqueado</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Classificação</th>
                <th className="px-4 py-3">Tags & Malware</th>
                <th className="px-4 py-3">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    Carregando base de inteligência de ameaças...
                  </td>
                </tr>
              ) : rules.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    Nenhuma regra encontrada.
                  </td>
                </tr>
              ) : (
                rules.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-semibold text-blue-600">{r.id}</td>
                    <td className="px-4 py-3 font-mono text-gray-800 max-w-md truncate">{r.url}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{r.ameaca}</td>
                    <td className="px-4 py-3 font-mono text-gray-500">{r.tags || "None"}</td>
                    <td className="px-4 py-3">
                      <ActionBadge action="BLOCKED" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          <div>Página {page} de {Math.max(1, Math.ceil(total / 25))}</div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 bg-white border border-gray-300 rounded disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= Math.ceil(total / 25)}
              className="px-3 py-1 bg-white border border-gray-300 rounded disabled:opacity-40"
            >
              Próxima
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 4. Exceções (Whitelist) ──────────────────────────────────────────────────

function RulesWhitelistPage() {
  const [list, setList] = useState<WhitelistItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [domain, setDomain] = useState("");
  const [tipo, setTipo] = useState("Serviço em Nuvem");
  const [motivo, setMotivo] = useState("");

  const loadWhitelist = () => {
    fetch(`${API_BASE}/api/rules/whitelist`)
      .then((res) => res.json())
      .then((data) => setList(data));
  };

  useEffect(() => {
    loadWhitelist();
  }, []);

  const handleToggle = (id: string) => {
    fetch(`${API_BASE}/api/rules/whitelist/${id}/toggle`, { method: "PATCH" })
      .then(() => loadWhitelist());
  };

  const handleDelete = (id: string) => {
    if (confirm("Remover este domínio da Whitelist?")) {
      fetch(`${API_BASE}/api/rules/whitelist/${id}`, { method: "DELETE" })
        .then(() => loadWhitelist());
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;

    fetch(`${API_BASE}/api/rules/whitelist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain, tipo, motivo }),
    })
      .then((res) => res.json())
      .then(() => {
        setModalOpen(false);
        setDomain("");
        setMotivo("");
        loadWhitelist();
      });
  };

  return (
    <div>
      <PageHeader
        title="Exceções e Whitelist"
        sub="Domínios e IPs sempre liberados que ignoram bloqueios de ameaças"
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all shadow-xs"
            style={{ background: "#16a34a" }}
          >
            <IconPlus size={14} />
            Adicionar Exceção
          </button>
        }
      />

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider text-left border-b border-gray-200">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Domínio / Host Liberado</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Motivo / Justificativa</th>
              <th className="px-4 py-3">Adicionado Por</th>
              <th className="px-4 py-3">Ativo</th>
              <th className="px-4 py-3">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {list.map((w) => (
              <tr key={w.id} className={w.ativo ? "hover:bg-gray-50" : "opacity-50 hover:bg-gray-50"}>
                <td className="px-4 py-3 font-mono font-bold text-emerald-700">{w.id}</td>
                <td className="px-4 py-3 font-mono font-semibold text-gray-900">{w.domain}</td>
                <td className="px-4 py-3 text-gray-600">{w.tipo}</td>
                <td className="px-4 py-3 text-gray-700">{w.motivo || "—"}</td>
                <td className="px-4 py-3 font-mono text-gray-500">{w.adicionado_por}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleToggle(w.id)}
                    className="w-10 h-5 rounded-full transition-all relative"
                    style={{ background: w.ativo ? "#16a34a" : "#cbd5e1" }}
                  >
                    <span
                      className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all"
                      style={{ left: w.ativo ? "22px" : "2px" }}
                    />
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(w.id)}
                    className="text-red-600 hover:text-red-800 font-semibold text-xs"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 border border-gray-200">
            <h3 className="text-base font-bold text-gray-900 mb-4">Adicionar Exceção à Whitelist</h3>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Domínio / Host</label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="Ex: *.empresa.com ou api.parceiro.com.br"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-emerald-600 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Tipo de Serviço</label>
                <input
                  type="text"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                  placeholder="Ex: ERP Interno, Autenticação SSO"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Motivo / Justificativa</label>
                <input
                  type="text"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ex: Tráfego essencial para emissão de NF"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold"
                >
                  Salvar Exceção
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── 5. Logs ao Vivo ──────────────────────────────────────────────────────────

const LOGS: LogEntry[] = [
  { id: "L-9821", time: "14:32:07", src: "185.220.101.44", dst: "Dispositivo U-001", port: "22", protocol: "TCP", action: "DROPPED", direcao: "INBOUND", rule: "R-004 (SSH Block)" },
  { id: "L-9820", time: "14:31:59", src: "Dispositivo U-001", dst: "142.250.80.46", port: "443", protocol: "TCP", action: "ALLOWED", direcao: "OUTBOUND", rule: "OUT-HTTPS Allow" },
  { id: "L-9819", time: "14:31:55", src: "Dispositivo U-002", dst: "1.1.1.1", port: "53", protocol: "UDP", action: "ALLOWED", direcao: "OUTBOUND", rule: "R-007 (DoH Force)" },
  { id: "L-9818", time: "14:31:44", src: "Dispositivo U-003", dst: "91.108.4.11", port: "9001", protocol: "TCP", action: "BLOCKED", direcao: "OUTBOUND", rule: "R-006 (Tor Node Block)" },
  { id: "L-9817", time: "14:31:38", src: "Dispositivo U-001", dst: "sentinel.empresa.com", port: "443", protocol: "TCP", action: "ALLOWED", direcao: "OUTBOUND", rule: "WL-001 (ERP Whitelist)" },
  { id: "L-9816", time: "14:31:21", src: "45.33.32.156", dst: "Dispositivo U-003", port: "1-1024", protocol: "TCP", action: "DROPPED", direcao: "INBOUND", rule: "R-002 (Port Scan Defense)" },
  { id: "L-9815", time: "14:31:09", src: "Dispositivo U-004", dst: "114.231.138.67", port: "44129", protocol: "TCP", action: "BLOCKED", direcao: "OUTBOUND", rule: "R-001 (URLhaus Mirai C2)" },
];

function LogsPage() {
  const [filter, setFilter] = useState<"ALL" | "OUTBOUND" | "INBOUND">("ALL");
  const visible = filter === "ALL" ? LOGS : LOGS.filter((l) => l.direcao === filter);

  return (
    <div>
      <PageHeader title="Logs ao Vivo de Conexões" sub="Telemetria bidirecional inspecionada pelos agentes móveis" />
      <div className="flex gap-2 mb-4">
        {(["ALL", "OUTBOUND", "INBOUND"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all"
            style={{
              background: filter === f ? "#0f2557" : "#f1f5f9",
              color: filter === f ? "#ffffff" : "#475569",
            }}
          >
            {f === "ALL" ? "TODOS OS EVENTOS" : f === "OUTBOUND" ? "SAÍDA (OUTBOUND)" : "ENTRADA (INBOUND)"}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider text-left border-b border-gray-200">
              <th className="px-4 py-3">ID Evento</th>
              <th className="px-4 py-3">Hora</th>
              <th className="px-4 py-3">Direção</th>
              <th className="px-4 py-3">Origem</th>
              <th className="px-4 py-3">Destino</th>
              <th className="px-4 py-3">Porta / Proto</th>
              <th className="px-4 py-3">Ação</th>
              <th className="px-4 py-3">Regra Disparada</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {visible.map((l) => (
              <tr key={l.id} className="hover:bg-gray-50">
                <td className="px-4 py-2.5 font-mono text-gray-400">{l.id}</td>
                <td className="px-4 py-2.5 font-mono text-gray-600">{l.time}</td>
                <td className="px-4 py-2.5 font-semibold">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-mono ${
                      l.direcao === "OUTBOUND" ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {l.direcao}
                  </span>
                </td>
                <td className="px-4 py-2.5 font-mono text-gray-800">{l.src}</td>
                <td className="px-4 py-2.5 font-mono text-gray-800">{l.dst}</td>
                <td className="px-4 py-2.5 font-mono text-gray-600">{l.port}/{l.protocol}</td>
                <td className="px-4 py-2.5"><ActionBadge action={l.action} /></td>
                <td className="px-4 py-2.5 font-mono font-semibold text-blue-700">{l.rule}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── 6. Alertas ───────────────────────────────────────────────────────────────

const ALERTS: Alert[] = [
  { id: "A-001", time: "14:32:07", level: "critical", message: "Tentativa de escaneamento de portas (Inbound Port Scan) bloqueada", src: "IP Externo 45.33.32.156", acknowledged: false },
  { id: "A-002", time: "14:28:11", level: "warning", message: "Tentativa de saída para C2 Mirai (114.231.138.67) bloqueada pelo URLhaus", src: "Agente Android U-001", acknowledged: false },
  { id: "A-003", time: "14:19:43", level: "warning", message: "Tentativa de acesso SSH entrante na porta 22 bloqueada em rede Wi-Fi", src: "185.220.101.44", acknowledged: false },
  { id: "A-004", time: "13:55:22", level: "info", message: "Feed de inteligência URLhaus sincronizado com sucesso (16.174 regras)", src: "Worker Background", acknowledged: true },
];

function AlertsPage() {
  const [alerts, setAlerts] = useState(ALERTS);
  const ack = (id: string) => setAlerts((a) => a.map((x) => (x.id === id ? { ...x, acknowledged: true } : x)));

  return (
    <div>
      <PageHeader title="Alertas de Segurança & Anomalias" sub="Eventos críticos disparados pela inteligência local do agente" />
      <div className="space-y-3">
        {alerts.map((a) => (
          <div
            key={a.id}
            className={`p-4 rounded-xl border flex items-start gap-4 transition-all ${
              a.acknowledged ? "bg-gray-50 opacity-60 border-gray-200" : "bg-white border-gray-200 shadow-xs"
            }`}
          >
            <AlertBadge level={a.level} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900">{a.message}</div>
              <div className="flex items-center gap-4 mt-1">
                <span className="text-xs font-mono text-gray-400">{a.time}</span>
                <span className="text-xs font-mono text-gray-600">Origem: {a.src}</span>
              </div>
            </div>
            {!a.acknowledged ? (
              <button
                onClick={() => ack(a.id)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-700"
              >
                Reconhecer
              </button>
            ) : (
              <span className="text-xs font-semibold px-2 py-1 rounded bg-emerald-50 text-emerald-700">
                Resolvido
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 7. Dispositivos ──────────────────────────────────────────────────────────

const USUARIOS = [
  { id: "U-001", dispositivo: "Samsung Galaxy S24 Ultra", pessoa: "Kharoll Rodrigues", email: "kharoll@empresa.com", agente: "Android", versao: "2.4.1", grupo: "Financeiro", habilitado: true },
  { id: "U-002", dispositivo: "iPhone 15 Pro Max", pessoa: "Lucas Mendonça", email: "lucas@empresa.com", agente: "iOS", versao: "2.4.0", grupo: "Diretoria", habilitado: true },
  { id: "U-003", dispositivo: "Samsung Galaxy A54", pessoa: "Fernanda Alves", email: "fernanda@empresa.com", agente: "Android", versao: "2.4.1", grupo: "Comercial", habilitado: true },
  { id: "U-004", dispositivo: "iPhone 14", pessoa: "Rafael Costa", email: "rafael@empresa.com", agente: "iOS", versao: "2.4.0", grupo: "Desenvolvimento", habilitado: false },
];

function AgentesPage() {
  return (
    <div>
      <PageHeader title="Agentes Móveis FSM" sub="Status e versões dos agentes de rede compilados para Android e iOS" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-emerald-100 text-emerald-700">
              <IconAndroid size={28} />
            </div>
            <div>
              <div className="text-base font-bold text-gray-900">Agente Android</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-mono font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                  v2.4.1 (KMP / VpnService)
                </span>
                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> Online
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-2 border-t pt-3 text-xs text-gray-600">
            <div className="flex justify-between"><span>Dispositivos ativos:</span><span className="font-mono font-bold">18 aparelhos</span></div>
            <div className="flex justify-between"><span>Mecanismo:</span><span className="font-mono">Android VpnService</span></div>
            <div className="flex justify-between"><span>Motor IA:</span><span className="font-mono">TensorFlow Lite (DGA / Anomalias)</span></div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-100 text-gray-700">
              <IconApple size={28} />
            </div>
            <div>
              <div className="text-base font-bold text-gray-900">Agente iOS</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-mono font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                  v2.4.0 (NetworkExtension)
                </span>
                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> Online
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-2 border-t pt-3 text-xs text-gray-600">
            <div className="flex justify-between"><span>Dispositivos ativos:</span><span className="font-mono font-bold">12 aparelhos</span></div>
            <div className="flex justify-between"><span>Mecanismo:</span><span className="font-mono">NEPacketTunnelProvider</span></div>
            <div className="flex justify-between"><span>Motor IA:</span><span className="font-mono">CoreML / TFLite C</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UsuariosPage() {
  const [usuarios, setUsuarios] = useState(USUARIOS);
  const toggle = (id: string) =>
    setUsuarios((u) => u.map((x) => (x.id === id ? { ...x, habilitado: !x.habilitado } : x)));

  return (
    <div>
      <PageHeader title="Usuários e Aparelhos Corporativos" sub="Dispositivos gerenciados pelo Firewall Sentinel Mobile" />
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider text-left border-b border-gray-200">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Aparelho</th>
              <th className="px-4 py-3">Colaborador</th>
              <th className="px-4 py-3">E-mail</th>
              <th className="px-4 py-3">Grupo / Política</th>
              <th className="px-4 py-3">Plataforma</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {usuarios.map((u) => (
              <tr key={u.id} className={u.habilitado ? "hover:bg-gray-50" : "opacity-50 hover:bg-gray-50"}>
                <td className="px-4 py-3 font-mono font-semibold text-gray-500">{u.id}</td>
                <td className="px-4 py-3 font-semibold text-gray-900">{u.dispositivo}</td>
                <td className="px-4 py-3 text-gray-700">{u.pessoa}</td>
                <td className="px-4 py-3 font-mono text-gray-600">{u.email}</td>
                <td className="px-4 py-3">
                  <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded text-xs font-semibold">
                    {u.grupo}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold">
                  <span className="flex items-center gap-1">
                    {u.agente === "Android" ? <IconAndroid size={14} /> : <IconApple size={14} />}
                    {u.agente}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggle(u.id)}
                    className="w-10 h-5 rounded-full transition-all relative"
                    style={{ background: u.habilitado ? "#1d4ed8" : "#cbd5e1" }}
                  >
                    <span
                      className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all"
                      style={{ left: u.habilitado ? "22px" : "2px" }}
                    />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1 text-xs px-2.5 py-1 rounded border border-gray-200 bg-white hover:bg-gray-50 text-gray-700"
    >
      <IconCopy size={12} />
      {copied ? "Copiado!" : "Copiar"}
    </button>
  );
}

function IntegracaoPage() {
  const [tab, setTab] = useState<"download" | "mdm" | "api">("mdm");

  return (
    <div>
      <PageHeader
        title="Integração & Distribuição MDM"
        sub="Configurações para instalação silenciosa e provisionamento em massa dos agentes"
      />

      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {[
          { id: "mdm" as const, label: "Instalação via MDM (Intune / Workspace)" },
          { id: "download" as const, label: "Download dos Pacotes (.APK / .IPA)" },
          { id: "api" as const, label: "API & Tokens de Telemetria" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all -mb-px ${
              tab === t.id ? "border-blue-700 text-blue-700" : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "mdm" && (
        <div className="space-y-5 max-w-3xl">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <div className="text-sm font-bold text-gray-900 mb-1">Android Enterprise / Microsoft Intune / Google Workspace</div>
            <p className="text-xs text-gray-500 mb-3">
              Insira as Managed Configurations abaixo no seu provedor EMM/MDM para que o agente FSM conecte automaticamente sem exigir login do usuário:
            </p>
            <div className="bg-gray-900 rounded-lg p-4 font-mono text-xs text-emerald-400 relative">
              <div className="absolute top-3 right-3">
                <CopyButton text={`{\n  "packageName": "com.sentinel.fsm",\n  "managedConfig": {\n    "server_url": "http://127.0.0.1:8000",\n    "enrollment_token": "fsm_tok_empresa_b2b_2027",\n    "auto_connect": true,\n    "enable_tls_inspection": true,\n    "log_sync_interval_seconds": 300\n  }\n}`} />
              </div>
              <pre className="overflow-x-auto leading-relaxed">
{`{
  "packageName": "com.sentinel.fsm",
  "managedConfig": {
    "server_url": "http://127.0.0.1:8000",
    "enrollment_token": "fsm_tok_empresa_b2b_2027",
    "auto_connect": true,
    "enable_tls_inspection": true,
    "log_sync_interval_seconds": 300
  }
}`}
              </pre>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
            <div className="text-sm font-bold text-gray-900 mb-1">iOS — Apple Configurator / Apple Business Manager</div>
            <p className="text-xs text-gray-500 mb-3">
              Perfil de configuração MDM (.mobileconfig) para provisionamento de NetworkExtension:
            </p>
            <div className="bg-gray-900 rounded-lg p-4 font-mono text-xs text-emerald-400 relative">
              <div className="absolute top-3 right-3">
                <CopyButton text={`<dict>\n  <key>PayloadType</key>\n  <string>com.sentinel.fsm.config</string>\n  <key>ServerURL</key>\n  <string>http://127.0.0.1:8000</string>\n  <key>EnrollmentToken</key>\n  <string>fsm_tok_empresa_b2b_2027</string>\n  <key>AlwaysOnVPN</key>\n  <true/>\n</dict>`} />
              </div>
              <pre className="overflow-x-auto leading-relaxed">
{`<dict>
  <key>PayloadType</key>
  <string>com.sentinel.fsm.config</string>
  <key>ServerURL</key>
  <string>http://127.0.0.1:8000</string>
  <key>EnrollmentToken</key>
  <string>fsm_tok_empresa_b2b_2027</string>
  <key>AlwaysOnVPN</key>
  <true/>
</dict>`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {tab === "download" && (
        <div className="space-y-4 max-w-2xl">
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-emerald-100 text-emerald-700">
                <IconAndroid size={24} />
              </div>
              <div>
                <div className="font-bold text-gray-900 text-sm">FSM Agent Android (.APK)</div>
                <div className="text-xs text-gray-500 font-mono">v2.4.1 · 18.4 MB · Build Oficial</div>
              </div>
            </div>
            <button className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5">
              <IconDownload size={14} /> Download APK
            </button>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-100 text-gray-700">
                <IconApple size={24} />
              </div>
              <div>
                <div className="font-bold text-gray-900 text-sm">FSM Agent iOS (.IPA)</div>
                <div className="text-xs text-gray-500 font-mono">v2.4.0 · 22.1 MB · Apple Business</div>
              </div>
            </div>
            <button className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5">
              <IconDownload size={14} /> Download IPA
            </button>
          </div>
        </div>
      )}

      {tab === "api" && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 max-w-3xl space-y-4 shadow-xs">
          <div>
            <div className="text-sm font-bold text-gray-900 mb-1">Token de Matriz Corporativa</div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value="fsm_tok_empresa_b2b_2027_9xK2mP4vQrLsBcJ"
                className="flex-1 px-3 py-2 text-xs font-mono bg-gray-50 border border-gray-200 rounded-lg text-gray-700"
              />
              <CopyButton text="fsm_tok_empresa_b2b_2027_9xK2mP4vQrLsBcJ" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsPage() {
  const [retencao, setRetencao] = useState("7");
  const [bloqueioAuto, setBloqueioAuto] = useState(true);

  return (
    <div>
      <PageHeader title="Configurações do Firewall Sentinel" sub="Parâmetros globais de rede e telemetria" />
      <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-2xl space-y-4 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div>
            <div className="font-bold text-sm text-gray-900">Retenção de Logs (Metodologia de Temporalidade)</div>
            <div className="text-xs text-gray-500">Dias para expirar logs e manter custos no Firebase a R$ 0,00</div>
          </div>
          <select
            value={retencao}
            onChange={(e) => setRetencao(e.target.value)}
            className="text-xs font-mono border rounded-lg px-3 py-1.5"
          >
            <option value="3">3 dias</option>
            <option value="7">7 dias (Recomendado)</option>
            <option value="14">14 dias</option>
          </select>
        </div>

        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div>
            <div className="font-bold text-sm text-gray-900">Bloqueio Proativo por Inteligência Artificial</div>
            <div className="text-xs text-gray-500">Aciona descarte imediato ao identificar DGA ou tunelamento DNS</div>
          </div>
          <input
            type="checkbox"
            checked={bloqueioAuto}
            onChange={() => setBloqueioAuto(!bloqueioAuto)}
            className="w-4 h-4 rounded text-blue-600"
          />
        </div>

        <button className="px-5 py-2 bg-blue-900 text-white rounded-lg text-xs font-semibold hover:bg-blue-800">
          Salvar Configurações
        </button>
      </div>
    </div>
  );
}

// ─── App Principal ────────────────────────────────────────────────────────────

const BREADCRUMB: Record<Page, string> = {
  dashboard: "Dashboard",
  rules_custom: "Regras de Firewall / Cadastro de Regras",
  rules_global: "Regras de Firewall / Feed Global URLhaus",
  rules_whitelist: "Regras de Firewall / Exceções (Whitelist)",
  logs: "Logs ao Vivo",
  alerts: "Alertas de Segurança",
  devices_agentes: "Dispositivos / Agentes Móveis",
  devices_usuarios: "Dispositivos / Usuários & Aparelhos",
  devices_integracao: "Dispositivos / Integração & MDM",
  settings: "Configurações",
};

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [page, setPage] = useState<Page>("dashboard");

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;

  return (
    <div className="flex min-h-screen" style={{ background: "#f8fafc" }}>
      <Sidebar
        page={page}
        setPage={setPage}
        onLogout={() => {
          setAuthed(false);
          setPage("dashboard");
        }}
        alertCount={3}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 flex items-center justify-between px-6 border-b sticky top-0 z-10 bg-white border-gray-200">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-400">FSM Console</span>
            <IconChevronRight size={12} />
            <span className="font-semibold text-gray-800">{BREADCRUMB[page]}</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Sincronizado
            </div>
            <div className="font-mono text-gray-400">
              {new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          {page === "dashboard" && <DashboardPage />}
          {page === "rules_custom" && <RulesCustomPage />}
          {page === "rules_global" && <RulesGlobalPage />}
          {page === "rules_whitelist" && <RulesWhitelistPage />}
          {page === "logs" && <LogsPage />}
          {page === "alerts" && <AlertsPage />}
          {page === "devices_agentes" && <AgentesPage />}
          {page === "devices_usuarios" && <UsuariosPage />}
          {page === "devices_integracao" && <IntegracaoPage />}
          {page === "settings" && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}
