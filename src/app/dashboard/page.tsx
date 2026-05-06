"use client"
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Store } from "@prisma/client";
import { ApiResponse } from "@/src/types/api";
import CreateStore from "@/src/components/dashboard/create-store";

const DashboardAuth = () => {
    const { status, data: session } = useSession();
    const router = useRouter();

    const [hasStore, setHasStore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [errorCode, setErrorCode] = useState<string | null>(null);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.replace("/login");
        }
    }, [status])

    useEffect(() => {
        if (status !== "authenticated") return;

        const fetchStore = async () => {
            try {
                const res = await fetch("/api/stores/has-store");
                const result: ApiResponse<Store> = await res.json();
                if (result.error) {
                    setHasStore(false);
                    setErrorCode(result.code || null);
                    return
                }

                if (!result.error) setHasStore(true);

            } catch (err) {
                console.error("Dashboard fetch store error:", err);
                setErrorCode("UNKNOWN_ERROR");
            } finally {
                setLoading(false);
            }
        };

        fetchStore();
    }, [status, router]);

    if (status === "loading" || loading) {
        return (
            <div className="flex min-h-screen text-4xl items-center justify-center">
                در حال بارگذاری داشبورد...
            </div>
        );
    }

    if (!hasStore && errorCode === "STORE_NOT_FOUND") {
        return (
            <div className="flex flex-col min-h-screen w-[90%] items-center">
                <CreateStore onSuccess={() => {
                    setHasStore(true);
                    setErrorCode(null);
                }} />
            </div>

        )
    }

    if (errorCode) {
        return (
            <div className="flex min-h-screen items-center text-4xl justify-center">
                <div className="text-center space-y-2">
                    <p className="text-red-600 font-medium">
                        خطا در دریافت اطلاعات داشبورد
                    </p>
                    <p className="text-sm text-gray-500">
                        کد خطا: {errorCode}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center text-4xl justify-center bg-gray-100">
            <h1 className="text-3xl">dashboard page</h1>
            <div className="text-base text-lg">
                <div>شماره تلفن کاربر</div>
                <div>{session?.user.phone}</div>
            </div>
        </div>
    );
};

export default DashboardAuth;
