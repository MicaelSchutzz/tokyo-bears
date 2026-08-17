"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PasswordInput from "@/components/PasswordInput";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setLoading(true);
    const res = await signIn("credentials", { usuario, senha, redirect: false });
    setLoading(false);
    if (res?.error) {
      setErro("Usuário ou senha inválidos");
      return;
    }
    router.push(params.get("callbackUrl") ?? "/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="card w-full max-w-sm p-6 sm:p-8">
      <div className="mb-2">
        <label className="label" htmlFor="usuario">Usuário</label>
        <input
          id="usuario"
          className="input"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          required
        />
      </div>
      <div className="mb-4">
        <label className="label" htmlFor="senha">Senha</label>
        <PasswordInput id="senha" value={senha} onChange={setSenha} autoComplete="current-password" />
      </div>
      {erro && <p className="mb-3 text-sm text-neon-red">{erro}</p>}
      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? "Entrando..." : "Entrar"}
      </button>
      <p className="mt-4 text-center text-sm text-muted">
        Novo no time?{" "}
        <Link href="/cadastro" className="text-neon-teal hover:underline">
          Criar conta
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-8 text-center">
        <p className="neon-sub mb-1 text-sm tracking-[0.4em]">東京ベアーズ</p>
        <h1 className="neon-title text-5xl sm:text-6xl">TOKYO BEARS</h1>
        <p className="mt-1 font-body text-sm uppercase tracking-[0.3em] text-muted">
          Painel de Atividade
        </p>
      </div>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
