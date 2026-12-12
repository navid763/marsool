"use client"
import { useSession } from "next-auth/react";
import CreateOrderForm from "@/src/components/dashboard/create-order-form";
import OrderList from "@/src/components/dashboard/orders-list";
import StoreSelector from "@/src/components/dashboard/store-selector";
import UserProfile from "@/src/components/dashboard/user-profile";
import StorePanel from "@/src/components/dashboard/store-panel";

const DashboardAuth = () => {
    const { data: session } = useSession();

    return (
        <div className="min-h-screen w-full sm:w-[50vw] flex flex-col items-center justify-center bg-neutral-50 rounded shadow-lg">
            <h1 className="text-3xl p-1">داشبورد</h1>
            <p>شماره تلفن : {session?.user.phone}</p>

            <UserProfile />
            <hr />

            <StoreSelector />

            <hr />

            <StorePanel />
            <hr />

            <CreateOrderForm />

            <hr />

            <OrderList />
        </div>
    );
};

export default DashboardAuth;