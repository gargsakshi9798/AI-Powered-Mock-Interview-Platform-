import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Brain, Eye, EyeOff, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

// ─── Password strength rules ──────────────────────────────────────────────────

const PASSWORD_RULES = [
  { id: "length",    label: "At least 8 characters",       test: (v) => v.length >= 8 },
  { id: "uppercase", label: "One uppercase letter (A–Z)",  test: (v) => /[A-Z]/.test(v) },
  { id: "lowercase", label: "One lowercase letter (a–z)",  test: (v) => /[a-z]/.test(v) },
  { id: "number",    label: "One number (0–9)",             test: (v) => /\d/.test(v) }
];

// ─── Field-level validation ───────────────────────────────────────────────────

function validate({ name, email, password, confirmPassword }) {
  const errors = {};

  if (!name.trim())
    errors.name = "Full name is required.";
  else if (name.trim().length < 2)
    errors.name = "Name must be at least 2 characters.";

  if (!email.trim())
    errors.email = "Email is required.";
  else if (!/\S+@\S+\.\S+/.test(email))
    errors.email = "Enter a valid email address.";

  const failedRules = PASSWORD_RULES.filter((r) => !r.test(password));
  if (!password)
    errors.password = "Password is required.";
  else if (failedRules.length)
    errors.password = "Password does not meet all requirements.";

  if (!confirmPassword)
    errors.confirmPassword = "Please confirm your password.";
  else if (password !== confirmPassword)
    errors.confirmPassword = "Passwords do not match.";

  return errors;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Register() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: ""
  });
  const [errors,      setErrors]      = useState({});
  const [serverError, setServerError] = useState("");
  const [loading,     setLoading]     = useState(false);
  const [showPass,    setShowPass]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (serverError)  setServerError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const fieldErrors = validate(form);
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    setServerError("");

    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate("/candidate/dashboard", { replace: true });
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors?.length) {
        const mapped = {};
        apiErrors.forEach(({ field, message }) => { mapped[field] = message; });
        setErrors(mapped);
      } else {
        setServerError(err.response?.data?.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  const passwordRulesVisible = form.password.length > 0;

  return (
    <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="rounded-2xl bg-blue-600 p-3 text-white">
            <Brain size={28} />
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Create your account</h1>
          <p className="text-slate-500">Start practising interviews for free</p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-soft">

          {/* Server error banner */}
          {serverError && (
            <div role="alert" className="mb-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">

            {/* Full name */}
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Smith"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
                className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
                  errors.name
                    ? "border-red-400 bg-red-50 focus:ring-red-400"
                    : "border-slate-200 bg-slate-50 focus:border-blue-400 focus:bg-white"
                }`}
              />
              {errors.name && (
                <p id="name-error" className="mt-1.5 text-xs font-medium text-red-600">{errors.name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
                  errors.email
                    ? "border-red-400 bg-red-50 focus:ring-red-400"
                    : "border-slate-200 bg-slate-50 focus:border-blue-400 focus:bg-white"
                }`}
              />
              {errors.email && (
                <p id="email-error" className="mt-1.5 text-xs font-medium text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPass ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  aria-invalid={!!errors.password}
                  aria-describedby="password-rules"
                  className={`w-full rounded-2xl border px-4 py-3 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
                    errors.password
                      ? "border-red-400 bg-red-50 focus:ring-red-400"
                      : "border-slate-200 bg-slate-50 focus:border-blue-400 focus:bg-white"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* Password strength checklist */}
              {passwordRulesVisible && (
                <ul id="password-rules" className="mt-3 space-y-1.5" aria-label="Password requirements">
                  {PASSWORD_RULES.map((rule) => {
                    const passed = rule.test(form.password);
                    return (
                      <li key={rule.id} className={`flex items-center gap-2 text-xs font-medium ${passed ? "text-green-600" : "text-slate-400"}`}>
                        {passed
                          ? <CheckCircle2 size={14} className="shrink-0" />
                          : <XCircle      size={14} className="shrink-0" />
                        }
                        {rule.label}
                      </li>
                    );
                  })}
                </ul>
              )}

              {errors.password && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{errors.password}</p>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={errors.confirmPassword ? "confirm-error" : undefined}
                  className={`w-full rounded-2xl border px-4 py-3 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
                    errors.confirmPassword
                      ? "border-red-400 bg-red-50 focus:ring-red-400"
                      : "border-slate-200 bg-slate-50 focus:border-blue-400 focus:bg-white"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p id="confirm-error" className="mt-1.5 text-xs font-medium text-red-600">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Terms */}
            <p className="text-xs text-slate-500">
              By creating an account you agree to our{" "}
              <Link to="/terms" className="font-semibold text-blue-600 hover:underline">Terms of Service</Link>
              {" "}and{" "}
              <Link to="/privacy" className="font-semibold text-blue-600 hover:underline">Privacy Policy</Link>.
            </p>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-100" />
            <span className="text-xs font-medium text-slate-400">OR</span>
            <div className="h-px flex-1 bg-slate-100" />
          </div>

          {/* Login link */}
          <p className="text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-blue-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
