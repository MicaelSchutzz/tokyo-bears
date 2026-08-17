import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    userId: number;
    papel: "ASSESSOR" | "MASTER";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: number;
    papel?: "ASSESSOR" | "MASTER";
  }
}
