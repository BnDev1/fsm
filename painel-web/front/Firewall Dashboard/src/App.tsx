import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Page = "dashboard" | "rules" | "logs" | "alerts" | "devices_agentes" | "devices_usuarios" | "devices_integracao" | "settings";

interface Rule {
  id: string; name: string; src: string; dst: string;
  port: string; protocol: string; action: "ALLOW" | "BLOCK" | "MONITOR";
  hits: number; enabled: boolean;
}
interface LogEntry {
  id: string; time: string; src: string; dst: string;
  port: string; protocol: string; action: "ALLOWED" | "BLOCKED"; rule: string;
}
interface Alert {
  id: string; time: string; level: "critical" | "warning" | "info";
  message: string; src: string; acknowledged: boolean;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const RULES: Rule[] = [
  { id: "R-001", name: "Block Tor Exit Nodes", src: "ANY", dst: "ANY", port: "9001", protocol: "TCP", action: "BLOCK", hits: 2847, enabled: true },
  { id: "R-002", name: "Allow HTTPS Outbound", src: "10.0.0.0/8", dst: "ANY", port: "443", protocol: "TCP", action: "ALLOW", hits: 198432, enabled: true },
  { id: "R-003", name: "Block SMTP External", src: "ANY", dst: "10.0.0.0/8", port: "25", protocol: "TCP", action: "BLOCK", hits: 531, enabled: true },
  { id: "R-004", name: "Monitor SSH Access", src: "ANY", dst: "10.0.1.0/24", port: "22", protocol: "TCP", action: "MONITOR", hits: 1203, enabled: true },
  { id: "R-005", name: "Allow DNS Queries", src: "10.0.0.0/8", dst: "8.8.8.8", port: "53", protocol: "UDP", action: "ALLOW", hits: 87241, enabled: true },
  { id: "R-006", name: "Block FTP Passive", src: "ANY", dst: "ANY", port: "21", protocol: "TCP", action: "BLOCK", hits: 44, enabled: false },
  { id: "R-007", name: "Allow HTTP Internal", src: "10.0.0.0/8", dst: "10.0.0.0/8", port: "80", protocol: "TCP", action: "ALLOW", hits: 43218, enabled: true },
];

const LOGS: LogEntry[] = [
  { id: "L-9821", time: "14:32:07", src: "185.220.101.44", dst: "10.0.1.15", port: "22", protocol: "TCP", action: "BLOCKED", rule: "R-004" },
  { id: "L-9820", time: "14:31:59", src: "10.0.0.42", dst: "142.250.80.46", port: "443", protocol: "TCP", action: "ALLOWED", rule: "R-002" },
  { id: "L-9819", time: "14:31:55", src: "10.0.0.8", dst: "8.8.8.8", port: "53", protocol: "UDP", action: "ALLOWED", rule: "R-005" },
  { id: "L-9818", time: "14:31:44", src: "91.108.4.11", dst: "10.0.1.22", port: "9001", protocol: "TCP", action: "BLOCKED", rule: "R-001" },
  { id: "L-9817", time: "14:31:38", src: "10.0.0.15", dst: "10.0.0.9", port: "80", protocol: "TCP", action: "ALLOWED", rule: "R-007" },
  { id: "L-9816", time: "14:31:21", src: "45.33.32.156", dst: "10.0.0.1", port: "25", protocol: "TCP", action: "BLOCKED", rule: "R-003" },
  { id: "L-9815", time: "14:31:09", src: "10.0.0.31", dst: "172.217.1.46", port: "443", protocol: "TCP", action: "ALLOWED", rule: "R-002" },
  { id: "L-9814", time: "14:30:52", src: "10.0.0.19", dst: "8.8.8.8", port: "53", protocol: "UDP", action: "ALLOWED", rule: "R-005" },
  { id: "L-9813", time: "14:30:41", src: "198.199.123.1", dst: "10.0.1.5", port: "22", protocol: "TCP", action: "BLOCKED", rule: "R-004" },
  { id: "L-9812", time: "14:30:30", src: "10.0.0.7", dst: "10.0.0.22", port: "80", protocol: "TCP", action: "ALLOWED", rule: "R-007" },
];

const ALERTS: Alert[] = [
  { id: "A-001", time: "14:32:07", level: "critical", message: "Brute force SSH detectado de 185.220.101.44 — 47 tentativas em 60s", src: "185.220.101.44", acknowledged: false },
  { id: "A-002", time: "14:28:11", level: "warning", message: "Tráfego de nó Tor bloqueado — 12 IPs únicos nos últimos 10 minutos", src: "Multiple", acknowledged: false },
  { id: "A-003", time: "14:19:43", level: "warning", message: "Volume DNS anômalo de 10.0.0.42 — possível tentativa de exfiltração", src: "10.0.0.42", acknowledged: false },
  { id: "A-004", time: "13:55:22", level: "info", message: "Regra R-006 desabilitada por admin@fsm.local", src: "admin@fsm.local", acknowledged: true },
  { id: "A-005", time: "13:41:09", level: "critical", message: "Port scan detectado de 45.33.32.156 — 512 portas escaneadas", src: "45.33.32.156", acknowledged: true },
];

const USUARIOS = [
  { id: "U-001", dispositivo: "Samsung Galaxy S24 Ultra", pessoa: "Kharoll Rodrigues", email: "kharollrodrigues@sentinel.com", agente: "Android", versao: "2.4.1", habilitado: true },
  { id: "U-002", dispositivo: "iPhone 15 Pro Max", pessoa: "Lucas Mendonça", email: "lucasmendonca@sentinel.com", agente: "iOS", versao: "2.4.0", habilitado: true },
  { id: "U-003", dispositivo: "Samsung Galaxy A54", pessoa: "Fernanda Alves", email: "fernandaalves@sentinel.com", agente: "Android", versao: "2.3.9", habilitado: true },
  { id: "U-004", dispositivo: "iPhone 14", pessoa: "Rafael Costa", email: "rafaelcosta@sentinel.com", agente: "iOS", versao: "2.4.0", habilitado: false },
  { id: "U-005", dispositivo: "Motorola Edge 40 Pro", pessoa: "Isabela Torres", email: "isabelatorres@sentinel.com", agente: "Android", versao: "2.4.1", habilitado: true },
  { id: "U-006", dispositivo: "iPhone 13 Mini", pessoa: "Henrique Souza", email: "henriquesouza@sentinel.com", agente: "iOS", versao: "2.3.8", habilitado: true },
  { id: "U-007", dispositivo: "Xiaomi 13T Pro", pessoa: "Ana Beatriz Lima", email: "anabeatriz@sentinel.com", agente: "Android", versao: "2.4.1", habilitado: false },
  { id: "U-008", dispositivo: "Samsung Galaxy Z Fold 5", pessoa: "Carlos Eduardo Neves", email: "carlosneves@sentinel.com", agente: "Android", versao: "2.4.1", habilitado: true },
];

// ─── Icons ────────────────────────────────────────────────────────────────────

function IconShield({ size = 20, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
function IconGrid({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>;
}
function IconList({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>;
}
function IconBell({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>;
}
function IconMonitor({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>;
}
function IconSettings({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>;
}
function IconLogout({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>;
}
function IconChevronRight({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>;
}
function IconChevronDown({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>;
}
function IconSmartphone({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>;
}
function IconDownload({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>;
}
function IconUsers({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
}
function IconCode({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>;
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

// ─── Login ────────────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [user, setUser] = useState("admin@fsm.local");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pass) { setError("Senha obrigatória."); return; }
    setLoading(true);
    setError("");
    setTimeout(() => {
      if (pass === "admin123") { onLogin(); }
      else { setLoading(false); setError("Credenciais inválidas. Acesso negado."); }
    }, 800);
  }

  const S = {
    wrap:   { display: "flex" as const, width: "100%", minHeight: "100vh" },
    left:   { width: "300px", flexShrink: 0, background: "#0f2557", display: "flex" as const, flexDirection: "column" as const, justifyContent: "space-between" as const, padding: "40px" },
    right:  { flex: 1, background: "#f4f6f9", display: "flex" as const, alignItems: "center" as const, justifyContent: "center" as const, padding: "40px" },
    card:   { width: "100%", maxWidth: "340px" },
  };

  return (
    <div style={S.wrap}>
      {/* Blue left panel */}
      <div style={S.left}>
        <div>
          {/* Logo placeholder */}
          <div style={{ width: "100%", height: "76px", borderRadius: "8px", border: "1.5px dashed rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.03)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "28px" }}>
            <span style={{ fontSize: "11px", fontWeight: 500, color: "rgba(255,255,255,0.18)", letterSpacing: "0.1em" }}>SUA LOGO AQUI</span>
          </div>

          {/* Brand */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "28px" }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "6px", background: "#1d4ed8", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <IconShield size={15} />
            </div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: "13px", lineHeight: 1 }}>FSM</div>
              <div style={{ color: "#60a5fa", fontSize: "9px", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase" as const, marginTop: "3px" }}>Firewall Sentinel Mobile</div>
            </div>
          </div>

          <p style={{ color: "#94a3b8", fontSize: "13px", lineHeight: 1.65, marginBottom: "22px" }}>
            Painel centralizado de gerenciamento de firewall para dispositivos móveis corporativos.
          </p>

          <div style={{ display: "flex", flexDirection: "column" as const, gap: "9px" }}>
            {["Monitoramento em tempo real", "Motor de regras configurável", "Alertas automáticos de ameaças", "Gestão de agentes Android e iOS"].map((t) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "12px", color: "#cbd5e1" }}>
                <span style={{ color: "#3b82f6", fontWeight: 700, flexShrink: 0 }}>—</span>{t}
              </div>
            ))}
          </div>
        </div>
        <div style={{ fontSize: "11px", color: "#334155" }}>FSM v3.4.1 · © 2026 Sentinel Networks</div>
      </div>

      {/* Right form */}
      <div style={S.right}>
        <div style={S.card}>
          <div style={{ marginBottom: "24px" }}>
            <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 600, color: "#0f172a" }}>Entrar</h1>
            <p style={{ margin: "5px 0 0", fontSize: "13px", color: "#64748b" }}>Acesse o painel de gerenciamento</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" as const, gap: "14px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#475569", marginBottom: "5px" }}>Usuário</label>
              <input
                type="text"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                style={{ display: "block", width: "100%", padding: "9px 12px", fontSize: "13px", fontFamily: "var(--font-mono)", border: "1.5px solid #e2e8f0", borderRadius: "7px", background: "#fff", color: "#0f172a", outline: "none", boxSizing: "border-box" as const }}
                onFocus={(e) => (e.target.style.borderColor = "#1d4ed8")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#475569", marginBottom: "5px" }}>Senha</label>
              <input
                type="password"
                value={pass}
                onChange={(e) => { setPass(e.target.value); setError(""); }}
                placeholder="••••••••"
                style={{ display: "block", width: "100%", padding: "9px 12px", fontSize: "13px", fontFamily: "var(--font-mono)", border: "1.5px solid #e2e8f0", borderRadius: "7px", background: "#fff", color: "#0f172a", outline: "none", boxSizing: "border-box" as const }}
                onFocus={(e) => (e.target.style.borderColor = "#1d4ed8")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
              />
            </div>

            {error && (
              <div style={{ padding: "9px 12px", borderRadius: "7px", fontSize: "12px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ display: "block", width: "100%", padding: "10px", borderRadius: "7px", fontSize: "13px", fontWeight: 600, background: loading ? "#93c5fd" : "#0f2557", color: "#fff", border: "none", cursor: loading ? "default" : "pointer" }}
              onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = "#1e3a8a"; }}
              onMouseLeave={(e) => { if (!loading) e.currentTarget.style.background = "#0f2557"; }}
            >
              {loading ? "Verificando…" : "Entrar"}
            </button>
          </form>

          <p style={{ marginTop: "18px", fontSize: "12px", color: "#94a3b8" }}>
            Demo — senha: <span style={{ fontFamily: "var(--font-mono)", color: "#1d4ed8", fontWeight: 600 }}>admin123</span>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const isDevicesPage = (p: Page) => p.startsWith("devices_");

function Sidebar({ page, setPage, onLogout, alertCount }: {
  page: Page; setPage: (p: Page) => void; onLogout: () => void; alertCount: number;
}) {
  const [devicesOpen, setDevicesOpen] = useState(isDevicesPage(page));

  const navItem = (id: Page, label: string, icon: React.ReactNode, badge?: React.ReactNode) => {
    const active = page === id;
    return (
      <button
        key={id}
        onClick={() => setPage(id)}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-all"
        style={{ color: active ? "#ffffff" : "#94a3b8", background: active ? "#1d4ed8" : "transparent" }}
        onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "#1e3a8a"; }}
        onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
      >
        <span style={{ opacity: active ? 1 : 0.6 }}>{icon}</span>
        {label}
        {badge}
      </button>
    );
  };

  return (
    <aside className="flex flex-col w-56 shrink-0 h-screen sticky top-0" style={{ background: "#0f2557", borderRight: "1px solid #1e3a8a" }}>
      {/* Logo */}
      <div className="px-5 py-5 border-b" style={{ borderColor: "#1e3a8a" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center rounded" style={{ background: "#1d4ed8" }}>
            <IconShield size={18} />
          </div>
          <div>
            <div className="text-white font-bold text-sm leading-none tracking-wide">FSM</div>
            <div className="tracking-widest uppercase" style={{ color: "#60a5fa", fontSize: "9px", fontWeight: 500 }}>
              Firewall Sentinel
            </div>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="px-5 py-3 border-b" style={{ borderColor: "#1e3a8a" }}>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#10b981" }} />
          <span className="text-xs font-medium" style={{ color: "#6ee7b7" }}>Firewall Ativo</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItem("dashboard", "Dashboard", <IconGrid />)}
        {navItem("rules", "Regras", <IconList />)}
        {navItem("logs", "Logs ao Vivo", <IconMonitor />)}
        {navItem("alerts", "Alertas", <IconBell />,
          alertCount > 0 ? (
            <span className="ml-auto text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center" style={{ background: "#ef4444", color: "#ffffff" }}>
              {alertCount}
            </span>
          ) : undefined
        )}

        {/* Dispositivos accordion */}
        <div>
          <button
            onClick={() => setDevicesOpen(!devicesOpen)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-all"
            style={{
              color: isDevicesPage(page) ? "#ffffff" : "#94a3b8",
              background: isDevicesPage(page) && !devicesOpen ? "#1e3a8a" : "transparent",
            }}
            onMouseEnter={(e) => { if (!isDevicesPage(page)) e.currentTarget.style.background = "#1e3a8a"; }}
            onMouseLeave={(e) => { if (!isDevicesPage(page) || devicesOpen) e.currentTarget.style.background = "transparent"; }}
          >
            <span style={{ opacity: isDevicesPage(page) ? 1 : 0.6 }}><IconSmartphone /></span>
            Dispositivos
            <span className="ml-auto transition-transform" style={{ transform: devicesOpen ? "rotate(0deg)" : "rotate(-90deg)", color: "#64748b" }}>
              <IconChevronDown size={13} />
            </span>
          </button>

          {devicesOpen && (
            <div className="mt-0.5 ml-3 pl-3 space-y-0.5" style={{ borderLeft: "1px solid #1e3a8a" }}>
              {[
                { id: "devices_agentes" as Page, label: "Agentes", icon: <IconSmartphone size={15} /> },
                { id: "devices_usuarios" as Page, label: "Usuários", icon: <IconUsers size={15} /> },
                { id: "devices_integracao" as Page, label: "Integração", icon: <IconCode size={15} /> },
              ].map(({ id, label, icon }) => {
                const active = page === id;
                return (
                  <button
                    key={id}
                    onClick={() => setPage(id)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded text-xs font-medium transition-all"
                    style={{ color: active ? "#ffffff" : "#94a3b8", background: active ? "#1d4ed8" : "transparent" }}
                    onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "#1e3a8a"; }}
                    onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
                  >
                    <span style={{ opacity: active ? 1 : 0.5 }}>{icon}</span>
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {navItem("settings", "Configurações", <IconSettings />)}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t" style={{ borderColor: "#1e3a8a" }}>
        <div className="flex items-center gap-3 px-3 py-2 rounded mb-2" style={{ background: "#1e3a8a" }}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: "#1d4ed8" }}>A</div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-white truncate">admin</div>
            <div className="text-xs truncate" style={{ color: "#60a5fa", fontSize: "10px" }}>fsm.local</div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded text-sm transition-all"
          style={{ color: "#94a3b8" }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "#1e3a8a"; e.currentTarget.style.color = "#ffffff"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#94a3b8"; }}
        >
          <IconLogout size={16} />
          Sair
        </button>
      </div>
    </aside>
  );
}

// ─── Shared components ────────────────────────────────────────────────────────

function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color?: string }) {
  return (
    <div className="rounded-lg border p-5" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
      <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "#64748b" }}>{label}</div>
      <div className="text-3xl font-semibold mb-1" style={{ color: color ?? "#0f172a", fontFamily: "var(--font-mono)" }}>{value}</div>
      <div className="text-xs" style={{ color: "#94a3b8" }}>{sub}</div>
    </div>
  );
}

function ActionBadge({ action }: { action: "ALLOW" | "BLOCK" | "MONITOR" | "ALLOWED" | "BLOCKED" }) {
  const map = {
    ALLOW:   { bg: "#f0fdf4", color: "#15803d" },
    ALLOWED: { bg: "#f0fdf4", color: "#15803d" },
    BLOCK:   { bg: "#fef2f2", color: "#dc2626" },
    BLOCKED: { bg: "#fef2f2", color: "#dc2626" },
    MONITOR: { bg: "#eff6ff", color: "#2563eb" },
  };
  const s = map[action];
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded" style={{ background: s.bg, color: s.color, fontFamily: "var(--font-mono)" }}>
      {action}
    </span>
  );
}

function AlertBadge({ level }: { level: "critical" | "warning" | "info" }) {
  const map = { critical: { bg: "#fef2f2", color: "#dc2626" }, warning: { bg: "#fffbeb", color: "#d97706" }, info: { bg: "#eff6ff", color: "#2563eb" } };
  const s = map[level];
  return <span className="text-xs font-semibold px-2 py-0.5 rounded uppercase" style={{ background: s.bg, color: s.color, fontFamily: "var(--font-mono)" }}>{level}</span>;
}

function PageHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
      {sub && <p className="text-sm mt-0.5" style={{ color: "#64748b" }}>{sub}</p>}
    </div>
  );
}

// ─── Traffic chart ────────────────────────────────────────────────────────────

const TRAFFIC = [
  { hour: "08:00", allowed: 3200, blocked: 120 },
  { hour: "09:00", allowed: 4800, blocked: 210 },
  { hour: "10:00", allowed: 6100, blocked: 340 },
  { hour: "11:00", allowed: 5400, blocked: 280 },
  { hour: "12:00", allowed: 4200, blocked: 190 },
  { hour: "13:00", allowed: 5900, blocked: 420 },
  { hour: "14:00", allowed: 7200, blocked: 580 },
];

function TrafficChart() {
  const max = Math.max(...TRAFFIC.map((t) => t.allowed + t.blocked));
  return (
    <div className="rounded-lg border p-5" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="text-sm font-semibold text-gray-900">Visão Geral de Tráfego</div>
          <div className="text-xs mt-0.5" style={{ color: "#64748b" }}>Pacotes por hora, hoje</div>
        </div>
        <div className="flex items-center gap-4 text-xs" style={{ color: "#64748b" }}>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#2563eb" }} />Permitido</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#ef4444" }} />Bloqueado</span>
        </div>
      </div>
      <div className="flex items-end gap-2 h-36">
        {TRAFFIC.map((t) => {
          const total = t.allowed + t.blocked;
          const totalH = (total / max) * 100;
          const blockedH = (t.blocked / total) * totalH;
          const allowedH = totalH - blockedH;
          return (
            <div key={t.hour} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full flex flex-col justify-end gap-px" style={{ height: "112px" }}>
                <div className="w-full rounded-sm" style={{ height: `${allowedH}%`, background: "#2563eb", minHeight: "2px" }} />
                <div className="w-full rounded-sm" style={{ height: `${blockedH}%`, background: "#ef4444", minHeight: "2px" }} />
              </div>
              <div className="text-xs" style={{ color: "#94a3b8", fontSize: "10px" }}>{t.hour.replace(":00", "h")}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function DashboardPage() {
  return (
    <div>
      <PageHeader title="Dashboard" sub="Status do firewall em tempo real — hoje" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Pacotes Hoje" value="312.840" sub="+8.4% vs ontem" />
        <StatCard label="Bloqueados" value="4.271" sub="Taxa de bloqueio: 1,37%" color="#dc2626" />
        <StatCard label="Regras Ativas" value="6" sub="1 desabilitada" color="#1d4ed8" />
        <StatCard label="Alertas Abertos" value="3" sub="2 críticos" color="#d97706" />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
        <div className="xl:col-span-2"><TrafficChart /></div>
        <div className="rounded-lg border p-5" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
          <div className="text-sm font-semibold text-gray-900 mb-4">Top IPs Bloqueados</div>
          <div className="space-y-3">
            {[
              { ip: "185.220.101.44", hits: 847, country: "RU" },
              { ip: "45.33.32.156", hits: 531, country: "US" },
              { ip: "91.108.4.11", hits: 412, country: "DE" },
              { ip: "198.199.123.1", hits: 318, country: "NL" },
              { ip: "194.165.16.56", hits: 204, country: "UA" },
            ].map((r) => (
              <div key={r.ip} className="flex items-center gap-3">
                <span className="text-xs rounded px-1.5 py-0.5 font-mono font-bold" style={{ background: "#f1f5f9", color: "#475569" }}>{r.country}</span>
                <span className="text-xs flex-1" style={{ fontFamily: "var(--font-mono)", color: "#334155" }}>{r.ip}</span>
                <span className="text-xs font-semibold" style={{ fontFamily: "var(--font-mono)", color: "#dc2626" }}>{r.hits.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-lg border" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: "#f1f5f9" }}>
          <div className="text-sm font-semibold text-gray-900">Últimos Eventos</div>
          <span className="text-xs" style={{ color: "#64748b" }}>5 mais recentes</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Hora", "Origem", "Destino", "Porta", "Ação"].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left font-medium uppercase tracking-wider" style={{ color: "#94a3b8", fontSize: "10px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LOGS.slice(0, 5).map((l, i) => (
                <tr key={l.id} style={{ borderTop: i > 0 ? "1px solid #f1f5f9" : undefined }}>
                  <td className="px-4 py-2.5" style={{ fontFamily: "var(--font-mono)", color: "#64748b" }}>{l.time}</td>
                  <td className="px-4 py-2.5" style={{ fontFamily: "var(--font-mono)", color: "#334155" }}>{l.src}</td>
                  <td className="px-4 py-2.5" style={{ fontFamily: "var(--font-mono)", color: "#334155" }}>{l.dst}</td>
                  <td className="px-4 py-2.5" style={{ fontFamily: "var(--font-mono)", color: "#475569" }}>{l.port}/{l.protocol}</td>
                  <td className="px-4 py-2.5"><ActionBadge action={l.action} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Rules ────────────────────────────────────────────────────────────────────

function RulesPage() {
  const [rules, setRules] = useState(RULES);
  const toggle = (id: string) => setRules((r) => r.map((x) => x.id === id ? { ...x, enabled: !x.enabled } : x));
  return (
    <div>
      <PageHeader title="Regras de Firewall" sub={`${rules.filter((r) => r.enabled).length} ativas · ${rules.filter((r) => !r.enabled).length} desabilitadas`} />
      <div className="rounded-lg border overflow-hidden" style={{ border: "1px solid #e2e8f0" }}>
        <table className="w-full text-xs">
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              {["ID", "Nome", "Origem", "Destino", "Porta / Proto", "Ação", "Hits", "Ativo"].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium uppercase tracking-wider" style={{ color: "#94a3b8", fontSize: "10px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rules.map((r, i) => (
              <tr key={r.id} style={{ borderTop: i > 0 ? "1px solid #f1f5f9" : undefined, opacity: r.enabled ? 1 : 0.5, background: "#ffffff" }}>
                <td className="px-4 py-3 font-mono font-semibold" style={{ color: "#3b82f6" }}>{r.id}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{r.name}</td>
                <td className="px-4 py-3" style={{ fontFamily: "var(--font-mono)", color: "#475569" }}>{r.src}</td>
                <td className="px-4 py-3" style={{ fontFamily: "var(--font-mono)", color: "#475569" }}>{r.dst}</td>
                <td className="px-4 py-3" style={{ fontFamily: "var(--font-mono)", color: "#475569" }}>{r.port}/{r.protocol}</td>
                <td className="px-4 py-3"><ActionBadge action={r.action} /></td>
                <td className="px-4 py-3" style={{ fontFamily: "var(--font-mono)", color: "#64748b" }}>{r.hits.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggle(r.id)} className="w-10 h-5 rounded-full transition-all relative" style={{ background: r.enabled ? "#1d4ed8" : "#cbd5e1" }}>
                    <span className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all" style={{ left: r.enabled ? "22px" : "2px" }} />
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

// ─── Logs ─────────────────────────────────────────────────────────────────────

function LogsPage() {
  const [filter, setFilter] = useState<"ALL" | "ALLOWED" | "BLOCKED">("ALL");
  const visible = filter === "ALL" ? LOGS : LOGS.filter((l) => l.action === filter);
  return (
    <div>
      <PageHeader title="Logs ao Vivo" sub="Stream de conexões — mais recentes primeiro" />
      <div className="flex gap-2 mb-4">
        {(["ALL", "ALLOWED", "BLOCKED"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className="px-3 py-1.5 text-xs font-semibold rounded transition-all" style={{ background: filter === f ? "#0f2557" : "#f1f5f9", color: filter === f ? "#ffffff" : "#475569" }}>
            {f === "ALL" ? "TODOS" : f}
          </button>
        ))}
      </div>
      <div className="rounded-lg border overflow-hidden" style={{ border: "1px solid #e2e8f0" }}>
        <table className="w-full text-xs">
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              {["ID Evento", "Hora", "IP Origem", "IP Destino", "Porta / Proto", "Ação", "Regra"].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium uppercase tracking-wider" style={{ color: "#94a3b8", fontSize: "10px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((l, i) => (
              <tr key={l.id} style={{ borderTop: i > 0 ? "1px solid #f1f5f9" : undefined, background: "#ffffff" }}>
                <td className="px-4 py-2.5 font-mono font-semibold" style={{ color: "#94a3b8" }}>{l.id}</td>
                <td className="px-4 py-2.5" style={{ fontFamily: "var(--font-mono)", color: "#64748b" }}>{l.time}</td>
                <td className="px-4 py-2.5" style={{ fontFamily: "var(--font-mono)", color: "#334155" }}>{l.src}</td>
                <td className="px-4 py-2.5" style={{ fontFamily: "var(--font-mono)", color: "#334155" }}>{l.dst}</td>
                <td className="px-4 py-2.5" style={{ fontFamily: "var(--font-mono)", color: "#475569" }}>{l.port}/{l.protocol}</td>
                <td className="px-4 py-2.5"><ActionBadge action={l.action} /></td>
                <td className="px-4 py-2.5 font-mono" style={{ color: "#3b82f6" }}>{l.rule}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Alerts ───────────────────────────────────────────────────────────────────

function AlertsPage() {
  const [alerts, setAlerts] = useState(ALERTS);
  const ack = (id: string) => setAlerts((a) => a.map((x) => x.id === id ? { ...x, acknowledged: true } : x));
  const unacked = alerts.filter((a) => !a.acknowledged);
  const acked = alerts.filter((a) => a.acknowledged);
  return (
    <div>
      <PageHeader title="Alertas" sub={`${unacked.length} não reconhecidos · ${acked.length} resolvidos`} />
      <div className="space-y-2">
        {[...unacked, ...acked].map((a) => (
          <div key={a.id} className="rounded-lg border p-4 flex items-start gap-4" style={{ border: "1px solid #e2e8f0", background: a.acknowledged ? "#f8fafc" : "#ffffff", opacity: a.acknowledged ? 0.6 : 1 }}>
            <AlertBadge level={a.level} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900">{a.message}</div>
              <div className="flex items-center gap-4 mt-1">
                <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: "#94a3b8" }}>{a.time}</span>
                <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: "#64748b" }}>src: {a.src}</span>
              </div>
            </div>
            {!a.acknowledged
              ? <button onClick={() => ack(a.id)} className="text-xs font-medium px-3 py-1.5 rounded border transition-all shrink-0" style={{ border: "1px solid #e2e8f0", color: "#475569", background: "#ffffff" }} onMouseEnter={(e) => { e.currentTarget.style.background = "#f1f5f9"; }} onMouseLeave={(e) => { e.currentTarget.style.background = "#ffffff"; }}>Reconhecer</button>
              : <span className="text-xs px-2 py-1 rounded shrink-0" style={{ background: "#f0fdf4", color: "#16a34a" }}>Resolvido</span>
            }
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dispositivos: Agentes ────────────────────────────────────────────────────

function AgentesPage() {
  return (
    <div>
      <PageHeader title="Agentes" sub="Versões e status dos agentes FSM disponíveis" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl">
        {[
          {
            tipo: "Android",
            versao: "2.4.1",
            status: "online",
            dispositivos: 5,
            minOS: "Android 10+",
            ultimaAtualizacao: "22 ago 2026",
            icon: <IconAndroid size={32} />,
            iconBg: "#dcfce7",
            iconColor: "#16a34a",
          },
          {
            tipo: "iOS",
            versao: "2.4.0",
            status: "online",
            dispositivos: 3,
            minOS: "iOS 15+",
            ultimaAtualizacao: "18 ago 2026",
            icon: <IconApple size={32} />,
            iconBg: "#f1f5f9",
            iconColor: "#334155",
          },
        ].map((agent) => (
          <div key={agent.tipo} className="rounded-xl border p-6" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
            <div className="flex items-start gap-4 mb-5">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={{ background: agent.iconBg, color: agent.iconColor }}>
                {agent.icon}
              </div>
              <div>
                <div className="text-base font-semibold text-gray-900">Agente {agent.tipo}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-medium px-2 py-0.5 rounded" style={{ fontFamily: "var(--font-mono)", background: "#eff6ff", color: "#2563eb" }}>
                    v{agent.versao}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-medium" style={{ color: "#16a34a" }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#10b981", display: "inline-block" }} />
                    {agent.status}
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-2.5 border-t pt-4" style={{ borderColor: "#f1f5f9" }}>
              {[
                { label: "Dispositivos ativos", value: `${agent.dispositivos}` },
                { label: "SO mínimo", value: agent.minOS },
                { label: "Última atualização", value: agent.ultimaAtualizacao },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between text-xs">
                  <span style={{ color: "#94a3b8" }}>{row.label}</span>
                  <span className="font-medium" style={{ color: "#334155", fontFamily: "var(--font-mono)" }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dispositivos: Usuários ───────────────────────────────────────────────────

function UsuariosPage() {
  const [usuarios, setUsuarios] = useState(USUARIOS);
  const toggle = (id: string) => setUsuarios((u) => u.map((x) => x.id === id ? { ...x, habilitado: !x.habilitado } : x));
  return (
    <div>
      <PageHeader title="Usuários" sub={`${usuarios.filter((u) => u.habilitado).length} habilitados · ${usuarios.filter((u) => !u.habilitado).length} desabilitados`} />
      <div className="rounded-lg border overflow-hidden" style={{ border: "1px solid #e2e8f0" }}>
        <table className="w-full text-xs">
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              {["ID", "Dispositivo", "Usuário", "E-mail", "Agente", "Versão", "Habilitado"].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium uppercase tracking-wider" style={{ color: "#94a3b8", fontSize: "10px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u, i) => (
              <tr key={u.id} style={{ borderTop: i > 0 ? "1px solid #f1f5f9" : undefined, background: "#ffffff", opacity: u.habilitado ? 1 : 0.55 }}>
                <td className="px-4 py-3 font-mono font-semibold" style={{ color: "#94a3b8" }}>{u.id}</td>
                <td className="px-4 py-3 font-medium" style={{ color: "#0f172a" }}>{u.dispositivo}</td>
                <td className="px-4 py-3" style={{ color: "#334155" }}>{u.pessoa}</td>
                <td className="px-4 py-3" style={{ fontFamily: "var(--font-mono)", color: "#64748b" }}>{u.email}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: u.agente === "Android" ? "#16a34a" : "#334155" }}>
                    <span style={{ color: u.agente === "Android" ? "#16a34a" : "#475569" }}>
                      {u.agente === "Android" ? <IconAndroid size={14} /> : <IconApple size={14} />}
                    </span>
                    {u.agente}
                  </span>
                </td>
                <td className="px-4 py-3" style={{ fontFamily: "var(--font-mono)", color: "#64748b" }}>v{u.versao}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggle(u.id)} className="w-10 h-5 rounded-full transition-all relative" style={{ background: u.habilitado ? "#1d4ed8" : "#cbd5e1" }}>
                    <span className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all" style={{ left: u.habilitado ? "22px" : "2px" }} />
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

// ─── Dispositivos: Integração ─────────────────────────────────────────────────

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
      className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded border transition-all"
      style={{ border: "1px solid #e2e8f0", color: copied ? "#16a34a" : "#475569", background: copied ? "#f0fdf4" : "#f8fafc" }}
    >
      <IconCopy size={12} />
      {copied ? "Copiado!" : "Copiar"}
    </button>
  );
}

function CodeBlock({ code, lang = "bash" }: { code: string; lang?: string }) {
  return (
    <div className="rounded-lg overflow-hidden border" style={{ border: "1px solid #e2e8f0" }}>
      <div className="flex items-center justify-between px-4 py-2 border-b" style={{ background: "#f8fafc", borderColor: "#e2e8f0" }}>
        <span className="text-xs font-medium" style={{ color: "#94a3b8", fontFamily: "var(--font-mono)" }}>{lang}</span>
        <CopyButton text={code} />
      </div>
      <pre className="px-4 py-3 text-xs overflow-x-auto" style={{ fontFamily: "var(--font-mono)", color: "#1e3a8a", background: "#ffffff", lineHeight: 1.7 }}>
        {code}
      </pre>
    </div>
  );
}

function IntegracaoPage() {
  const [tab, setTab] = useState<"download" | "mdm" | "api">("download");

  return (
    <div>
      <PageHeader title="Integração" sub="Download dos agentes, configuração MDM e integração com o painel" />

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b" style={{ borderColor: "#e2e8f0" }}>
        {[
          { id: "download" as const, label: "Download dos Agentes" },
          { id: "mdm" as const, label: "Instalação via MDM" },
          { id: "api" as const, label: "API / Token" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="px-4 py-2.5 text-sm font-medium transition-all"
            style={{
              color: tab === t.id ? "#1d4ed8" : "#64748b",
              borderBottom: tab === t.id ? "2px solid #1d4ed8" : "2px solid transparent",
              marginBottom: "-1px",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "download" && (
        <div className="space-y-4 max-w-2xl">
          {[
            {
              tipo: "Android",
              versao: "2.4.1",
              tamanho: "18.3 MB",
              hash: "sha256: a3f9d2c8e1b047a5…",
              icon: <IconAndroid size={24} />,
              iconColor: "#16a34a",
              iconBg: "#dcfce7",
              formato: ".APK",
              buildDate: "22/08/2026",
            },
            {
              tipo: "iOS",
              versao: "2.4.0",
              tamanho: "24.1 MB",
              hash: "sha256: f8b21a74cc903e2d…",
              icon: <IconApple size={24} />,
              iconColor: "#334155",
              iconBg: "#f1f5f9",
              formato: ".IPA",
              buildDate: "18/08/2026",
            },
          ].map((pkg) => (
            <div key={pkg.tipo} className="rounded-xl border p-5 flex items-center gap-5" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: pkg.iconBg, color: pkg.iconColor }}>
                {pkg.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-gray-900">Agente FSM · {pkg.tipo}</div>
                <div className="flex items-center flex-wrap gap-3 mt-1">
                  <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: "#3b82f6" }}>v{pkg.versao}</span>
                  <span className="text-xs" style={{ color: "#94a3b8" }}>{pkg.tamanho}</span>
                  <span className="text-xs" style={{ color: "#94a3b8" }}>{pkg.formato}</span>
                  <span className="text-xs" style={{ color: "#94a3b8" }}>Build: {pkg.buildDate}</span>
                </div>
                <div className="text-xs mt-1" style={{ fontFamily: "var(--font-mono)", color: "#cbd5e1" }}>{pkg.hash}</div>
              </div>
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white shrink-0 transition-all"
                style={{ background: "#0f2557" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#1e3a8a")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#0f2557")}
              >
                <IconDownload size={15} />
                Baixar
              </button>
            </div>
          ))}

          <div className="rounded-lg p-4 text-xs" style={{ background: "#fffbeb", border: "1px solid #fde68a", color: "#92400e" }}>
            <strong>Nota:</strong> Os arquivos são assinados digitalmente. Verifique o hash SHA-256 antes de distribuir para produção.
          </div>
        </div>
      )}

      {tab === "mdm" && (
        <div className="space-y-5 max-w-2xl">
          <div className="rounded-xl border p-5" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
            <div className="text-sm font-semibold text-gray-900 mb-1">Android — Google Workspace / Intune</div>
            <p className="text-xs mb-3" style={{ color: "#64748b" }}>
              Importe o pacote <code style={{ fontFamily: "var(--font-mono)", background: "#f1f5f9", padding: "1px 4px", borderRadius: "3px" }}>fsm-agent-android-2.4.1.apk</code> no console MDM e adicione a configuração gerenciada abaixo.
            </p>
            <CodeBlock lang="json" code={`{
  "packageName": "com.sentinel.fsm",
  "managedConfig": {
    "server_url": "https://painel.sentinel.com",
    "api_token": "SEU_TOKEN_AQUI",
    "auto_connect": true,
    "log_level": "verbose"
  }
}`} />
          </div>

          <div className="rounded-xl border p-5" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
            <div className="text-sm font-semibold text-gray-900 mb-1">iOS — Apple Business Manager</div>
            <p className="text-xs mb-3" style={{ color: "#64748b" }}>
              Distribua via App Store privado ou carregue o <code style={{ fontFamily: "var(--font-mono)", background: "#f1f5f9", padding: "1px 4px", borderRadius: "3px" }}>fsm-agent-ios-2.4.0.ipa</code> via Xcode / Apple Configurator. Use o perfil MDM abaixo:
            </p>
            <CodeBlock lang="xml" code={`<plist version="1.0">
  <dict>
    <key>PayloadType</key>
    <string>com.sentinel.fsm.config</string>
    <key>ServerURL</key>
    <string>https://painel.sentinel.com</string>
    <key>APIToken</key>
    <string>SEU_TOKEN_AQUI</string>
    <key>AutoConnect</key>
    <true/>
  </dict>
</plist>`} />
          </div>
        </div>
      )}

      {tab === "api" && (
        <div className="space-y-5 max-w-2xl">
          <div className="rounded-xl border p-5" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
            <div className="text-sm font-semibold text-gray-900 mb-1">Token de API</div>
            <p className="text-xs mb-3" style={{ color: "#64748b" }}>Use este token para registrar e autenticar agentes no painel FSM.</p>
            <div className="flex items-center gap-2">
              <div
                className="flex-1 px-3 py-2 rounded-lg text-xs border"
                style={{ fontFamily: "var(--font-mono)", background: "#f8fafc", border: "1px solid #e2e8f0", color: "#334155", letterSpacing: "0.05em" }}
              >
                fsm_tok_9xK2mP4vQrLsBcJ7nW0dYhTzF6aXeGuN
              </div>
              <CopyButton text="fsm_tok_9xK2mP4vQrLsBcJ7nW0dYhTzF6aXeGuN" />
            </div>
          </div>

          <div className="rounded-xl border p-5" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
            <div className="text-sm font-semibold text-gray-900 mb-1">Registro do Agente</div>
            <p className="text-xs mb-3" style={{ color: "#64748b" }}>Endpoint para registrar um novo dispositivo no painel:</p>
            <CodeBlock lang="bash" code={`curl -X POST https://painel.sentinel.com/api/v1/devices/register \\
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \\
  -H "Content-Type: application/json" \\
  -d '{
    "device_name": "Samsung Galaxy S24 Ultra",
    "agent_type": "android",
    "agent_version": "2.4.1",
    "user_email": "usuario@empresa.com"
  }'`} />
          </div>

          <div className="rounded-xl border p-5" style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}>
            <div className="text-sm font-semibold text-gray-900 mb-1">Heartbeat / Status</div>
            <p className="text-xs mb-3" style={{ color: "#64748b" }}>Os agentes devem enviar heartbeat a cada 60 segundos:</p>
            <CodeBlock lang="bash" code={`curl -X POST https://painel.sentinel.com/api/v1/devices/{device_id}/heartbeat \\
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \\
  -d '{"status": "online", "agent_version": "2.4.1"}'`} />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Settings ────────────────────────────────────────────────────────────────

function SettingsPage() {
  const [logLevel, setLogLevel] = useState("verbose");
  const [autoBlock, setAutoBlock] = useState(true);
  const [geoBlock, setGeoBlock] = useState(false);
  const [retention, setRetention] = useState("30");
  return (
    <div>
      <PageHeader title="Configurações" sub="Configuração do sistema e preferências" />
      <div className="max-w-xl space-y-4">
        {[
          { label: "Nível de Log", desc: "Controla a verbosidade do registro de conexões.", control: <select value={logLevel} onChange={(e) => setLogLevel(e.target.value)} className="text-sm px-3 py-1.5 rounded border outline-none" style={{ fontFamily: "var(--font-mono)", border: "1px solid #e2e8f0" }}>{["verbose", "standard", "minimal"].map((v) => <option key={v}>{v}</option>)}</select> },
          { label: "Bloqueio Automático de Brute Force", desc: "Bloqueia IPs automaticamente após 30 tentativas falhas em 60s.", control: <button onClick={() => setAutoBlock(!autoBlock)} className="w-10 h-5 rounded-full transition-all relative" style={{ background: autoBlock ? "#1d4ed8" : "#cbd5e1" }}><span className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all" style={{ left: autoBlock ? "22px" : "2px" }} /></button> },
          { label: "Geo-blocking", desc: "Bloqueia tráfego de faixas de países de alto risco (Requer banco geo).", control: <button onClick={() => setGeoBlock(!geoBlock)} className="w-10 h-5 rounded-full transition-all relative" style={{ background: geoBlock ? "#1d4ed8" : "#cbd5e1" }}><span className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all" style={{ left: geoBlock ? "22px" : "2px" }} /></button> },
          { label: "Retenção de Logs", desc: "Dias para manter logs de conexão em disco.", control: <div className="flex items-center gap-2"><input type="number" value={retention} onChange={(e) => setRetention(e.target.value)} className="w-16 text-sm px-3 py-1.5 rounded border outline-none text-center" style={{ fontFamily: "var(--font-mono)", border: "1px solid #e2e8f0" }} /><span className="text-sm" style={{ color: "#64748b" }}>dias</span></div> },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border px-5 py-4 flex items-center justify-between gap-4" style={{ border: "1px solid #e2e8f0", background: "#ffffff" }}>
            <div><div className="text-sm font-medium text-gray-900">{s.label}</div><div className="text-xs mt-0.5" style={{ color: "#64748b" }}>{s.desc}</div></div>
            {s.control}
          </div>
        ))}
        <div className="pt-2">
          <button className="px-5 py-2 rounded text-sm font-semibold text-white transition-all" style={{ background: "#0f2557" }} onMouseEnter={(e) => (e.currentTarget.style.background = "#1e3a8a")} onMouseLeave={(e) => (e.currentTarget.style.background = "#0f2557")}>
            Salvar Alterações
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

const BREADCRUMB: Record<Page, string> = {
  dashboard: "Dashboard",
  rules: "Regras",
  logs: "Logs ao Vivo",
  alerts: "Alertas",
  devices_agentes: "Dispositivos / Agentes",
  devices_usuarios: "Dispositivos / Usuários",
  devices_integracao: "Dispositivos / Integração",
  settings: "Configurações",
};

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [page, setPage] = useState<Page>("dashboard");
  const alertCount = ALERTS.filter((a) => !a.acknowledged).length;

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;

  return (
    <div className="flex min-h-screen" style={{ background: "#f8fafc" }}>
      <Sidebar page={page} setPage={setPage} onLogout={() => { setAuthed(false); setPage("dashboard"); }} alertCount={alertCount} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 flex items-center justify-between px-6 border-b sticky top-0 z-10" style={{ background: "#ffffff", borderColor: "#e2e8f0" }}>
          <div className="flex items-center gap-1.5 text-sm">
            <span style={{ color: "#94a3b8" }}>FSM</span>
            <IconChevronRight size={12} />
            <span className="font-medium text-gray-800">{BREADCRUMB[page]}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs" style={{ color: "#64748b" }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#10b981", display: "inline-block" }} />
              Todos os sistemas operacionais
            </div>
            <div className="text-xs" style={{ fontFamily: "var(--font-mono)", color: "#94a3b8" }}>
              {new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </div>
          </div>
        </header>
        <main className="flex-1 px-6 py-6 overflow-y-auto">
          {page === "dashboard"          && <DashboardPage />}
          {page === "rules"              && <RulesPage />}
          {page === "logs"               && <LogsPage />}
          {page === "alerts"             && <AlertsPage />}
          {page === "devices_agentes"    && <AgentesPage />}
          {page === "devices_usuarios"   && <UsuariosPage />}
          {page === "devices_integracao" && <IntegracaoPage />}
          {page === "settings"           && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}
