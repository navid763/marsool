import "./globals.css"
import type { Metadata } from "next";
import { Providers } from "../providers";
import Link from "next/link";
import SignOutBtn from "../components/ui/signout-btn";
import SignInBtn from "../components/ui/signin-btn";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";

export const metadata: Metadata = {
    title: "مرسول | Marsool",
    description:
        "رهگیری سفارشات و مرسوله ها",
}

export default async function RootLayout({ children }: React.PropsWithChildren) {
    const session = await getServerSession(authOptions);
    return (
        <html lang="fa" dir="rtl">
            <body >
                <Providers session={session}>
                    <div className="flex h-full min-h-screen w-full flex-col items-center">
                        <div className="flex justify-around h-fit border border-neutral-200 w-[90%] mt-6 p-2">
                            <div className="flex  gap-2">
                                <SignOutBtn />
                                <SignInBtn />
                            </div>
                            <Link href="/" className="text-xl text-white bg-rose-800 p-1.5 rounded-sm">خانه</Link>
                            <Link href="/dashboard" className="text-xl text-white bg-cyan-800 p-1.5 rounded-sm">داشبورد</Link>
                        </div>

                        <main className="mx-auto w-full flex justify-center px-4 py-4 sm:px-6 md:py-6">
                            {children}
                        </main>

                    </div>
                </Providers>
            </body>
        </html>
    )
}
