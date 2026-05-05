"use client"
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function SignInBtn() {
    const { status } = useSession();

    if (status === "authenticated" || status === "loading") return null;

    return (
        <Link href="/login" className="text-xl text-white bg-green-700 p-1.5 rounded-sm">ورود</Link>
    )
}