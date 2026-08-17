import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Credenciais",
      credentials: {
        usuario: { label: "Usuário", type: "text" },
        senha: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.usuario || !credentials?.senha) return null;
        const user = await prisma.user.findUnique({
          where: { usuario: credentials.usuario.trim().toLowerCase() },
        });
        if (!user) return null;
        const ok = await bcrypt.compare(credentials.senha, user.senhaHash);
        if (!ok) return null;
        return {
          id: String(user.id),
          name: user.nome,
          usuario: user.usuario,
          papel: user.papel,
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = Number((user as any).id);
        token.papel = (user as any).papel;
      }
      return token;
    },
    async session({ session, token }) {
      (session as any).userId = token.userId;
      (session as any).papel = token.papel;
      return session;
    },
  },
};
