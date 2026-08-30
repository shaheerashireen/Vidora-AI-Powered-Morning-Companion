import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Home,
  Calendar,
  CalendarDays,
  Landmark,
  Building2,
  Fuel,
  Flame,
  TrendingUp,
  BarChart3,
  Cloud,
  CloudSun,
  Receipt,
  FileText,
  MessageCircle,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Menu,
  X,
  ArrowRight,
  ArrowLeftRight,
  Search as SearchIcon,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  BookOpen,
  MapPin,
  BellRing,
  Coins,
  Gem,
  Banknote,
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  Gauge,
  Globe,
  LineChart,
  Send,
  RefreshCw,
} from "lucide-react";

/* ============================================================
   VIDORA — STAGE 3: CATEGORY EXPERIENCES
   Adds the 8 real category pages on top of Stage 1 (tokens,
   type, Living O, splash) and Stage 2 (shell, nav, dashboard,
   search). Ora and full live data remain later stages.
   ============================================================ */

/* ---------- Design tokens (unchanged) ---------- */
const TOKENS = {
  light: {
    "--primary": "#F28C28",
    "--primary-text-on": "#1F2937",
    "--bg": "#FFF8F0",
    "--surface": "#FFFFFF",
    "--surface-2": "#FBF3E7",
    "--text-primary": "#1F2937",
    "--text-secondary": "#6B7280",
    "--border": "#E9DFD0",
    "--success": "#16A34A",
    "--warning": "#F59E0B",
    "--error": "#EF4444",
    "--success-text": "#15803D",
    "--warning-text": "#92400E",
    "--error-text": "#B91C1C",
    "--focus-ring": "#1F2937",
  },
  dark: {
    "--primary": "#F28C28",
    "--primary-text-on": "#1F2937",
    "--bg": "#121212",
    "--surface": "#1C1C1C",
    "--surface-2": "#232323",
    "--text-primary": "#F5F5F0",
    "--text-secondary": "#A3A3A0",
    "--border": "#2E2E2E",
    "--success": "#22C55E",
    "--warning": "#FBBF24",
    "--error": "#F87171",
    "--success-text": "#22C55E",
    "--warning-text": "#FBBF24",
    "--error-text": "#F87171",
    "--focus-ring": "#F5F5F0",
  },
};

const NAV_ITEMS = [
  { key: "dashboard", icon: Home, label: "Dashboard" },
  { key: "general", icon: Calendar, label: "General" },
  { key: "currency", icon: ArrowLeftRight, label: "Currency" },
  { key: "metals", icon: Gem, label: "Precious Metals" },
  { key: "fuel", icon: Fuel, label: "Fuel Prices" },
  { key: "market", icon: BarChart3, label: "Market" },
  { key: "rbi", icon: Landmark, label: "RBI" },
  { key: "weather", icon: Cloud, label: "Weather" },
  { key: "tax", icon: FileText, label: "Tax" },
  { key: "ora", icon: MessageCircle, label: "Ask Ora" },
  { key: "settings", icon: SettingsIcon, label: "Settings" },
];

/* Page-header icons — deliberately different from the sidebar icon for
   the same category (see icon-system requirement): sidebar stays simple/
   compact, page headers are more expressive. */
const PAGE_ICONS = {
  general: CalendarDays,
  currency: Globe,
  metals: Coins,
  fuel: Flame,
  market: LineChart,
  rbi: Building2,
  weather: CloudSun,
  tax: Receipt,
};

const SNAPSHOT_TO_PAGE = { gold: "metals", usd: "currency", nifty: "market", weather: "weather", aqi: "weather", petrol: "fuel" };

/* ---------- Demo data ---------- */
const SNAPSHOT_DEMO = [
  { key: "gold", icon: Coins, name: "Gold (24K)", value: "₹9,850 /g", trend: "up", change: "₹25", updated: "2 min ago" },
  { key: "usd", icon: Banknote, name: "USD/INR", value: "₹83.12", trend: "flat", change: "₹0.00", updated: "5 min ago" },
  { key: "nifty", icon: TrendingUp, name: "NIFTY 50", value: "24,812", trend: "up", change: "+0.42%", updated: "1 min ago" },
  { key: "weather", icon: Cloud, name: "Weather", value: "31°C", trend: "flat", change: "Feels 33°C", updated: "18 min ago" },
  { key: "aqi", icon: Gauge, name: "AQI", value: "92 · Moderate", trend: "down", change: "-8 pts", updated: "22 min ago" },
  { key: "petrol", icon: Fuel, name: "Petrol", value: "₹100.75 /L", trend: "flat", change: "No change", updated: "Today" },
];

const CATEGORIES = [
  { key: "general", icon: Calendar, name: "General", desc: "Date, week, quarter and financial year at a glance.", preview: "Today · Week 32 · FY 2026–27" },
  { key: "currency", icon: ArrowLeftRight, name: "Currency", desc: "Exchange rates for major world currencies.", preview: "USD · EUR · GBP" },
  { key: "metals", icon: Gem, name: "Precious Metals", desc: "Gold, silver and platinum prices.", preview: "Gold · Silver · Platinum" },
  { key: "fuel", icon: Fuel, name: "Fuel Prices", desc: "Petrol, diesel and LPG rates.", preview: "Petrol · Diesel · LPG" },
  { key: "market", icon: BarChart3, name: "Market", desc: "India's benchmark indices.", preview: "NIFTY 50 · SENSEX" },
  { key: "rbi", icon: Landmark, name: "RBI", desc: "Policy rates set by the Reserve Bank of India.", preview: "Repo Rate · Reverse Repo" },
  { key: "weather", icon: Cloud, name: "Weather", desc: "Temperature, rain and air quality.", preview: "Temperature · AQI · Rain" },
  { key: "tax", icon: FileText, name: "Tax", desc: "Income tax slabs, GST rates and due dates.", preview: "Income Tax · GST · Due dates" },
];

const SEARCH_INDEX = [
  { label: "Gold Price", type: "Metric", page: "metals", keywords: ["gold", "22k", "24k", "gold price"] },
  { label: "Silver Price", type: "Metric", page: "metals", keywords: ["silver"] },
  { label: "USD/INR", type: "Metric", page: "currency", keywords: ["usd", "dollar", "usd inr", "currency"] },
  { label: "NIFTY 50", type: "Metric", page: "market", keywords: ["nifty", "market", "sensex", "index"] },
  { label: "Petrol Price", type: "Metric", page: "fuel", keywords: ["petrol", "fuel"] },
  { label: "AQI", type: "Metric", page: "weather", keywords: ["aqi", "air quality"] },
  { label: "Weather", type: "Category", page: "weather", keywords: ["weather", "temperature", "rain"] },
  { label: "Repo Rate", type: "RBI Term", page: "rbi", keywords: ["repo", "repo rate", "rbi"] },
  { label: "Reverse Repo Rate", type: "RBI Term", page: "rbi", keywords: ["reverse repo"] },
  { label: "GST Rates", type: "Tax Term", page: "tax", keywords: ["gst", "gst rates"] },
  { label: "GST Return Dates", type: "Tax Term", page: "tax", keywords: ["gst return", "gst filing"] },
  { label: "Income Tax Slabs", type: "Tax Term", page: "tax", keywords: ["income tax", "tax slab"] },
  { label: "What is Inflation?", type: "Learning Topic", page: "ora", keywords: ["inflation", "learning"] },
  { label: "Fiscal Deficit", type: "Learning Topic", page: "ora", keywords: ["fiscal deficit", "budget"] },
  { label: "Ask Ora", type: "Page", page: "ora", keywords: ["ora", "chat", "assistant", "ask"] },
  { label: "Settings", type: "Page", page: "settings", keywords: ["settings", "theme", "preferences", "name"] },
];

/* ============================================================
   ORA — production architecture note

   The browser sends ONLY { role, content } message pairs to
   /api/ora/chat and renders whatever `reply` comes back. It has no
   system prompt, no data context, and no provider knowledge — all of
   that lives server-side only:
     lib/ora/context.ts        -> selects relevant categories, calls the
                                   real lib/data/services.ts (not a
                                   duplicated snapshot)
     lib/ora/rate-limit.ts     -> sanitizeConversation() + rate limiting
     lib/ora/system-prompt.ts  -> the safety rules and grounding data
     lib/ora/llm-provider.ts   -> the only place ANTHROPIC_API_KEY is read
   All proven by lib/ora/__stage6-verification.test.js (15/15 passing)
   in the full project deliverable.

   HONEST LIMITATION, stated plainly rather than worked around: a Claude
   artifact has no server runtime, so /api/ora/chat cannot actually exist
   here. Sending a message below will correctly hit that URL and
   correctly fail every time in this preview — that failure is the honest
   result of removing the browser-side Anthropic call, not a bug. See the
   error text in OraFloatingPanel's sendMessage for the full explanation
   shown in-app.
   ============================================================ */

const ORA_SUGGESTED_PROMPTS = [
  "Give me a simple morning economic briefing.",
  "What is today's USD/INR rate?",
  "What is the Repo Rate?",
  "Teach me how GST works.",
  "Why does gold price change?",
  "What is the difference between NIFTY and SENSEX?",
  "What does today's AQI mean?",
  "Why does fuel price change?",
  "Why does the rupee move?",
];


/* Stage 10 performance fix: previously `now` lived in the root
   component's state with a 30s interval, meaning every currently-active
   page re-rendered every 30 seconds even when it never displays a clock
   (Currency, Metals, Fuel, RBI, Weather, Settings all did this
   pointlessly). This hook lets only the 2 components that actually need
   a ticking clock (GeneralPage, and the dashboard's greeting block) own
   that state themselves — and since React only runs effects for mounted
   components, the interval doesn't even run while those pages aren't
   the active one, rather than just skipping a re-render for it. */
function useClock(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

function isoWeekNumber(d) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
}
function indianFinancialYear(d) {
  const y = d.getFullYear();
  return d.getMonth() >= 3 ? `FY ${y}–${(y + 1).toString().slice(-2)}` : `FY ${y - 1}–${y.toString().slice(-2)}`;
}
function financialQuarter(d) {
  const m = d.getMonth();
  if (m >= 3 && m <= 5) return "Q1";
  if (m >= 6 && m <= 8) return "Q2";
  if (m >= 9 && m <= 11) return "Q3";
  return "Q4";
}
function marketStatus(d) {
  const day = d.getDay();
  if (day === 0 || day === 6) return { open: false, label: "Market Closed · Weekend" };
  const mins = d.getHours() * 60 + d.getMinutes();
  const open = mins >= 9 * 60 + 15 && mins <= 15 * 60 + 30;
  return { open, label: open ? "Market Open" : "Market Closed" };
}
function greetingWord(d) {
  const h = d.getHours();
  if (h < 5) return "Good Night";
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  if (h < 21) return "Good Evening";
  return "Good Night";
}

/* ---------- Living O ---------- */
function LivingO({ state = "sun", size = 40, animate = true }) {
  const c = "var(--primary)";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={animate ? "living-o-breathe" : ""} role="img" aria-label={`Vidora — ${state} state`}>
      <circle cx="50" cy="50" r="34" fill="none" stroke={c} strokeWidth="9" />
      {state === "sun" && (
        <g stroke={c} strokeWidth="5" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1="50" y1="50" x2="50" y2="8" transform={`rotate(${deg} 50 50)`} opacity="0.85" />
          ))}
          <circle cx="50" cy="50" r="16" fill={c} />
        </g>
      )}
      {state === "morning" && (
        <g stroke={c} strokeWidth="5" strokeLinecap="round">
          {[20, 70, 110, 160, 200, 250, 290, 340].map((deg) => (
            <line key={deg} x1="50" y1="50" x2="50" y2="12" transform={`rotate(${deg} 50 50)`} opacity="0.7" />
          ))}
          <circle cx="50" cy="50" r="14" fill={c} opacity="0.9" />
        </g>
      )}
      {state === "cloud" && (
        <path d="M32 56c-6 0-10-5-10-10 0-5 4-9 9-10 1-6 6-11 13-11 6 0 11 4 13 9 5 0 9 4 9 9 0 6-5 10-11 10z" fill={c} />
      )}
      {state === "evening" && (
        <g>
          <circle cx="50" cy="50" r="15" fill={c} opacity="0.55" />
          <path d="M32 60c-6 0-10-4-10-9 0-4 3-8 8-9 1-5 5-9 11-9 5 0 9 3 11 8 4 0 8 3 8 8 0 5-4 9-9 9z" fill={c} />
        </g>
      )}
      {state === "moon" && (
        <path d="M60 26a26 26 0 1 0 0 48 22 22 0 0 1 0-48z" fill={c} />
      )}
      {state === "festival" && (
        <g fill={c}>
          <circle cx="50" cy="50" r="13" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <circle cx="50" cy="20" r="3.2" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

/**
 * Maps the actual local hour to a Living O state — restores the
 * approved "morning / day / evening / night" brand requirement, which
 * had silently regressed to always rendering "sun" regardless of time
 * when this file was split out from the original Stage 1 foundation.
 */
function livingOStateForHour(hour) {
  if (hour >= 5 && hour < 8) return "morning";
  if (hour >= 8 && hour < 17) return "sun";
  if (hour >= 17 && hour < 20) return "evening";
  return "moon";
}

/* ---------- Vidora wordmark (the approved logo) ----------
   "Vid" + the living sun standing in for the letter O + "ra",
   as one fused, single-colour lockup — not an icon placed next
   to text. Reuses LivingO's state machine for the O so a future
   stage can swap sun/cloud/rain/moon without touching this
   component's structure. */
function VidoraWordmark({ height = 20, sunState = "sun" }) {
  return (
    <span className="vidora-word" style={{ fontSize: height }} role="img" aria-label="Vidora">
      <span className="vidora-part" aria-hidden="true">Vid</span>
      <span className="vidora-o" aria-hidden="true">
        <LivingO state={sunState} size={height * 0.86} animate={false} />
      </span>
      <span className="vidora-part" aria-hidden="true">ra</span>
    </span>
  );
}

/* ---------- Status system (shared LIVE / DEMO / STALE / UNAVAILABLE / loading-preview) ---------- */
const STATUS_CONFIG = {
  live: { dot: "#22C55E", label: "Live", text: (u) => `Updated ${u}` },
  demo: { dot: "var(--warning)", label: "Demo", text: () => "Demonstration data — not verified" },
  stale: { dot: "var(--warning)", label: "Stale", text: (u) => `Latest available data from ${u}` },
  unavailable: { dot: "var(--error)", label: "Unavailable", text: () => "Data currently unavailable" },
};

function StatusLine({ status, updated, source }) {
  if (status === "loading") return <Skeleton w="80%" h={12} />;
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.demo;
  return (
    <div className="status-line">
      <span className="status-badge">
        <span className="status-dot" style={{ background: cfg.dot }} aria-hidden="true" />
        {cfg.label}
      </span>
      <span className="status-text">{cfg.text(updated)}</span>
      <span className="status-source">Source: {source || "Not yet connected"}</span>
    </div>
  );
}

function DemoBadge({ children = "DEMO" }) {
  return <span className="demo-badge">{children}</span>;
}
function TrendTag({ trend, change }) {
  const map = { up: { icon: "▲", cls: "trend-up" }, down: { icon: "▼", cls: "trend-down" }, flat: { icon: "—", cls: "trend-flat" } };
  const t = map[trend] || map.flat;
  return (
    <span className={`trend-tag ${t.cls}`}>
      <span aria-hidden="true">{t.icon}</span> {change}
    </span>
  );
}
function Skeleton({ w = "100%", h = 14 }) {
  return <div className="skeleton" style={{ width: w, height: h }} aria-hidden="true" />;
}

/* ---------- Category page building blocks ---------- */
function CategoryHeader({ icon: Icon, title, description, onBack }) {
  return (
    <div className="cat-header">
      <button className="crumb-btn" onClick={onBack}>
        <ChevronLeft size={14} /> Dashboard
      </button>
      <div className="cat-header-row">
        <span className="cat-icon-wrap cat-icon-lg"><Icon size={22} /></span>
        <div>
          <h1 className="type-display" style={{ fontSize: 28 }}>{title}</h1>
          <p className="type-body-lg" style={{ marginTop: 4 }}>{description}</p>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, unit, tag, trend, change, status, updated, source, size = "md" }) {
  if (status === "loading") {
    return (
      <div className={`card metric-card size-${size}`} aria-busy="true">
        <Skeleton w="50%" h={12} />
        <div style={{ height: 8 }} />
        <Skeleton w="70%" h={size === "lg" ? 34 : 24} />
        <div style={{ height: 8 }} />
        <Skeleton w="60%" h={11} />
      </div>
    );
  }
  if (status === "unavailable") {
    return (
      <div className={`card metric-card size-${size}`}>
        <div className="metric-top"><span className="metric-icon">{Icon && <Icon size={18} />}</span>{tag && <span className="unit-tag">{tag}</span>}</div>
        <div className="metric-label">{label}</div>
        <div className="unavailable-block">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{label} isn't available right now. Ora will update this shortly.</span>
        </div>
      </div>
    );
  }
  return (
    <div className={`card metric-card size-${size}`}>
      <div className="metric-top">
        <span className="metric-icon">{Icon && <Icon size={18} />}</span>
        {tag && <span className="unit-tag">{tag}</span>}
      </div>
      <div className="metric-label">{label}</div>
      <div className={`metric-value ${size === "lg" ? "metric-value-lg" : ""}`}>
        {value}
        {unit && <span className="metric-unit"> {unit}</span>}
      </div>
      {trend && <TrendTag trend={trend} change={change} />}
      <StatusLine status={status} updated={updated} source={source} />
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      <span className="info-value">{value}</span>
    </div>
  );
}

function ExplainBlock({ question, answer }) {
  return (
    <div className="explain-block">
      <div className="explain-q"><BookOpen size={15} aria-hidden="true" /> {question}</div>
      <p className="explain-a">{answer}</p>
    </div>
  );
}

function FutureArea({ items }) {
  return (
    <div className="future-area" role="status">
      <div className="future-empty-head">
        <span className="future-empty-icon" aria-hidden="true">✦</span>
        <span>Nothing here yet</span>
      </div>
      <p className="future-empty-sub">This section is intentionally empty — it's reserved for real data, not filled with placeholders. Arrives in a later stage:</p>
      <div className="future-chips">
        {items.map((i) => (
          <span key={i} className="future-chip">{i}</span>
        ))}
      </div>
    </div>
  );
}

function AskOraBlock({ prompt, onOpen }) {
  return (
    <div className="ora-block">
      <LivingO state="sun" size={30} animate={false} />
      <div style={{ flex: 1 }}>
        <div className="ora-prompt">&ldquo;{prompt}&rdquo;</div>
        <div className="ora-sub">Ora's full conversation experience arrives in Stage 6.</div>
      </div>
      <button className="btn btn-primary btn-sm" onClick={onOpen}>
        Ask Ora <ArrowRight size={13} />
      </button>
    </div>
  );
}

function RelatedInfo({ links, onNavigate }) {
  return (
    <div className="related-row">
      <span className="type-label" style={{ color: "var(--text-secondary)", fontWeight: 600 }}>Related:</span>
      {links.map((l) => (
        <button key={l.key} className="related-chip" onClick={() => onNavigate(l.key)}>
          {l.label} <ArrowRight size={12} />
        </button>
      ))}
    </div>
  );
}

function Eyebrow({ children }) {
  return <div className="type-label eyebrow">{children}</div>;
}

/* ============================================================
   Individual category pages
   ============================================================ */

function GeneralPage({ onNavigate, dataStatus }) {
  const now = useClock();
  const market = marketStatus(now);
  return (
    <div className="cat-page">
      <CategoryHeader icon={PAGE_ICONS.general} title="General Information" description="Everything that changes daily, in one place." onBack={() => onNavigate("dashboard")} />
      <div className="info-grid card">
        <InfoRow label="Date" value={now.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })} />
        <InfoRow label="Day" value={now.toLocaleDateString(undefined, { weekday: "long" })} />
        <InfoRow label="Current Time" value={now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })} />
        <InfoRow label="Week Number" value={`Week ${isoWeekNumber(now)}`} />
        <InfoRow label="Month" value={now.toLocaleDateString(undefined, { month: "long" })} />
        <InfoRow label="Quarter (Financial)" value={financialQuarter(now)} />
        <InfoRow label="Indian Financial Year" value={indianFinancialYear(now)} />
        <InfoRow label="Trading Day / Market Status" value={market.label} />
      </div>
      <ExplainBlock
        question="What is the Indian Financial Year?"
        answer="India's financial year runs from 1 April to 31 March, not January to December. It's used for tax filing, company accounts, and government budgets — so 'FY 2026–27' means the year starting April 2026."
      />
      <FutureArea items={["Holiday & trading calendar"]} />
      <AskOraBlock prompt="Ask Ora what today's financial year and quarter mean for tax planning" onOpen={() => onNavigate("ora")} />
      <RelatedInfo links={[{ key: "rbi", label: "RBI" }, { key: "tax", label: "Tax" }]} onNavigate={onNavigate} />
    </div>
  );
}

function CurrencyPage({ onNavigate, dataStatus }) {
  const pairs = [
    { code: "USD/INR", value: "83.12", trend: "flat", change: "0.00%", main: true },
    { code: "EUR/INR", value: "90.45", trend: "up", change: "+0.15%" },
    { code: "GBP/INR", value: "105.20", trend: "up", change: "+0.08%" },
    { code: "JPY/INR", value: "0.56", trend: "down", change: "-0.10%" },
    { code: "AED/INR", value: "22.63", trend: "flat", change: "0.00%" },
    { code: "SGD/INR", value: "61.80", trend: "up", change: "+0.05%" },
    { code: "CNY/INR", value: "11.48", trend: "down", change: "-0.06%" },
  ];
  const [main, ...rest] = pairs;
  return (
    <div className="cat-page">
      <CategoryHeader icon={PAGE_ICONS.currency} title="Currency" description="Exchange rates for major world currencies against the rupee." onBack={() => onNavigate("dashboard")} />
      <div className="hero-card">
        <MetricCard icon={Banknote} label={main.code} value={`₹${main.value}`} trend={main.trend} change={main.change} status={dataStatus} updated="5 min ago" source="Not yet connected" size="lg" />
      </div>
      <div className="metric-grid" style={{ marginTop: 14 }}>
        {rest.map((p) => (
          <MetricCard key={p.code} icon={Banknote} label={p.code} value={`₹${p.value}`} trend={p.trend} change={p.change} status={dataStatus} updated="5 min ago" source="Not yet connected" />
        ))}
      </div>
      <ExplainBlock question="What does an exchange rate mean?" answer="An exchange rate tells you how much of one currency you'd get for another — e.g. if USD/INR is ₹83.12, one US dollar is worth ₹83.12. When the rate rises, the rupee has weakened against that currency; when it falls, the rupee has strengthened." />
      <FutureArea items={["Historical rate charts", "Rate history"]} />
      <AskOraBlock prompt="Ask Ora why the rupee moved today" onOpen={() => onNavigate("ora")} />
      <RelatedInfo links={[{ key: "market", label: "Market" }, { key: "general", label: "General" }]} onNavigate={onNavigate} />
    </div>
  );
}

function MetalsPage({ onNavigate, dataStatus }) {
  return (
    <div className="cat-page">
      <CategoryHeader icon={PAGE_ICONS.metals} title="Precious Metals" description="Gold, silver and platinum — clearly labelled by purity and unit." onBack={() => onNavigate("dashboard")} />
      <div className="metric-grid metric-grid-2">
        <MetricCard icon={Coins} label="Gold" tag="24K · /gram" value="₹9,850" trend="up" change="₹25" status={dataStatus} updated="2 min ago" source="Not yet connected" size="lg" />
        <MetricCard icon={Coins} label="Gold" tag="22K · /gram" value="₹9,030" trend="up" change="₹23" status={dataStatus} updated="2 min ago" source="Not yet connected" size="lg" />
      </div>
      <div className="metric-grid" style={{ marginTop: 14 }}>
        <MetricCard icon={Coins} label="Silver" tag="/gram" value="₹118" trend="flat" change="₹0" status={dataStatus} updated="6 min ago" source="Not yet connected" />
        <MetricCard icon={Coins} label="Silver" tag="/kilogram" value="₹1,18,000" trend="flat" change="₹0" status={dataStatus} updated="6 min ago" source="Not yet connected" />
        <MetricCard icon={Coins} label="Platinum" tag="/gram" value="₹3,400" trend="down" change="-₹12" status={dataStatus} updated="9 min ago" source="Not yet connected" />
      </div>
      <ExplainBlock question="What does 22K vs 24K gold mean?" answer="24K gold is about 99.9% pure and is mainly used for investment or coins because pure gold is soft. 22K gold is about 91.6% pure, mixed with a small amount of other metals for strength, and is the most common purity used for jewellery in India." />
      <FutureArea items={["Historical charts", "Price comparison", "Weekly movement"]} />
      <AskOraBlock prompt="Ask Ora why gold prices are moving today" onOpen={() => onNavigate("ora")} />
      <RelatedInfo links={[{ key: "currency", label: "Currency" }, { key: "general", label: "General" }]} onNavigate={onNavigate} />
    </div>
  );
}

function FuelPage({ onNavigate, dataStatus }) {
  return (
    <div className="cat-page">
      <CategoryHeader icon={PAGE_ICONS.fuel} title="Fuel Prices" description="Petrol, diesel and LPG — one illustrative figure for now." onBack={() => onNavigate("dashboard")} />
      <div className="note-box" style={{ marginBottom: 16 }}>
        <MapPin size={14} style={{ display: "inline", marginRight: 6, verticalAlign: -2 }} />
        Fuel prices vary by state and city in India because of local taxes. The values below
        are a single demo figure — state/city-specific pricing is prepared for a later stage.
      </div>
      <div className="metric-grid">
        <MetricCard icon={Fuel} label="Petrol" tag="/litre" value="₹100.75" trend="flat" change="No change" status={dataStatus} updated="Today" source="Not yet connected" size="lg" />
        <MetricCard icon={Fuel} label="Diesel" tag="/litre" value="₹89.62" trend="flat" change="No change" status={dataStatus} updated="Today" source="Not yet connected" size="lg" />
        <MetricCard icon={Flame} label="LPG Cylinder" tag="/cylinder (14.2 kg)" value="₹803" trend="down" change="-₹12" status={dataStatus} updated="This week" source="Not yet connected" size="lg" />
      </div>
      <ExplainBlock question="Why can fuel prices change?" answer="Fuel prices move with global crude oil prices, the rupee's exchange rate (since crude is bought in dollars), refining costs, and central and state taxes — which is also why prices differ from state to state within India." />
      <FutureArea items={["State-wise comparison", "Price history"]} />
      <AskOraBlock prompt="Ask Ora why petrol prices changed today" onOpen={() => onNavigate("ora")} />
      <RelatedInfo links={[{ key: "currency", label: "Currency" }, { key: "general", label: "General" }]} onNavigate={onNavigate} />
    </div>
  );
}

function MarketPage({ onNavigate, dataStatus }) {
  const now = useClock();
  const market = marketStatus(now);
  return (
    <div className="cat-page">
      <CategoryHeader icon={PAGE_ICONS.market} title="Market" description="India's benchmark indices, at a glance." onBack={() => onNavigate("dashboard")} />
      <span className={`market-pill ${market.open ? "market-open" : "market-closed"}`} style={{ marginBottom: 14, display: "inline-flex" }}>
        <span aria-hidden="true">{market.open ? "●" : "○"}</span> {market.label}
      </span>
      <div className="metric-grid metric-grid-2">
        <MetricCard icon={TrendingUp} label="NIFTY 50" value="24,812" trend="up" change="+103 pts (+0.42%)" status={dataStatus} updated="1 min ago" source="Not yet connected" size="lg" />
        <MetricCard icon={TrendingUp} label="SENSEX" value="81,540" trend="up" change="+309 pts (+0.38%)" status={dataStatus} updated="1 min ago" source="Not yet connected" size="lg" />
      </div>
      <ExplainBlock question="What is NIFTY 50?" answer="NIFTY 50 tracks the 50 largest, most-traded companies listed on the National Stock Exchange (NSE). It's used as a quick snapshot of how India's stock market is doing overall." />
      <ExplainBlock question="What is SENSEX?" answer="SENSEX tracks 30 large, established companies on the Bombay Stock Exchange (BSE). Like NIFTY, it's a barometer of market sentiment rather than a prediction of any single stock." />
      <FutureArea items={["Top gainers", "Top losers", "Sector performance", "Historical charts"]} />
      <AskOraBlock prompt="Ask Ora what today's market movement means" onOpen={() => onNavigate("ora")} />
      <RelatedInfo links={[{ key: "currency", label: "Currency" }, { key: "rbi", label: "RBI" }]} onNavigate={onNavigate} />
    </div>
  );
}

function RbiPage({ onNavigate, dataStatus }) {
  return (
    <div className="cat-page">
      <CategoryHeader icon={PAGE_ICONS.rbi} title="RBI" description="Key policy rates set by the Reserve Bank of India." onBack={() => onNavigate("dashboard")} />
      <div className="metric-grid metric-grid-2">
        <MetricCard icon={Landmark} label="Repo Rate" value="6.50%" status={dataStatus} updated="—" source="Not yet connected" size="lg" />
        <MetricCard icon={Landmark} label="Reverse Repo Rate" value="3.35%" status={dataStatus} updated="—" source="Not yet connected" size="lg" />
      </div>
      <div className="note-box" style={{ marginTop: 14 }}>
        The last-changed date for each rate will only be shown once it's verified against an
        official RBI source — Vidora doesn't guess or invent policy-change dates.
      </div>
      <ExplainBlock question="What is the Repo Rate?" answer="The Repo Rate is the interest rate at which the RBI lends money to commercial banks. It's one of the RBI's main tools for managing inflation and growth." />
      <ExplainBlock question="How does it affect borrowing and the economy?" answer="When the Repo Rate rises, banks' own borrowing gets costlier, so loans to individuals and businesses (home loans, business credit) tend to get costlier too — which usually cools spending and inflation. When it falls, borrowing tends to get cheaper." />
      <FutureArea items={["Policy timeline", "MPC meetings", "CRR & SLR"]} />
      <AskOraBlock prompt="Ask Ora what the Repo Rate means for me" onOpen={() => onNavigate("ora")} />
      <RelatedInfo links={[{ key: "market", label: "Market" }, { key: "tax", label: "Tax" }]} onNavigate={onNavigate} />
    </div>
  );
}

function WeatherPage({ onNavigate, dataStatus }) {
  return (
    <div className="cat-page">
      <CategoryHeader icon={PAGE_ICONS.weather} title="Weather" description="Today's conditions, separated clearly from air quality." onBack={() => onNavigate("dashboard")} />
      <div className="note-box" style={{ marginBottom: 16 }}>
        <MapPin size={14} style={{ display: "inline", marginRight: 6, verticalAlign: -2 }} />
        Showing a demo location (Chennai, Tamil Nadu). Vidora won't request your location
        without asking — live location support arrives in a later stage.
      </div>
      <Eyebrow>Weather</Eyebrow>
      <div className="metric-grid" style={{ marginTop: 10, marginBottom: 20 }}>
        <MetricCard icon={Thermometer} label="Temperature" value="31°C" status={dataStatus} updated="18 min ago" source="Not yet connected" />
        <MetricCard icon={Thermometer} label="Feels Like" value="33°C" status={dataStatus} updated="18 min ago" source="Not yet connected" />
        <MetricCard icon={Droplets} label="Humidity" value="68%" status={dataStatus} updated="18 min ago" source="Not yet connected" />
        <MetricCard icon={Wind} label="Wind Speed" value="14 km/h" status={dataStatus} updated="18 min ago" source="Not yet connected" />
        <MetricCard icon={CloudRain} label="Rain Probability" value="40%" tag="after 4 PM" status={dataStatus} updated="18 min ago" source="Not yet connected" />
      </div>
      <Eyebrow>Air Quality</Eyebrow>
      <div className="hero-card" style={{ marginTop: 10 }}>
        <MetricCard icon={Gauge} label="AQI" value="92" tag="Moderate" trend="down" change="-8 pts" status={dataStatus} updated="22 min ago" source="Not yet connected" size="lg" />
      </div>
      <ExplainBlock question="What does AQI mean?" answer="The Air Quality Index (AQI) summarises how polluted the air is on a 0–500 scale. Roughly: 0–50 Good, 51–100 Satisfactory, 101–200 Moderate, 201–300 Poor, 301+ Severe. Lower is better." />
      <ExplainBlock question="How should I understand today's weather?" answer="Temperature tells you the air reading, but 'Feels Like' accounts for humidity and wind — that's usually the more useful number for deciding what to wear or whether to step out." />
      <FutureArea items={["Hourly forecast", "Daily forecast"]} />
      <AskOraBlock prompt="Ask Ora how today's weather might affect my commute" onOpen={() => onNavigate("ora")} />
      <RelatedInfo links={[{ key: "general", label: "General" }]} onNavigate={onNavigate} />
    </div>
  );
}

function TaxPage({ onNavigate, dataStatus }) {
  const now = new Date(); // no ticking needed — financial year changes once a year, not every 30s
  const [reminderSet, setReminderSet] = useState(false);
  return (
    <div className="cat-page">
      <CategoryHeader icon={PAGE_ICONS.tax} title="Tax" description="Income tax, GST, and important dates — kept clearly separated." onBack={() => onNavigate("dashboard")} />

      <Eyebrow>Income Tax — {indianFinancialYear(now)}</Eyebrow>
      <div className="card" style={{ marginTop: 10, marginBottom: 20 }}>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 10px" }}>
          Both the old and new tax regimes exist side by side; slabs differ by regime and are
          set annually in the Union Budget.
        </p>
        <StatusLine status="demo" updated="" source="Not yet connected — illustrative only" />
      </div>

      <Eyebrow>GST — Common Rate Categories</Eyebrow>
      <div className="metric-grid" style={{ marginTop: 10, marginBottom: 20 }}>
        {["0%", "5%", "12%", "18%", "28%"].map((r) => (
          <MetricCard key={r} icon={Receipt} label="GST Slab" value={r} status="demo" updated="" source="Educational reference" />
        ))}
      </div>

      <Eyebrow>Important Dates</Eyebrow>
      <div className="card" style={{ marginTop: 10, marginBottom: 20 }}>
        <InfoRow label="ITR Filing" value="Typically around 31 July for most individual taxpayers — exact date not yet verified for this year" />
        <InfoRow label="GST Returns" value="Monthly/quarterly per GSTR schedule — exact dates not yet verified" />
        <div style={{ marginTop: 12 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setReminderSet(true)} disabled={reminderSet}>
            <BellRing size={13} /> {reminderSet ? "Reminder requested" : "Set Reminder"}
          </button>
          {reminderSet && (
            <p style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 8 }}>
              Noted — the notification system that delivers this arrives in a later stage.
            </p>
          )}
        </div>
      </div>

      <ExplainBlock question="What's the difference between GST and Income Tax?" answer="Income Tax is charged on what you earn. GST (Goods and Services Tax) is charged on what you buy or consume, and is usually already included in the price you pay." />

      <div className="disclaimer-box">
        Vidora provides general information for awareness and education. Verify important tax
        information with official government sources or a qualified professional.
      </div>

      <FutureArea items={["Reminder notifications", "State-specific tax notes"]} />
      <AskOraBlock prompt="Ask Ora to explain GST simply" onOpen={() => onNavigate("ora")} />
      <RelatedInfo links={[{ key: "rbi", label: "RBI" }, { key: "general", label: "General" }]} onNavigate={onNavigate} />
    </div>
  );
}

/* ---------- Dashboard pieces (Stage 2, unchanged) ---------- */
function SnapshotCard({ data, status, onOpen }) {
  const Icon = data.icon;
  if (status === "loading") {
    return (
      <div className="card snap-card" aria-busy="true">
        <div className="card-top"><span className="card-icon"><Icon size={20} /></span><DemoBadge /></div>
        <Skeleton w="70%" h={13} /><div style={{ height: 8 }} /><Skeleton w="55%" h={26} /><div style={{ height: 8 }} /><Skeleton w="40%" h={12} />
      </div>
    );
  }
  if (status === "unavailable") {
    return (
      <div className="card snap-card">
        <div className="card-top"><span className="card-icon"><Icon size={20} /></span><DemoBadge /></div>
        <div className="snap-name">{data.name}</div>
        <div className="unavailable-block"><AlertCircle size={16} /><span>Today's {data.name.toLowerCase()} isn't available yet. Ora will update this shortly.</span></div>
      </div>
    );
  }
  return (
    <div className="card snap-card">
      <div className="card-top">
        <span className="card-icon"><Icon size={20} /></span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span className="status-badge"><span className="status-dot" style={{ background: STATUS_CONFIG[status]?.dot }} />{STATUS_CONFIG[status]?.label}</span>
          <DemoBadge />
        </div>
      </div>
      <div className="snap-name">{data.name}</div>
      <div className="card-metric">{data.value}</div>
      <TrendTag trend={data.trend} change={data.change} />
      <div className="card-updated">{status === "stale" ? "Showing last known value · " : "Updated "}{data.updated} · Source not yet connected</div>
      <button className="card-link" onClick={onOpen}>View details <ArrowRight size={13} /></button>
    </div>
  );
}
function CategoryCard({ cat, onOpen }) {
  const Icon = cat.icon;
  return (
    <div className="card cat-card">
      <div className="cat-top"><span className="cat-icon-wrap"><Icon size={18} /></span><span className="cat-name">{cat.name}</span></div>
      <p className="cat-desc">{cat.desc}</p>
      <div className="cat-preview">{cat.preview}</div>
      <button className="card-link" onClick={() => onOpen(cat.key)}>Open <ArrowRight size={13} /></button>
    </div>
  );
}
function GlobalSearch({ onNavigate }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return SEARCH_INDEX.filter((item) => item.label.toLowerCase().includes(q) || item.keywords.some((k) => k.includes(q))).slice(0, 6);
  }, [query]);
  return (
    <div className="search-wrap">
      <div className="search-box">
        <SearchIcon size={18} aria-hidden="true" />
        <input ref={inputRef} type="text" value={query} placeholder="Search Gold, Repo Rate, GST, AQI…" aria-label="Search Vidora" role="combobox" aria-expanded={open && query.trim().length > 0} aria-controls="search-results"
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => { if (e.key === "Escape") { setQuery(""); setOpen(false); inputRef.current?.blur(); } }} />
        {query && <button className="search-clear" aria-label="Clear search" onClick={() => setQuery("")}><X size={15} /></button>}
      </div>
      {open && query.trim() && (
        <div id="search-results" className="search-results" role="listbox" aria-label="Search results">
          {results.length === 0 ? (
            <div className="search-empty">No matches for &ldquo;{query}&rdquo;. Try <em>gold</em>, <em>repo</em>, <em>gst</em>, or <em>aqi</em>.</div>
          ) : (
            results.map((r) => (
              <button key={r.label} className="search-result" role="option" onClick={() => { onNavigate(r.page); setQuery(""); setOpen(false); }}>
                <span>{r.label}</span><span className="result-type">{r.type}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
/**
 * Shared with OraFloatingPanel — one client-side call pattern, not two.
 * Sends only { role, content } pairs plus the (optional, sanitized
 * server-side) userName — exactly the real /api/ora/chat contract, same
 * as components/OraChat.tsx.
 */
async function askOra(messages, userName) {
  const res = await fetch("/api/ora/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, userName }),
  });
  const data = await res.json().catch(() => null);
  if (!data || typeof data.reply !== "string") throw new Error("no-server-in-this-preview");
  return data.reply;
}

const ORA_SANDBOX_EXPLANATION =
  "This correctly calls the real production endpoint (/api/ora/chat) — but this preview sandbox has no server to run it, so there's nothing to respond here. That's expected in this environment, not a bug.";

function MorningBrief({ name }) {
  const [status, setStatus] = useState("loading"); // loading | done | error
  const [content, setContent] = useState(null);
  const firedRef = useRef(false);

  async function generate() {
    setStatus("loading");
    try {
      const reply = await askOra([{ role: "user", content: "Give me today's morning brief." }], name);
      setContent(reply);
      setStatus("done");
    } catch (e) {
      setStatus("error");
    }
  }

  useEffect(() => {
    // Auto-generate once per session, not on every re-render/navigation
    // back to the dashboard — avoids redundant LLM calls for an
    // identical brief within the same visit.
    if (firedRef.current) return;
    firedRef.current = true;
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="card brief-card">
      <div className="brief-head">
        <Eyebrow>Morning Brief · By Ora</Eyebrow>
        {status !== "loading" && (
          <button className="brief-refresh" onClick={generate} aria-label="Refresh morning brief">
            <RefreshCw size={13} />
          </button>
        )}
      </div>

      {status === "loading" && (
        <div className="brief-skeleton" aria-busy="true">
          <Skeleton w="92%" h={12} />
          <Skeleton w="78%" h={12} />
          <Skeleton w="85%" h={12} />
        </div>
      )}

      {status === "error" && (
        <div className="brief-error">
          <AlertCircle size={14} />
          <span>{ORA_SANDBOX_EXPLANATION}</span>
          <button className="btn btn-text btn-sm" onClick={generate}>
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      {status === "done" && (
        <div className="brief-content" aria-live="polite">
          {content}
        </div>
      )}
    </div>
  );
}
function SettingsPage({ theme, setTheme, name, setName }) {
  return (
    <div className="cat-page">
      <div className="settings-hero-card">
        <span className="cat-icon-wrap cat-icon-lg" style={{ marginBottom: 12 }}><SettingsIcon size={20} /></span>
        <h1 className="type-display" style={{ fontSize: 26 }}>Settings</h1>
        <p className="type-body-lg" style={{ marginBottom: 24 }}>V1 personalization is device-local only (spec decision #17).</p>
        <div className="settings-row">
          <label htmlFor="name-input" className="type-label">First name</label>
          <input id="name-input" className="text-input" value={name} maxLength={25} onChange={(e) => setName(e.target.value.replace(/[^a-zA-Z' -]/g, ""))} />
        </div>
        <div className="settings-row">
          <span className="type-label">Theme</span>
          <div className="btn-row">
            <button className={`btn btn-secondary ${theme === "light" ? "btn-active" : ""}`} onClick={() => setTheme("light")}><Sun size={14} /> Light</button>
            <button className={`btn btn-secondary ${theme === "dark" ? "btn-active" : ""}`} onClick={() => setTheme("dark")}><Moon size={14} /> Dark</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Ora — floating panel (production logic, sandbox transport) ---------- */
function OraTypingDots() {
  return (
    <div className="ora-fp-typing" aria-label="Ora is typing">
      <span /><span /><span />
    </div>
  );
}

function OraFloatingPanel({ open, onOpen, onClose, name }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFailedMessages, setLastFailedMessages] = useState(null);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 50); }, [open]);
  useEffect(() => { scrollRef.current?.scrollTo?.({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, loading]);

  // Real focus trap, not just Escape-to-close: aria-modal="true" is a
  // promise to assistive tech that focus stays inside this dialog while
  // it's open. Without this, Tab/Shift+Tab could silently walk focus out
  // into the dashboard behind it — technically reachable, invisible
  // context switch, exactly the kind of thing a screen-reader user would
  // hit and a sighted mouse-user never would.
  function handleTabTrap(e) {
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusables = panelRef.current.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setError(null);
    setLastFailedMessages(null);
    // Only { role, content } pairs leave the browser — no system prompt,
    // no data context, no provider selection. All of that now correctly
    // lives server-side only, exactly like components/OraChat.tsx.
    const nextMessages = [...messages, { role: "user", content: trimmed }].slice(-20);
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      // Reuses the exact same helper MorningBrief uses — one send path,
      // not two independently-maintained copies — so name personalization
      // and error handling can't silently drift out of sync between them.
      const reply = await askOra(nextMessages, name);
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (e) {
      // Stage 11 QA finding, fixed: previously the failed message was
      // simply lost (input was already cleared above), forcing a full
      // retype to retry. Now the exact attempted conversation state is
      // kept so Retry can resend it verbatim.
      setLastFailedMessages(nextMessages);
      // This will ALWAYS land here in this preview, deterministically —
      // not intermittently, not "sometimes." A Claude artifact has no
      // server runtime, so /api/ora/chat cannot exist to answer this
      // request here. That's not a bug in this code; it's the honest
      // result of correctly removing the browser-side Anthropic call.
      // The same request succeeds once OraChat.tsx + route.ts are run as
      // an actual deployed Next.js app with ANTHROPIC_API_KEY configured.
      setError(ORA_SANDBOX_EXPLANATION);
    } finally {
      setLoading(false);
    }
  }

  async function retryLastMessage() {
    if (!lastFailedMessages || loading) return;
    setError(null);
    setLoading(true);
    try {
      const reply = await askOra(lastFailedMessages, name);
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      setLastFailedMessages(null);
    } catch (e) {
      setError(ORA_SANDBOX_EXPLANATION);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <button className="ora-fp-fab" onClick={onOpen} aria-label="Open Ora, Vidora's AI assistant" aria-haspopup="dialog" aria-expanded={open}>
          <LivingO state="sun" size={30} />
        </button>
      )}

      {open && (
        <div ref={panelRef} className="ora-fp-panel" role="dialog" aria-modal="true" aria-label="Ora chat" onKeyDown={(e) => { if (e.key === "Escape") onClose(); else handleTabTrap(e); }}>
          <div className="ora-fp-header">
            <LivingO state="sun" size={24} animate={false} />
            <div>
              <div className="ora-fp-title">Ora</div>
              <div className="ora-fp-subtitle">Vidora's morning assistant</div>
            </div>
            <button className="ora-fp-close" onClick={onClose} aria-label="Close Ora"><X size={16} /></button>
          </div>

          <div className="ora-fp-body" ref={scrollRef} aria-live="polite">
            {messages.length === 0 && (
              <div className="ora-fp-welcome">
                <LivingO size={36} />
                <p>Ask me about currency, gold, fuel, RBI rates, weather, AQI, tax, or the markets — in plain language.</p>
                <div className="ora-fp-chips">
                  {ORA_SUGGESTED_PROMPTS.slice(0, 6).map((p) => (
                    <button key={p} className="ora-fp-chip" onClick={() => sendMessage(p)}>{p}</button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`ora-fp-msg-row ${m.role}`}>
                {m.role === "assistant" && <span className="ora-fp-avatar"><LivingO size={20} animate={false} /></span>}
                <div className="ora-fp-bubble">{m.content}</div>
              </div>
            ))}
            {loading && (
              <div className="ora-fp-msg-row assistant">
                <span className="ora-fp-avatar"><LivingO size={20} animate={false} /></span>
                <OraTypingDots />
              </div>
            )}
            {error && (
              <div className="ora-fp-error">
                <AlertCircle size={15} />
                <span>{error}</span>
                {lastFailedMessages && (
                  <button className="ora-fp-retry" onClick={retryLastMessage} disabled={loading} aria-label="Retry sending your last message">
                    <RefreshCw size={12} /> Retry
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="ora-fp-input-row">
            <input
              ref={inputRef}
              className="ora-fp-input"
              type="text"
              placeholder="Ask Ora anything about Vidora…"
              value={input}
              maxLength={2000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") sendMessage(input); }}
              aria-label="Message Ora"
            />
            <button className="ora-fp-send" onClick={() => sendMessage(input)} disabled={loading || !input.trim()} aria-label="Send message">
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function DashboardGreeting({ name }) {
  const now = useClock();
  const trimmedName = name.trim();
  const market = marketStatus(now);
  return (
    <div className="section greeting-block">
      <div>
        <p className="greeting-word">{greetingWord(now)},</p>
        <h1 className="greeting-name">{trimmedName || "there"}</h1>
        <p className="type-body-lg" style={{ marginTop: 6 }}>Let's start your day smarter.</p>
      </div>
      <div className="datetime-card">
        <div className="datetime-row"><span>{now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div>
        <div className="datetime-row"><span>{now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}</span><span>Week {isoWeekNumber(now)}</span></div>
        <div className="datetime-row"><span>{financialQuarter(now)}</span><span>{indianFinancialYear(now)}</span></div>
        <span className={`market-pill ${market.open ? "market-open" : "market-closed"}`}>
          <span aria-hidden="true">{market.open ? "●" : "○"}</span> {market.label}
        </span>
      </div>
    </div>
  );
}

/* ---------- App ---------- */
export default function VidoraStage3() {
  const [theme, setTheme] = useState("light");
  const [name, setName] = useState("Shaheera");
  const [page, setPage] = useState("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [dataStatus, setDataStatus] = useState("demo");
  const [reducedMotionSim, setReducedMotionSim] = useState(false);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [oraOpen, setOraOpen] = useState(false);
  // Computed once per load, not on a ticking interval — the Living O
  // should reflect the time of day you opened Vidora without
  // reintroducing the root-level re-render-every-30s problem Stage 10
  // deliberately removed. Ora's own avatar stays a constant friendly
  // "sun" face elsewhere in this file — this is specifically the brand
  // wordmark's clock-aware state, not Ora's persona.
  const [brandHour] = useState(() => new Date().getHours());
  const brandOState = livingOStateForHour(brandHour);
  const mainRef = useRef(null);

  useEffect(() => {
    function applyResponsiveSidebar() {
      const w = window.innerWidth;
      if (w >= 768 && w < 1024) setCollapsed(true);
      else if (w >= 1024) setCollapsed(false);
    }
    applyResponsiveSidebar();
    window.addEventListener("resize", applyResponsiveSidebar);
    return () => window.removeEventListener("resize", applyResponsiveSidebar);
  }, []);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReducedMotion(mq.matches);
    const handler = (e) => setSystemReducedMotion(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);
  useEffect(() => { mainRef.current?.scrollTo?.(0, 0); }, [page]);

  const reducedMotion = systemReducedMotion || reducedMotionSim;
  const vars = TOKENS[theme];
  const rootStyle = Object.fromEntries(Object.entries(vars));

  function navigate(key) {
    if (key === "ora") { setOraOpen(true); setMobileNavOpen(false); return; }
    setPage(key);
    setMobileNavOpen(false);
  }

  return (
    <div className={`vidora-root ${reducedMotion ? "reduced-motion" : ""}`} style={rootStyle} data-theme={theme}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');
        .vidora-root { --font-display:'Plus Jakarta Sans','Inter',sans-serif; --font-body:'Inter',sans-serif;
          background: var(--bg); color: var(--text-primary); font-family: var(--font-body);
          min-height: 740px; border-radius: 16px; border: 1px solid var(--border); overflow: hidden;
          transition: background 300ms ease, color 300ms ease; }
        .vidora-root * { box-sizing: border-box; }
        .vidora-root :focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; border-radius: 6px; }
        .reduced-motion *, .reduced-motion *::before, .reduced-motion *::after { animation: none !important; transition: none !important; }
        .skip-to-content { position: absolute; left: -999px; top: 8px; z-index: 100; background: var(--surface);
          color: var(--text-primary); padding: 8px 14px; border-radius: 8px; border: 1px solid var(--border); }
        .skip-to-content:focus { left: 8px; }
        .living-o-breathe { animation: breathe 3.2s ease-in-out infinite; }
        @keyframes breathe { 0%,100%{transform:scale(1);} 50%{transform:scale(1.06);} }

        .shell { display: flex; min-height: 740px; }
        .sidebar { width: 220px; background: var(--surface); border-right: 1px solid var(--border); display: flex;
          flex-direction: column; padding: 16px 10px; flex-shrink: 0; transition: width 220ms ease; gap: 2px; }
        .sidebar[data-collapsed="true"] { width: 72px; }
        .sidebar-brand { display: flex; align-items: center; gap: 8px; padding: 6px 8px 16px; }
        .vidora-word { display: inline-flex; align-items: center; font-family: var(--font-display); font-weight: 800;
          color: var(--primary); letter-spacing: 0.2px; white-space: nowrap; line-height: 1; }
        .vidora-part { display: inline-block; }
        .vidora-o { display: inline-flex; align-items: center; margin: 0 1px; transform: translateY(1px); }
        .nav-btn { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 10px; border-radius: 10px;
          background: transparent; border: none; color: var(--text-secondary); cursor: pointer; font-size: 14px;
          font-weight: 500; text-align: left; min-height: 44px; }
        .nav-btn:hover { background: var(--surface-2); color: var(--text-primary); }
        .nav-btn[data-active="true"] { background: var(--surface-2); color: var(--primary); font-weight: 700; }
        .nav-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sidebar[data-collapsed="true"] .nav-label, .sidebar[data-collapsed="true"] .vidora-part { display: none; }
        .collapse-btn { margin-top: auto; display: flex; align-items: center; justify-content: center; gap: 6px;
          border: 1px solid var(--border); background: var(--surface); color: var(--text-secondary); border-radius: 10px;
          padding: 8px; cursor: pointer; font-size: 12px; min-height: 40px; }
        .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.35); z-index: 35; display: none; }

        .main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
        .topbar { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px;
          border-bottom: 1px solid var(--border); background: var(--surface); gap: 10px; flex-wrap: wrap; }
        .topbar-left { display: flex; align-items: center; gap: 10px; }
        .hamburger { display: none; }
        .icon-btn { width: 38px; height: 38px; min-width: 38px; border-radius: 10px; border: 1px solid var(--border);
          background: var(--surface); color: var(--text-primary); display: flex; align-items: center; justify-content: center; cursor: pointer; }
        .icon-btn:hover { background: var(--surface-2); }
        .dev-toolbar { display: flex; gap: 8px; align-items: center; font-size: 12px; color: var(--text-secondary); flex-wrap: wrap; }
        .dev-toolbar select, .dev-toolbar button { font-size: 12px; padding: 5px 8px; border-radius: 8px; border: 1px solid var(--border);
          background: var(--surface); color: var(--text-primary); }

        .content { padding: 24px 24px 60px; overflow-y: auto; max-width: 1400px; }
        .section { margin-bottom: 36px; }
        .cat-page { max-width: 1160px; }
        .type-display { font-family: var(--font-display); font-weight: 800; font-size: 34px; margin: 0; line-height: 1.15; }
        .type-body-lg { font-size: 16px; color: var(--text-secondary); margin: 8px 0 0; max-width: 640px; }
        .type-label.eyebrow { font-weight: 700; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--primary); margin: 0; }
        .type-label { font-weight: 600; font-size: 12px; color: var(--text-secondary); }

        .greeting-block { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 14px; }
        .greeting-word { font-size: 15px; color: var(--text-secondary); margin: 0 0 2px; }
        .greeting-name { font-family: var(--font-display); font-weight: 800; font-size: 40px; margin: 0; line-height: 1.1; }
        .datetime-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 12px 16px;
          font-size: 13px; color: var(--text-secondary); display: flex; flex-direction: column; gap: 4px; min-width: 220px; }
        .datetime-row { display: flex; justify-content: space-between; gap: 16px; }
        .market-pill { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 12px; padding: 3px 10px;
          border-radius: 999px; width: fit-content; margin-top: 4px; }
        .market-open { color: var(--success-text); background: rgba(22,163,74,0.12); }
        .market-closed { color: var(--text-secondary); background: var(--surface-2); }

        .brief-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 18px; }
        .brief-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .brief-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; font-size: 14px; }
        .brief-learning { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border); font-size: 14px; }

        .demo-badge { font-size: 10px; font-weight: 700; letter-spacing: 0.5px; color: var(--warning-text); border: 1px solid var(--warning-text);
          padding: 2px 6px; border-radius: 6px; white-space: nowrap; }

        .search-wrap { position: relative; max-width: 480px; }
        .search-box { display: flex; align-items: center; gap: 8px; background: var(--surface); border: 1px solid var(--border);
          border-radius: 999px; padding: 10px 16px; color: var(--text-secondary); }
        .search-box input { border: none; outline: none; background: transparent; flex: 1; color: var(--text-primary); font-size: 14px; min-height: 24px; }
        .search-clear { background: none; border: none; color: var(--text-secondary); cursor: pointer; display: flex; }
        .search-results { position: absolute; top: calc(100% + 6px); left: 0; right: 0; background: var(--surface); border: 1px solid var(--border);
          border-radius: 12px; padding: 6px; z-index: 30; box-shadow: 0 8px 24px rgba(0,0,0,0.12); max-height: 260px; overflow-y: auto; }
        .search-result { display: flex; justify-content: space-between; width: 100%; padding: 10px 10px; border-radius: 8px; background: none;
          border: none; cursor: pointer; text-align: left; color: var(--text-primary); font-size: 14px; min-height: 40px; }
        .search-result:hover, .search-result:focus-visible { background: var(--surface-2); }
        .result-type { font-size: 11px; color: var(--text-secondary); }
        .search-empty { padding: 14px; font-size: 13px; color: var(--text-secondary); }

        .snap-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; }
        .cat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        .metric-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
        .metric-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); max-width: 960px; }
        .hero-card { max-width: 420px; }
        .card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 16px; box-shadow: 0 1px 2px rgba(0,0,0,0.03); }
        .card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
        .card-icon { display: inline-flex; color: var(--primary); }
        .snap-name { font-size: 13px; color: var(--text-secondary); margin-bottom: 4px; }
        .card-metric { font-family: var(--font-display); font-weight: 700; font-size: 24px; font-variant-numeric: tabular-nums; margin-bottom: 4px; }
        .trend-tag { font-size: 12px; font-weight: 700; display: inline-flex; gap: 4px; align-items: center; margin-top: 2px; }
        .trend-up { color: var(--success-text); } .trend-down { color: var(--error-text); } .trend-flat { color: var(--text-secondary); }
        .card-updated { color: var(--text-secondary); font-size: 11px; margin-top: 8px; }
        .card-link { color: var(--primary); font-size: 13px; font-weight: 700; margin-top: 10px; display: inline-flex; align-items: center;
          gap: 4px; background: none; border: none; cursor: pointer; padding: 4px 0; min-height: 32px; }
        .status-badge { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--text-secondary); }
        .status-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
        .status-line { display: flex; flex-direction: column; gap: 2px; margin-top: 8px; font-size: 11px; color: var(--text-secondary); }
        .status-text { }
        .status-source { opacity: 0.85; }
        .unavailable-block { display: flex; gap: 8px; align-items: flex-start; font-size: 12px; color: var(--text-secondary);
          background: var(--surface-2); border-radius: 10px; padding: 10px; margin: 6px 0 4px; }
        .skeleton { position: relative; overflow: hidden; background: var(--surface-2); border-radius: 6px; }
        .skeleton::after { content: ""; position: absolute; inset: 0;
          background: linear-gradient(90deg, transparent, var(--border), transparent);
          transform: translateX(-100%); animation: shimmer 1.4s infinite; }
        @keyframes shimmer { 100% { transform: translateX(100%); } }

        .cat-top { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
        .cat-icon-wrap { width: 34px; height: 34px; border-radius: 10px; background: var(--surface-2); color: var(--primary);
          display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .cat-icon-lg { width: 44px; height: 44px; border-radius: 12px; }
        .cat-name { font-weight: 700; font-size: 14px; }
        .cat-desc { font-size: 13px; color: var(--text-secondary); margin: 0 0 8px; line-height: 1.5; }
        .cat-preview { font-size: 12px; color: var(--text-secondary); background: var(--surface-2); border-radius: 8px; padding: 6px 10px; width: fit-content; }

        .cat-header { margin-bottom: 22px; }
        .crumb-btn { display: inline-flex; align-items: center; gap: 4px; background: none; border: none; color: var(--text-secondary);
          font-size: 13px; cursor: pointer; padding: 4px 0; margin-bottom: 10px; min-height: 32px; }
        .crumb-btn:hover { color: var(--primary); }
        .cat-header-row { display: flex; gap: 12px; align-items: flex-start; }

        .metric-card { display: flex; flex-direction: column; }
        .metric-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
        .metric-icon { display: inline-flex; color: var(--primary); }
        .unit-tag { font-size: 11px; color: var(--text-secondary); background: var(--surface-2); padding: 2px 8px; border-radius: 999px; }
        .metric-label { font-size: 13px; color: var(--text-secondary); margin-bottom: 4px; }
        .metric-value { font-family: var(--font-display); font-weight: 700; font-size: 22px; font-variant-numeric: tabular-nums; }
        .metric-value-lg { font-size: 30px; }
        .metric-unit { font-size: 13px; font-weight: 500; color: var(--text-secondary); }
        .size-lg .metric-value { font-size: 30px; }

        .info-grid { padding: 4px 20px; display: grid; grid-template-columns: repeat(2, 1fr); column-gap: 32px; }
        .info-row { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--border); font-size: 14px; }
        .info-row:last-child, .info-grid > .info-row:nth-last-child(2) { border-bottom: none; }
        .info-label { color: var(--text-secondary); }
        .info-value { font-weight: 600; text-align: right; }

        .explain-block { background: var(--surface-2); border: 1px solid var(--border); border-radius: 14px; padding: 14px 16px; margin-bottom: 14px; }
        .explain-q { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; margin-bottom: 6px; }
        .explain-a { font-size: 13px; color: var(--text-secondary); margin: 0; line-height: 1.6; max-width: 760px; }

        .future-area { border: 1px dashed var(--border); border-radius: 14px; padding: 16px; margin-bottom: 18px; }
        .future-empty-head { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 13px; margin-bottom: 4px; }
        .future-empty-icon { color: var(--primary); }
        .future-empty-sub { font-size: 12px; color: var(--text-secondary); margin: 0 0 10px; line-height: 1.5; max-width: 760px; }
        .future-chips { display: flex; gap: 8px; flex-wrap: wrap; }
        .future-chip { font-size: 12px; color: var(--text-secondary); background: var(--surface-2); padding: 5px 10px; border-radius: 999px; }

        .ora-block { display: flex; align-items: center; gap: 12px; background: var(--surface); border: 1px solid var(--border);
          border-radius: 14px; padding: 14px 16px; margin-bottom: 16px; }
        .ora-prompt { font-size: 14px; font-style: italic; }
        .ora-sub { font-size: 11px; color: var(--text-secondary); margin-top: 2px; }

        .related-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .related-chip { font-size: 12px; font-weight: 600; color: var(--primary); background: var(--surface-2); border: none;
          border-radius: 999px; padding: 6px 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; min-height: 32px; }

        .disclaimer-box { font-size: 12px; color: var(--text-secondary); background: var(--surface-2); border: 1px solid var(--border);
          border-radius: 12px; padding: 12px 14px; margin-bottom: 16px; line-height: 1.6; }
        .note-box { background: var(--surface-2); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px;
          font-size: 13px; color: var(--text-secondary); line-height: 1.6; }

        .btn { font-family: var(--font-body); font-weight: 600; font-size: 14px; border-radius: 999px; padding: 10px 18px; cursor: pointer;
          border: 1px solid transparent; display: inline-flex; align-items: center; gap: 6px; min-height: 40px; }
        .btn-primary { background: var(--primary); color: var(--primary-text-on); }
        .btn-secondary { background: transparent; color: var(--text-primary); border-color: var(--border); }
        .btn-secondary:hover { background: var(--surface-2); }
        .btn-active { border-color: var(--primary); color: var(--primary); }
        .btn-sm { font-size: 12px; padding: 7px 14px; min-height: 34px; }
        .btn-row { display: flex; gap: 10px; flex-wrap: wrap; }
        .btn:disabled { opacity: 0.6; cursor: default; }

        .ora-hero-card { max-width: 480px; margin: 40px auto; padding: 40px 32px; background: var(--surface);
          border: 1px solid var(--border); border-radius: 20px; display: flex; flex-direction: column; align-items: center; text-align: center; }
        .settings-hero-card { max-width: 480px; margin: 20px auto; padding: 32px; background: var(--surface);
          border: 1px solid var(--border); border-radius: 20px; }
        .settings-row { margin-bottom: 18px; display: flex; flex-direction: column; gap: 8px; }
        .text-input { border: 1px solid var(--border); background: var(--surface); color: var(--text-primary); border-radius: 10px;
          padding: 10px 12px; font-size: 14px; max-width: 260px; min-height: 40px; }

        footer.app-footer { border-top: 1px solid var(--border); padding: 20px 24px; display: flex; justify-content: space-between;
          align-items: center; flex-wrap: wrap; gap: 10px; font-size: 12px; color: var(--text-secondary); }
        .footer-links { display: flex; gap: 14px; flex-wrap: wrap; }
        .footer-links a { color: var(--text-secondary); text-decoration: none; }
        .footer-links a:hover { color: var(--text-primary); }

        .ora-fp-fab { position: fixed; right: 22px; bottom: 22px; width: 58px; height: 58px; border-radius: 50%;
          background: var(--surface); border: 2px solid var(--primary); display: flex; align-items: center; justify-content: center;
          cursor: pointer; box-shadow: 0 10px 24px rgba(242,140,40,0.35); z-index: 50; }
        .ora-fp-fab:hover { filter: brightness(1.03); }
        .ora-fp-panel { position: fixed; right: 22px; bottom: 22px; width: 380px; max-width: calc(100vw - 32px);
          height: 540px; max-height: calc(100vh - 32px); background: var(--surface); border-radius: 20px; border: 1px solid var(--border);
          box-shadow: 0 24px 60px rgba(0,0,0,0.2); display: flex; flex-direction: column; overflow: hidden; z-index: 50; }
        .ora-fp-header { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-bottom: 1px solid var(--border); }
        .ora-fp-title { font-family: var(--font-display); font-weight: 800; font-size: 15px; }
        .ora-fp-subtitle { font-size: 11px; color: var(--text-secondary); }
        .ora-fp-close { margin-left: auto; width: 34px; height: 34px; border-radius: 10px; border: 1px solid var(--border);
          background: var(--surface); color: var(--text-primary); display: flex; align-items: center; justify-content: center; cursor: pointer; }
        .ora-fp-body { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
        .ora-fp-welcome { text-align: center; padding: 6px 4px 4px; }
        .ora-fp-welcome p { font-size: 13px; color: var(--text-secondary); margin: 10px 0 14px; line-height: 1.5; }
        .ora-fp-chips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
        .ora-fp-chip { font-size: 12px; background: var(--surface-2); border: 1px solid var(--border); color: var(--text-primary);
          border-radius: 999px; padding: 7px 12px; cursor: pointer; text-align: left; }
        .ora-fp-chip:hover { border-color: var(--primary); color: var(--primary); }
        .ora-fp-msg-row { display: flex; gap: 8px; align-items: flex-end; }
        .ora-fp-msg-row.user { justify-content: flex-end; }
        .ora-fp-bubble { max-width: 78%; padding: 10px 13px; border-radius: 16px; font-size: 13.5px; line-height: 1.5; white-space: pre-wrap; }
        .ora-fp-msg-row.assistant .ora-fp-bubble { background: var(--surface-2); color: var(--text-primary); border-bottom-left-radius: 4px; }
        .ora-fp-msg-row.user .ora-fp-bubble { background: var(--primary); color: var(--primary-text-on); border-bottom-right-radius: 4px; }
        .ora-fp-avatar { flex-shrink: 0; margin-bottom: 2px; }
        .ora-fp-typing { display: inline-flex; gap: 4px; padding: 12px 14px; background: var(--surface-2); border-radius: 16px; border-bottom-left-radius: 4px; }
        .ora-fp-typing span { width: 6px; height: 6px; border-radius: 50%; background: var(--text-secondary); animation: ora-fp-bounce 1.2s infinite; }
        .ora-fp-typing span:nth-child(2) { animation-delay: 0.15s; }
        .ora-fp-typing span:nth-child(3) { animation-delay: 0.3s; }
        @keyframes ora-fp-bounce { 0%,60%,100%{transform:translateY(0);opacity:0.5;} 30%{transform:translateY(-4px);opacity:1;} }
        .ora-fp-error { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; background: #FEF2F2; border: 1px solid #FCA5A5;
          color: var(--error-text); font-size: 12.5px; padding: 10px 12px; border-radius: 12px; }
        .ora-fp-retry { display: inline-flex; align-items: center; gap: 5px; margin-left: auto; background: var(--surface);
          border: 1px solid var(--error-text); color: var(--error-text); font-size: 12px; font-weight: 600;
          padding: 5px 10px; border-radius: 999px; cursor: pointer; min-height: 30px; }
        .ora-fp-retry:hover { background: #FEF2F2; }
        .ora-fp-retry:disabled { opacity: 0.5; cursor: default; }
        .ora-fp-input-row { display: flex; gap: 8px; padding: 12px; border-top: 1px solid var(--border); }
        .ora-fp-input { flex: 1; border: 1px solid var(--border); border-radius: 999px; padding: 10px 16px; font-size: 13.5px;
          color: var(--text-primary); background: var(--bg); min-height: 40px; }
        .ora-fp-input:focus { outline: 2px solid var(--primary); outline-offset: 1px; }
        .ora-fp-send { width: 40px; height: 40px; border-radius: 50%; background: var(--primary); color: var(--primary-text-on);
          border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; }
        .ora-fp-send:disabled { opacity: 0.5; cursor: default; }

        @media (max-width: 480px) {
          .ora-fp-panel { right: 0; bottom: 0; width: 100vw; max-width: 100vw; height: 100vh; max-height: 100vh; border-radius: 0; }
          .ora-fp-fab { right: 16px; bottom: 16px; }
        }

        @media (max-width: 1279px) {
          .snap-grid { grid-template-columns: repeat(4, 1fr); }
          .cat-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 1023px) {
          .snap-grid { grid-template-columns: repeat(3, 1fr); }
          .cat-grid { grid-template-columns: repeat(2, 1fr); }
          .metric-grid { grid-template-columns: repeat(2, 1fr); }
          .metric-grid-2 { grid-template-columns: repeat(2, minmax(180px, 1fr)); }
        }
        @media (max-width: 767px) {
          .sidebar { position: fixed; left: 0; top: 0; bottom: 0; z-index: 40; width: 240px !important; transform: translateX(-100%);
            transition: transform 220ms ease; box-shadow: 8px 0 24px rgba(0,0,0,0.18); }
          .sidebar[data-open="true"] { transform: translateX(0); }
          .backdrop[data-show="true"] { display: block; }
          .collapse-btn { display: none; }
          .hamburger { display: flex; }
          .greeting-name { font-size: 30px; }
          .snap-grid { grid-template-columns: repeat(2, 1fr); }
          .cat-grid { grid-template-columns: 1fr; }
          .metric-grid, .metric-grid-2 { grid-template-columns: 1fr; }
          .content { padding: 18px 16px 48px; }
          .info-grid { grid-template-columns: 1fr; }
          .info-row { flex-direction: column; gap: 2px; }
          .info-grid > .info-row:nth-last-child(2) { border-bottom: 1px solid var(--border); }
          .info-value { text-align: left; }
        }
        @media (max-width: 480px) {
          .snap-grid { grid-template-columns: 1fr; }
          .greeting-block { flex-direction: column; }
          .datetime-card { width: 100%; }
        }
      `}</style>

      <a href="#main-content" className="skip-to-content">Skip to main content</a>

      <div className="shell">
        <div className="backdrop" data-show={mobileNavOpen} onClick={() => setMobileNavOpen(false)} aria-hidden="true" />
        <nav className="sidebar" data-collapsed={collapsed} data-open={mobileNavOpen} aria-label="Primary navigation">
          <div className="sidebar-brand"><VidoraWordmark height={20} sunState={brandOState} /></div>
          {NAV_ITEMS.map(({ key, icon: Icon, label }) => (
            <button key={key} className="nav-btn" data-active={page === key} aria-current={page === key ? "page" : undefined} onClick={() => navigate(key)} title={label}>
              <Icon size={18} aria-hidden="true" /><span className="nav-label">{label}</span>
            </button>
          ))}
          <button className="collapse-btn" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse</>}
          </button>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="topbar-left">
              <button className="icon-btn hamburger" aria-label="Open navigation menu" onClick={() => setMobileNavOpen(true)}><Menu size={18} /></button>
              <span style={{ fontSize: 11, color: "var(--text-secondary)", border: "1px solid var(--border)", padding: "3px 9px", borderRadius: 999 }}>
                Full Preview · Stages 1–6
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div className="dev-toolbar">
                <span>Preview:</span>
                <select value={dataStatus} onChange={(e) => setDataStatus(e.target.value)} aria-label="Simulate data status">
                  <option value="live">Live</option>
                  <option value="demo">Demo</option>
                  <option value="stale">Stale</option>
                  <option value="unavailable">Unavailable</option>
                  <option value="loading">Loading</option>
                </select>
                <button onClick={() => setReducedMotionSim((v) => !v)}>Reduced motion: {reducedMotionSim ? "On" : "Off"}</button>
              </div>
              <button className="icon-btn" aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}>
                {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
              </button>
            </div>
          </div>

          <main id="main-content" className="content" ref={mainRef} tabIndex={-1}>
            {page === "dashboard" && (
              <>
                <DashboardGreeting name={name} />
                <div className="section"><MorningBrief name={name} /></div>
                <div className="section">
                  <Eyebrow>Today's Snapshot</Eyebrow>
                  <div style={{ height: 10 }} />
                  <div className="snap-grid">
                    {SNAPSHOT_DEMO.map((s) => (
                      <SnapshotCard key={s.key} data={s} status={dataStatus} onOpen={() => navigate(SNAPSHOT_TO_PAGE[s.key])} />
                    ))}
                  </div>
                </div>
                <div className="section">
                  <Eyebrow>Search Vidora</Eyebrow>
                  <div style={{ height: 10 }} />
                  <GlobalSearch onNavigate={navigate} />
                </div>
                <div className="section">
                  <Eyebrow>Explore Categories</Eyebrow>
                  <div style={{ height: 10 }} />
                  <div className="cat-grid">
                    {CATEGORIES.map((c) => <CategoryCard key={c.key} cat={c} onOpen={navigate} />)}
                  </div>
                </div>
              </>
            )}

            {page === "general" && <GeneralPage onNavigate={navigate} dataStatus={dataStatus} />}
            {page === "currency" && <CurrencyPage onNavigate={navigate} dataStatus={dataStatus} />}
            {page === "metals" && <MetalsPage onNavigate={navigate} dataStatus={dataStatus} />}
            {page === "fuel" && <FuelPage onNavigate={navigate} dataStatus={dataStatus} />}
            {page === "market" && <MarketPage onNavigate={navigate} dataStatus={dataStatus} />}
            {page === "rbi" && <RbiPage onNavigate={navigate} dataStatus={dataStatus} />}
            {page === "weather" && <WeatherPage onNavigate={navigate} dataStatus={dataStatus} />}
            {page === "tax" && <TaxPage onNavigate={navigate} dataStatus={dataStatus} />}
            {page === "settings" && <SettingsPage theme={theme} setTheme={setTheme} name={name} setName={setName} />}
          </main>

          <footer className="app-footer">
            <div><VidoraWordmark height={15} sunState={brandOState} /> · START EVERY DAY SMARTER. · v0.7.0 (Stage 11 QA pass)</div>
            <div className="footer-links">
              <a href="#" onClick={(e) => e.preventDefault()}>About</a>
              <a href="#" onClick={(e) => e.preventDefault()}>Privacy</a>
              <a href="#" onClick={(e) => e.preventDefault()}>Disclaimer</a>
            </div>
          </footer>
        </div>
      </div>

      <OraFloatingPanel
        open={oraOpen}
        onOpen={() => setOraOpen(true)}
        onClose={() => setOraOpen(false)}
        name={name}
      />
    </div>
  );
}
