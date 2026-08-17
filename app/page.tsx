import { redirect } from "next/navigation";
import { getSessionInfo } from "@/lib/session";

export default async function Home() {
  const session = await getSessionInfo();
  if (!session) redirect("/login");
  redirect(session.papel === "MASTER" ? "/master" : "/dashboard");
}
