import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export type SessionInfo = { userId: number; papel: "ASSESSOR" | "MASTER"; nome: string };

export async function getSessionInfo(): Promise<SessionInfo | null> {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  return {
    userId: (session as any).userId,
    papel: (session as any).papel,
    nome: session.user?.name ?? "",
  };
}

export async function requireSession(): Promise<SessionInfo> {
  const info = await getSessionInfo();
  if (!info) throw new Error("UNAUTHORIZED");
  return info;
}

export async function requireMaster(): Promise<SessionInfo> {
  const info = await requireSession();
  if (info.papel !== "MASTER") throw new Error("FORBIDDEN");
  return info;
}
