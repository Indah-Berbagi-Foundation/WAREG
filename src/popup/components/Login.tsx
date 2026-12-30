import { useState, type SubmitEvent } from "react";
import { LogIn } from "lucide-react";
import { login } from "../../services/auth";

interface Props {
  onSuccess: () => void;
}

export default function Login({ onSuccess }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();

    if (loading) return;

    if (!username.trim() || !password) {
      setError("Isi username dan password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await login(username.trim(), password);

      if (!result.success) {
        setError(result.message ?? "");
        return;
      }

      onSuccess();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Terjadi kesalahan.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-slate-100 p-5 border border-gray-300">
      <form
        onSubmit={submit}
        className="w-80 rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-6 flex flex-row items-center justify-center gap-3">
          <img src="/logo.png" alt="" className="mx-auto h-20 w-20" />
          <div className="flex flex-col items-start justify-start gap-1">
            <h1 className="text-2xl font-bold">WAREG</h1>

            <p className="text-sm text-gray-500">
              WhatsApp Remote Group - Internal Login
            </p>
          </div>
        </div>

        <label htmlFor="username" className="mb-1 block text-sm font-medium">
          Username
        </label>
        <input
          id="username"
          autoComplete="username"
          className="mb-3 w-full rounded-xl border border-slate-500 p-3"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            setError("");
          }}
        />

        <label htmlFor="password" className="mb-1 block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="w-full rounded-xl border border-slate-500 p-3"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
        />

        {error && (
          <div
            role="alert"
            className="mt-2 mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 p-3 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          <LogIn size={18} aria-hidden="true" />

          {loading ? "Memeriksa..." : "Login"}
        </button>

        <div className="mt-6 flex flex-col items-center justify-center gap-1">
          <p className="text-sm text-gray-500">
            © 2026 WAREG. by Muhammad Ismail
          </p>
        </div>
      </form>
    </div>
  );
}
