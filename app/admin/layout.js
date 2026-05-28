import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import Shell from "@/components/Shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return <Shell user={session}>{children}</Shell>;
}
