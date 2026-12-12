"use client";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { Session } from "next-auth";
import { Provider } from "react-redux";
import { store } from "../redux/store/store";


export function Providers({ children, session }: { children: React.ReactNode, session: Session | null }) {
    return (
        <Provider store={store}>
            <SessionProvider session={session}>
                <Toaster
                    expand={true}
                    visibleToasts={4}
                    gap={12}
                    richColors
                    position="top-center"
                    dir="rtl"
                />
                {children}
            </SessionProvider>
        </Provider>
    )
}