"use client"

import { signIn } from "next-auth/react";
import { useState } from "react";
// import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("")

    // const router = useRouter();


    const handleSendOtp = async () => {
        if (phone) {
            const res = await fetch("/api/auth/send-otp", {
                method: "POST",
                body: JSON.stringify({ phone }),
            });
            const data = await res.json();
            console.log("ressss", data);

        }
    };

    const handleLogin = async () => {
        if (otp && phone) {
            await signIn("phone-otp", {
                phone,
                code: otp,
                callbackUrl: "/dashboard"
            });

            // if (res?.ok) {
            //     router.push("/dashboard");
            // }
        }
    }

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const digitsOnly = e.target.value.replace(/\D/g, '');
        setPhone(digitsOnly);
    };

    return (
        <div className="p-10 flex flex-col items-center gap-4 max-w-sm border border-gray-200 rounded-2xl mx-auto ">
            <p className="font-bold">شماره موبایل</p>
            <input
                className="border p-2 text-center"
                placeholder="...09123"
                type="number"
                onChange={handlePhoneChange}
            />
            <button className="bg-blue-500 w-[95%] rounded-sm text-white p-2"
                onClick={handleSendOtp}
            >
                دریافت کد
            </button>

            <input
                className="border p-2 text-center"
                placeholder="کد پیامک"
                onChange={e => setOtp(e.target.value)}
            />
            <button className="bg-green-500 w-[95%] rounded-sm text-white p-2"
                onClick={handleLogin}
            >
                ورود
            </button>
        </div>
    );
}