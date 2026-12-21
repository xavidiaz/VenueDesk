import { useState } from "react";
import { useAuth } from "./AuthContext.tsx";

export default function LoginScreen() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center px-4">
      <div className="card bg-base-100 shadow-xl w-full max-w-sm">
        <div className="card-body">
          <h1 className="card-title text-2xl font-extrabold text-primary justify-center">
            VenueDesk
          </h1>
          <p className="text-center text-sm text-base-content/60">
            Sign in to continue
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error && (
              <div className="alert alert-error text-sm py-2">
                {error}
              </div>
            )}

            <label className="form-control w-full">
              <div className="label"><span className="label-text">Username</span></div>
              <input
                type="text"
                className="input input-bordered w-full"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
                required
              />
            </label>

            <label className="form-control w-full">
              <div className="label"><span className="label-text">Password</span></div>
              <input
                type="password"
                className="input input-bordered w-full"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={loading}
            >
              {loading ? <span className="loading loading-spinner loading-sm" /> : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
