"use client"
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function SignInBtn() {
    const { status } = useSession();

    if (status === "authenticated") return null;

    if (status === "loading") {
        return <div className="text-xl bg-gray-300 animate-pulse p-1.5 rounded-sm w-16 h-9"></div>;
    }

    return (
        <Link href="/login" className="text-xl text-white bg-green-700 p-1.5 rounded-sm">ورود</Link>
    )
}