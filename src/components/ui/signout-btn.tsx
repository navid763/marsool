"use client"
import { signOut } from 'next-auth/react';
import { useSession } from "next-auth/react";

export default function SignOutBtn() {
    const { status } = useSession();

    if (status === "unauthenticated" || status === "loading") return null;

    return (
        <button
            className="text-xl text-white bg-gray-700 py-1 px-1.5 rounded-sm"
            onClick={() => signOut({ callbackUrl: '/' })}
        >
            خروج</button>
    )
}