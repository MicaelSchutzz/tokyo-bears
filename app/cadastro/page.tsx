"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PasswordInput from "@/components/PasswordInput";

const NIVEIS = [
  { valor: "JUNIOR", rotulo: "Júnior" },
  { valor: "PLENO", rotulo: "Pleno" },
  { valor: "SENIOR", rotulo: "Sênior" },
];

export default function CadastroPage() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [nivel, setNivel] = useState("JUNIOR");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setLoading(true);
    const res = await fetch("/api/cadastro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, usuario, senha, nivel }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setErro(data?.erro ?? "Erro ao criar conta");
      return;
    }
    router.push("/login?cadastro=ok");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-8 text-center">
        <p className="neon-sub mb-1 text-sm tracking-[0.4em]">新しいメンバー</p>
        <h1 className="neon-title text-4xl sm:text-5xl">CRIAR CONTA</h1>
      </div>
      <form onSubmit={handleSubmit} className="card w-full max-w-sm p-6 sm:p-8">
        <div className="mb-2">
          <label className="label" htmlFor="nome">Nome completo</label>
          <input
            id="nome"
            className="input"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Como aparece na planilha de captação"
            required
          />
        </div>
        <div className="mb-2">
          <label className="label" htmlFor="usuario">Usuário</label>
          <input
            id="usuario"
            className="input"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            autoCapitalize="none"
            autoComplete="username"
            required
          />
        </div>
        <div className="mb-4">
          <label className="label" htmlFor="senha">Senha</label>
          <PasswordInput
            id="senha"
            value={senha}
            onChange={setSenha}
            autoComplete="new-password"
            minLength={6}
          />
        </div>
        <fieldset className="mb-5">
          <legend className="label">Nível</legend>
          <div className="grid grid-cols-3 gap-2">
            {NIVEIS.map((n) => (
              <button
                key={n.valor}
                type="button"
                onClick={() => setNivel(n.valor)}
                className={`rounded-lg border px-2 py-2.5 font-display text-lg tracking-wider transition-all ${
                  nivel === n.valor
                    ? "border-neon-gold text-neon-gold shadow-neon-gold"
                    : "border-edge text-muted hover:border-cream hover:text-cream"
                }`}
              >
                {n.rotulo}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            O nível define suas metas iniciais. O líder pode ajustá-las depois.
          </p>
        </fieldset>
        {erro && <p className="mb-3 text-sm text-neon-red">{erro}</p>}
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "Criando..." : "Criar conta"}
        </button>
        <p className="mt-4 text-center text-sm text-muted">
          Já tem conta?{" "}
          <Link href="/login" className="text-neon-teal hover:underline">
            Entrar
          </Link>
        </p>
      </form>
    </main>
  );
}
