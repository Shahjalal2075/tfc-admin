import { useContext, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthContext } from "../../Providers/AuthProvider";
import { errorMessage } from "../../api/client";
import { btnPrimary, card, Field, inputCls } from "../../components/ui";

const Login = () => {
  const { user, signInAdmin } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signInAdmin(form.email.trim(), form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.status === 401 ? "Invalid email or password." : errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
      <img src="/images/logo.png" alt="Take From China" className="mb-8 h-12 w-auto" />
      <form onSubmit={onSubmit} className={`${card} w-full max-w-sm p-7`}>
        <h1 className="text-xl font-bold text-slate-900">Admin sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Use your admin account to manage orders.</p>

        <div className="mt-6 space-y-4">
          <Field label="Email">
            <input className={inputCls} type="email" name="email" autoComplete="username" value={form.email} onChange={onChange} required />
          </Field>
          <Field label="Password">
            <input className={inputCls} type="password" name="password" autoComplete="current-password" value={form.password} onChange={onChange} required />
          </Field>
        </div>

        {error ? <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{error}</p> : null}

        <button type="submit" disabled={busy} className={`${btnPrimary} mt-6 w-full`}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Sign in
        </button>
      </form>
    </div>
  );
};

export default Login;
