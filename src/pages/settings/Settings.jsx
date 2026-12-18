import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, KeyRound, Loader2, Target, UserRound } from "lucide-react";
import PasswordInput from "../../components/common/PasswordInput";
import useAuth from "../../hooks/useAuth";
import { apiFetch } from "../../lib/api";
import { PASSWORD_HINT, PASSWORD_RULE_MESSAGE, isStrongPassword } from "../../lib/password";

const fieldClass =
  "w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400 disabled:opacity-60";

function Section({ icon: Icon, title, description, danger = false, children }) {
  return (
    <section
      className={`rounded-xl border bg-slate-900 p-6 ${danger ? "border-red-500/40" : "border-slate-800"}`}
    >
      <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
        <Icon size={20} className={danger ? "text-red-400" : "text-cyan-400"} />
        {title}
      </h2>
      {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function StatusMessage({ status }) {
  if (!status) {
    return null;
  }

  return (
    <p className={`text-sm ${status.type === "error" ? "text-red-400" : "text-emerald-400"}`}>
      {status.text}
    </p>
  );
}

function SaveButton({ isSaving, children, danger = false, disabled = false }) {
  return (
    <button
      type="submit"
      disabled={isSaving || disabled}
      className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
        danger ? "bg-red-600 hover:bg-red-700" : "bg-cyan-500 hover:bg-cyan-600"
      }`}
    >
      {isSaving && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

function ProfileSection() {
  const { user, setCurrentUser } = useAuth();
  const [fullName, setFullName] = useState(user.fullName);
  const [dailyGoal, setDailyGoal] = useState(user.dailyGoal || 2);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const isUnchanged = fullName.trim() === user.fullName && dailyGoal === (user.dailyGoal || 2);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus(null);
    setIsSaving(true);

    try {
      const data = await apiFetch("/api/user/profile", {
        method: "PUT",
        body: { fullName, dailyGoal },
      });
      setCurrentUser(data.user);
      setFullName(data.user.fullName);
      setStatus({ type: "success", text: "Profile saved." });
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Section icon={UserRound} title="Profile" description="Your name is shown on the dashboard and top bar.">
        <form id="profile-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Full name</span>
            <input
              type="text"
              required
              maxLength={80}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className={fieldClass}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Email</span>
            <input type="email" value={user.email} disabled className={fieldClass} />
            <span className="mt-1 block text-xs text-slate-500">Email can't be changed.</span>
          </label>
        </form>
      </Section>

      <Section
        icon={Target}
        title="Daily goal"
        description="How many quizzes you want to finish each day. Shown on your dashboard."
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <input
            type="range"
            min={1}
            max={10}
            value={dailyGoal}
            form="profile-form"
            onChange={(event) => setDailyGoal(Number(event.target.value))}
            className="w-full accent-cyan-500 sm:max-w-sm"
            aria-label="Daily quiz goal"
          />
          <span className="text-lg font-semibold text-cyan-400">
            {dailyGoal} {dailyGoal === 1 ? "quiz" : "quizzes"} / day
          </span>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <button
            type="submit"
            form="profile-form"
            disabled={isSaving || isUnchanged}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2 font-semibold text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving && <Loader2 size={16} className="animate-spin" />}
            Save profile & goal
          </button>
          <StatusMessage status={status} />
        </div>
      </Section>
    </>
  );
}

function PasswordSection() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus(null);

    if (!isStrongPassword(form.newPassword)) {
      setStatus({ type: "error", text: PASSWORD_RULE_MESSAGE });
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setStatus({ type: "error", text: "New passwords do not match." });
      return;
    }

    setIsSaving(true);

    try {
      await apiFetch("/api/user/password", {
        method: "PUT",
        body: { currentPassword: form.currentPassword, newPassword: form.newPassword },
      });
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setStatus({ type: "success", text: "Password changed. Use the new password next time you log in." });
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Section icon={KeyRound} title="Change password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block sm:max-w-sm">
          <span className="mb-2 block text-sm font-medium text-slate-300">Current password</span>
          <PasswordInput
            required
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={update("currentPassword")}
            className={fieldClass}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">New password</span>
            <PasswordInput
              required
              autoComplete="new-password"
              value={form.newPassword}
              onChange={update("newPassword")}
              className={fieldClass}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Confirm new password</span>
            <PasswordInput
              required
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={update("confirmPassword")}
              className={fieldClass}
            />
          </label>
        </div>

        <p className="text-xs text-slate-400">{PASSWORD_HINT}</p>

        <div className="flex items-center gap-4">
          <SaveButton isSaving={isSaving}>Change password</SaveButton>
          <StatusMessage status={status} />
        </div>
      </form>
    </Section>
  );
}

function DangerZone() {
  const navigate = useNavigate();
  const { user, setCurrentUser, logout } = useAuth();
  const [isResetting, setIsResetting] = useState(false);
  const [resetStatus, setResetStatus] = useState(null);
  const [password, setPassword] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState(null);

  const quizCount = (user.quizResults || []).length;

  const handleReset = async () => {
    if (!window.confirm(`Delete all ${quizCount} saved quiz results? Your dashboard stats will start from zero.`)) {
      return;
    }

    setResetStatus(null);
    setIsResetting(true);

    try {
      const data = await apiFetch("/api/user/progress", { method: "DELETE" });
      setCurrentUser(data.user);
      setResetStatus({ type: "success", text: "Quiz progress reset." });
    } catch (error) {
      setResetStatus({ type: "error", text: error.message });
    } finally {
      setIsResetting(false);
    }
  };

  const handleDelete = async (event) => {
    event.preventDefault();

    if (!window.confirm("Permanently delete your account, bookmarks, quiz results and notes? This cannot be undone.")) {
      return;
    }

    setDeleteStatus(null);
    setIsDeleting(true);

    try {
      await apiFetch("/api/user", { method: "DELETE", body: { password } });
      logout();
      navigate("/", { replace: true });
    } catch (error) {
      setDeleteStatus({ type: "error", text: error.message });
      setIsDeleting(false);
    }
  };

  return (
    <Section icon={AlertTriangle} title="Danger zone" danger>
      <div className="flex flex-col gap-3 border-b border-slate-800 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-white">Reset quiz progress</p>
          <p className="text-sm text-slate-400">
            Deletes your {quizCount} saved quiz {quizCount === 1 ? "result" : "results"}. Bookmarks and notes are kept.
          </p>
          <div className="mt-2">
            <StatusMessage status={resetStatus} />
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          disabled={isResetting || quizCount === 0}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-500/60 px-5 py-2 font-semibold text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isResetting && <Loader2 size={16} className="animate-spin" />}
          Reset progress
        </button>
      </div>

      <form onSubmit={handleDelete} className="pt-6">
        <p className="font-medium text-white">Delete account</p>
        <p className="text-sm text-slate-400">
          Permanently deletes your account, bookmarks, quiz results and notes.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <PasswordInput
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password to confirm"
            className={fieldClass}
            wrapperClassName="w-full sm:max-w-xs"
          />
          <SaveButton isSaving={isDeleting} danger disabled={!password}>
            Delete my account
          </SaveButton>
        </div>
        <div className="mt-2">
          <StatusMessage status={deleteStatus} />
        </div>
      </form>
    </Section>
  );
}

function Settings() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="mb-2">
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="mt-2 text-slate-400">Manage your profile, goal, password and account.</p>
      </div>

      <ProfileSection />
      <PasswordSection />
      <DangerZone />
    </div>
  );
}

export default Settings;
