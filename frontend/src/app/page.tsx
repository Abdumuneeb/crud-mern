import Storefront from "@/components/storefront";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (["admin", "super-admin"].includes(session?.user?.role ?? "")) {
    redirect("/admin");
  }
  return <Storefront />;
}
