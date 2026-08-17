"use client";

import { useState, useRef, useEffect } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";

export default function Header({
  nome,
  isMaster,
  avatar,
}: {
  nome: string;
  isMaster?: boolean;
  avatar?: string | null;
}) {
  const [aberto, setAberto] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function fechar(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setAberto(false);
    }
    document.addEventListener("mousedown", fechar);
    return () => document.removeEventListener("mousedown", fechar);
  }, []);

  const inicial = nome.trim().charAt(0).toUpperCase() || "?";

  return (
    <header className="sticky top-0 z-10 border-b border-edge bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="neon-title text-2xl leading-none">TOKYO BEARS</span>
          <span className="neon-sub hidden text-[10px] tracking-[0.3em] sm:inline">東京</span>
        </Link>
        <div ref={menuRef} className="relative">
          <button
            onClick={() => setAberto((a) => !a)}
            className="flex items-center gap-2 rounded-full border border-edge py-1 pl-1 pr-3 transition-colors hover:border-neon-teal"
            aria-label="Menu do usuário"
          >
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-panel font-display text-lg text-neon-red">
                {inicial}
              </span>
            )}
            <span className="hidden max-w-[140px] truncate text-sm text-muted sm:inline">
              {nome.split(" ")[0]}
              {isMaster && <span className="ml-1.5 text-neon-gold">★</span>}
            </span>
            <span className="text-xs text-muted">▾</span>
          </button>
          {aberto && (
            <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-lg border border-edge bg-panel shadow-lg">
              <Link
                href="/perfil"
                onClick={() => setAberto(false)}
                className="block px-4 py-2.5 text-sm text-cream transition-colors hover:bg-ink hover:text-neon-teal"
              >
                Meu perfil
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="block w-full px-4 py-2.5 text-left text-sm text-cream transition-colors hover:bg-ink hover:text-neon-red"
              >
                Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
