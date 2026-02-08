import { useState } from "react";
import { useAdminAuth } from "../contexts/AdminAuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";


export default function AdminLogin() {
  const { login } = useAdminAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login(email, password);
      window.location.href = "/admin/dashboard";
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-screen h-screen flex">
      <div className="w-1/2 h-full bg-red-900" />

      <div className="w-1/2 h-full flex flex-col items-center justify-center">
        <div className="w-lg flex flex-col items-center justify-center">
          <h1 className="text-5xl font-semibold mb-3">mntr.</h1>
          <p className="text-lg">Sign in to your account</p>
        </div>
        <form
          onSubmit={handleSubmit}
          className="w-lg mt-4 space-y-6"
        >
          <h1 className="mb-6 text-center text-2xl font-bold">
            Admin Login
          </h1>

          {error && (
            <div className="mb-4 rounded bg-red-100 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label className="mb-1 block text-sm font-medium">
              <FieldLabel>Email</FieldLabel>
            </label>
            <input
              type="email"
              className="w-full rounded border px-3 py-2 text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-6">
            <label className="mb-1 block text-sm font-medium">
              <FieldLabel>Password</FieldLabel>
            </label>
            <input
              type="password"
              className="w-full rounded border px-3 py-2 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full py-6">
            Login
          </Button>
        </form>
      </div>
    </div>
  );
}
