"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const TAMANHO = 256; // px, quadrado

function redimensionar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = TAMANHO;
      canvas.height = TAMANHO;
      const ctx = canvas.getContext("2d")!;
      // recorte central quadrado (cover)
      const lado = Math.min(img.width, img.height);
      const sx = (img.width - lado) / 2;
      const sy = (img.height - lado) / 2;
      ctx.drawImage(img, sx, sy, lado, lado, 0, 0, TAMANHO, TAMANHO);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não foi possível ler a imagem"));
    };
    img.src = url;
  });
}

export default function AvatarUpload({ avatar, nome }: { avatar: string | null; nome: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(avatar);
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg(null);
    if (!file.type.startsWith("image/")) {
      setMsg({ tipo: "erro", texto: "Escolha um arquivo de imagem" });
      return;
    }
    setLoading(true);
    try {
      const dataUrl = await redimensionar(file);
      const res = await fetch("/api/perfil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: dataUrl }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        throw new Error(d?.erro ?? "Erro ao enviar foto");
      }
      setPreview(dataUrl);
      setMsg({ tipo: "ok", texto: "Foto atualizada!" });
      router.refresh();
    } catch (err: any) {
      setMsg({ tipo: "erro", texto: err.message });
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function removerFoto() {
    setLoading(true);
    setMsg(null);
    const res = await fetch("/api/perfil", { method: "DELETE" });
    setLoading(false);
    if (res.ok) {
      setPreview(null);
      setMsg({ tipo: "ok", texto: "Foto removida" });
      router.refresh();
    }
  }

  const inicial = nome.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt="Foto de perfil"
          className="h-28 w-28 rounded-full border-2 border-neon-red object-cover shadow-neon-red"
        />
      ) : (
        <span className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-edge bg-panel font-display text-5xl text-neon-red">
          {inicial}
        </span>
      )}
      <div className="flex flex-col items-center gap-2 sm:items-start">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFile}
          className="hidden"
          id="avatar-input"
        />
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-secondary"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
          >
            {loading ? "Enviando..." : preview ? "Trocar foto" : "Enviar foto"}
          </button>
          {preview && (
            <button
              type="button"
              className="rounded-lg border border-edge px-4 py-2.5 text-sm text-muted transition-colors hover:border-neon-red hover:text-neon-red disabled:opacity-50"
              disabled={loading}
              onClick={removerFoto}
            >
              Remover
            </button>
          )}
        </div>
        <p className="text-xs text-muted">PNG, JPG ou WebP. A foto é recortada em quadrado.</p>
        {msg && (
          <p className={`text-sm ${msg.tipo === "ok" ? "text-neon-teal" : "text-neon-red"}`}>
            {msg.texto}
          </p>
        )}
      </div>
    </div>
  );
}
