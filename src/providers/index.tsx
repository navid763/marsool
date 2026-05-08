"use client";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { Session } from "next-auth";


export function Providers({ children, session }: { children: React.ReactNode, session: Session | null }) {
    return (
        <SessionProvider session={session}>
            <Toaster richColors position="top-center" dir="rtl" />
            {children}
        </SessionProvider>
    )
}