import { useState } from "react";
import { ArrowRight, Bot, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/useAuth";

export default function LoginPage() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === "login";

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-5 py-12 text-[#202123]">
      <div className="w-full max-w-[400px]">
        <div className="mb-9 flex flex-col items-center text-center">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#e5e5e5]">
            <Bot size={25} strokeWidth={1.7} />
          </div>
          <h1 className="text-[30px] font-semibold tracking-tight">Welcome to AI Chat</h1>
          <p className="mt-2 text-sm text-[#6e6e80]">
            {isLogin ? "Log in to continue to your account" : "Create an account to save your chats"}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Email address</span>
            <input
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              className="h-12 w-full rounded-xl border border-[#c5c5d2] bg-white px-4 text-[15px] outline-none transition focus:border-[#10a37f] focus:ring-2 focus:ring-[#10a37f]/20"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">Password</span>
            <input
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              className="h-12 w-full rounded-xl border border-[#c5c5d2] bg-white px-4 text-[15px] outline-none transition focus:border-[#10a37f] focus:ring-2 focus:ring-[#10a37f]/20"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#10a37f] px-4 font-medium text-white transition hover:bg-[#0e8f70] disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? <LoaderCircle size={18} className="animate-spin" /> : null}
            {isLogin ? "Log in" : "Create account"}
            {!loading ? <ArrowRight size={17} /> : null}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6e6e80]">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(isLogin ? "register" : "login");
              setError("");
            }}
            className="font-medium text-[#10a37f] hover:underline"
          >
            {isLogin ? "Sign up" : "Log in"}
          </button>
        </p>
        <p className="mt-10 text-center text-xs leading-5 text-[#8e8ea0]">
          Your chat history is private to your account and saved securely for later.
        </p>
      </div>
    </main>
  );
}
