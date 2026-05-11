"use client"
import { useSession } from "next-auth/react";


const DashboardAuth = () => {
    const { data: session } = useSession();

    return (
        <div className="min-h-screen flex flex-col items-center text-4xl justify-center bg-gray-100">
            <div>سفارشهای من</div>
            <h1 className="text-3xl">dashboard page</h1>
            <div className="text-base ">
                <div>شماره تلفن کاربر</div>
                <div>{session?.user.phone}</div>
            </div>
        </div>
    );
};

export default DashboardAuth;
