import { useState } from "react";
import { Shield, Bell, Database, Globe, CheckCircle2, Settings, User, Lock, ChevronRight, Save } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

// ─── Toggle ───────────────────────────────────────────────────────────────────
function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 disabled:opacity-50 ${
        checked ? "bg-blue-600" : "bg-slate-200"
      }`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
        checked ? "translate-x-6" : "translate-x-1"
      }`} />
    </button>
  );
}

// ─── Setting Row ──────────────────────────────────────────────────────────────
function SettingRow({ label, desc, children, danger }) {
  return (
    <div className={`flex flex-col justify-between gap-3 py-4 last:pb-0 sm:flex-row sm:items-center ${
      danger ? "border-b border-red-50" : "border-b border-slate-50"
    } last:border-0`}>
      <div className="flex-1">
        <p className={`text-sm font-semibold ${danger ? "text-red-700" : "text-slate-800"}`}>{label}</p>
        {desc && <p className="mt-0.5 text-xs text-slate-400">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

// ─── Section Card ─────────────────────────────────────────────────────────────
function SectionCard({ icon, title, color, children }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <span className={`rounded-xl p-2 ${color}`}>{icon}</span>
        <h2 className="font-bold text-slate-900">{title}</h2>
      </div>
      {children}
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xl">
      <CheckCircle2 size={16} className="text-emerald-400" /> {msg}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminSettings() {
  const { user } = useAuth();
  const [toast,    setToast]    = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [settings, setSettings] = useState({
    emailNotifications:     true,
    sessionAlerts:          false,
    maintenanceMode:        false,
    publicRegistration:     true,
    maxQuestionsPerSession: 6,
    earlyStopThreshold:     30,
  });

  function update(key, val) {
    setSettings((p) => ({ ...p, [key]: val }));
  }

  async function save() {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600)); // simulate save
    setSaving(false);
    setToast("Settings saved successfully.");
    setTimeout(() => setToast(null), 3000);
  }

  const avatarColors = [
    "from-blue-500 to-indigo-600",
    "from-violet-500 to-purple-600",
    "from-emerald-500 to-green-600",
  ];
  const avatarGrad = user?.name
    ? avatarColors[user.name.charCodeAt(0) % avatarColors.length]
    : avatarColors[0];

  return (
    <div className="space-y-7">
      <Toast msg={toast} />

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-700 text-white">
            <Settings size={16} />
          </span>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Settings</h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-500">Platform configuration and admin preferences.</p>
      </div>

      {/* ── Admin profile card ──────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-white shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-violet-600/10" />
        <div className="relative flex items-center gap-4">
          <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-xl font-black text-white shadow-lg ${avatarGrad}`}>
            {user?.name?.charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="text-lg font-bold text-white">{user?.name}</p>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-purple-500/20 px-2.5 py-0.5 text-xs font-semibold text-purple-300">
              <Shield size={11} /> Administrator
            </span>
          </div>
        </div>
        <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-white/5" />
        <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-white/5" />
      </div>

      {/* ── Settings grid ───────────────────────────────────────────────── */}
      <div className="grid gap-5 lg:grid-cols-2">

        {/* Notifications */}
        <SectionCard
          icon={<Bell size={16} className="text-blue-600" />}
          title="Notifications"
          color="bg-blue-50"
        >
          <SettingRow label="Email Notifications" desc="Receive email alerts for new registrations">
            <Toggle checked={settings.emailNotifications} onChange={(v) => update("emailNotifications", v)} />
          </SettingRow>
          <SettingRow label="Session Alerts" desc="Alert when a session score is below 30">
            <Toggle checked={settings.sessionAlerts} onChange={(v) => update("sessionAlerts", v)} />
          </SettingRow>
        </SectionCard>

        {/* Platform */}
        <SectionCard
          icon={<Globe size={16} className="text-emerald-600" />}
          title="Platform"
          color="bg-emerald-50"
        >
          <SettingRow label="Public Registration" desc="Allow new users to register">
            <Toggle checked={settings.publicRegistration} onChange={(v) => update("publicRegistration", v)} />
          </SettingRow>
          <SettingRow label="Maintenance Mode" desc="Disable access for non-admin users" danger={settings.maintenanceMode}>
            <Toggle checked={settings.maintenanceMode} onChange={(v) => update("maintenanceMode", v)} />
          </SettingRow>
        </SectionCard>

        {/* Interview config */}
        <SectionCard
          icon={<Database size={16} className="text-amber-600" />}
          title="Interview Config"
          color="bg-amber-50"
        >
          <SettingRow label="Max Questions Per Session" desc="Default: 6 (range: 3–10)">
            <div className="flex items-center gap-2">
              <button
                onClick={() => update("maxQuestionsPerSession", Math.max(3, settings.maxQuestionsPerSession - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
              >−</button>
              <span className="w-8 text-center text-sm font-bold text-slate-900">{settings.maxQuestionsPerSession}</span>
              <button
                onClick={() => update("maxQuestionsPerSession", Math.min(10, settings.maxQuestionsPerSession + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
              >+</button>
            </div>
          </SettingRow>
          <SettingRow label="Early Stop Threshold" desc="Stop if avg score below this after 3 questions">
            <div className="flex items-center gap-2">
              <button
                onClick={() => update("earlyStopThreshold", Math.max(10, settings.earlyStopThreshold - 5))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
              >−</button>
              <span className="w-8 text-center text-sm font-bold text-slate-900">{settings.earlyStopThreshold}</span>
              <button
                onClick={() => update("earlyStopThreshold", Math.min(50, settings.earlyStopThreshold + 5))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
              >+</button>
            </div>
          </SettingRow>
        </SectionCard>

        {/* Security */}
        <SectionCard
          icon={<Lock size={16} className="text-violet-600" />}
          title="Security"
          color="bg-violet-50"
        >
          <SettingRow label="JWT Expiry" desc="Token validity period">
            <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-600">7 days</span>
          </SettingRow>
          <SettingRow label="Password Policy" desc="Min 8 chars, uppercase, lowercase, number">
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active
            </span>
          </SettingRow>
          <SettingRow label="Two-Factor Auth" desc="Additional login verification">
            <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" /> Coming Soon
            </span>
          </SettingRow>
        </SectionCard>
      </div>

      {/* ── Save button ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-slate-800">Save all changes</p>
          <p className="mt-0.5 text-xs text-slate-400">Changes will take effect immediately after saving.</p>
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 disabled:opacity-70"
        >
          {saving ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Saving…
            </>
          ) : (
            <>
              <Save size={15} /> Save Settings
            </>
          )}
        </button>
      </div>

    </div>
  );
}
