"use client";

import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AdminSessionRedirect() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const isAdmin = ["admin", "super-admin"].includes(session?.user?.role ?? "");
    if (status === "authenticated" && isAdmin && !pathname.startsWith("/admin")) {
      router.replace("/admin");
    }
  }, [pathname, router, session?.user?.role, status]);

  return null;
}
