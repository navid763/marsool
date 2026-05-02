import "./globals.css"
import type { Metadata } from "next";
import { Providers } from "../providers";



export const metadata: Metadata = {
    title: "مرسول | Marsool",
    description:
        "رهگیری سفارشات و مرسوله ها",
}

export default function RootLayout({ children }: React.PropsWithChildren) {
    return (
        <html lang="fa" dir="rtl">
            <body >
                <Providers>
                    <div className="flex h-full min-h-screen w-full flex-col justify-between">

                        <main className="mx-auto w-full flex justify-center px-4 py-4 sm:px-6 md:py-6">
                            {children}
                        </main>

                    </div>
                </Providers>
            </body>
        </html>
    )
}
