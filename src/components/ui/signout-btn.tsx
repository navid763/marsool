"use client"
import { signOut } from 'next-auth/react';
import { useSession } from "next-auth/react";

export default function SignOutBtn() {
    const { status } = useSession();

    if (status === "unauthenticated") return null;

    if (status === "loading") {
        return <div className="text-xl bg-gray-300 animate-pulse py-1 px-1.5 rounded-sm w-16 h-9"></div>;
    }

    return (
        <button
            className="text-xl text-white bg-gray-700 py-1 px-1.5 rounded-sm"
            onClick={() => signOut({ callbackUrl: '/' })}
        >
            خروج</button>
    )
}