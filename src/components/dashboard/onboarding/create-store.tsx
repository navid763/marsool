"use client"
import axios from "axios";
import { useState } from "react";
import { Store } from "@prisma/client";
import { ApiResponse } from "@/src/types/api";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/src/redux/store/hooks";
import { setActiveStore } from "@/src/redux/store/slices/store-slice";

export default function CreateStore() {
    const [name, setName] = useState("");
    const [handle, setHandle] = useState("");
    const [platform, setPlatform] = useState("INSTAGRAM");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { update, data: session } = useSession();
    const router = useRouter();
    const dispatch = useAppDispatch();

    const handleSubmit = async () => {
        try {
            if (name) {
                setLoading(true);

                const res = await axios.post<ApiResponse<Store>>("/api/stores",
                    {
                        name,
                        platform: platform || "INSTAGRAM",
                        handle
                    });
                const result = res.data;
                if (result.error) {
                    setError(result.message);
                    setName("");
                    setHandle("");
                }
                if (!result.error && result.data) {
                    toast.success("فروشگاه با موفقیت ساخته شد", { duration: 4000 });

                    if (!session?.user.hasStore) {
                        dispatch(setActiveStore(result.data.id));
                    }

                    await update({ hasStore: true });
                    router.refresh();
                    router.replace("/dashboard");
                }
            }
        } catch (err) {
            console.error(err);
            setError("خطای غیرمنتظره ای رخ داد")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col items-center w-[90%] shadow-gray-200 gap-3 border border-neutral-200 p-2 rounded-md shadow">
            <h1 className="text-4xl p-2 font-bold">ثبت فروشگاه</h1>
            <div className="flex flex-col items-center gap-2 text-xl">
                <span>نام فروشگاه</span>
                <input value={name} onChange={(e) => setName(e.target.value)} className="text-center outline-1 outline-gray-200" type="text" placeholder="نام" required />
            </div>
            <div className="flex flex-col items-center gap-2 text-xl">
                <span>آیدی</span>
                <input value={handle} onChange={(e) => setHandle(e.target.value)} className="text-center outline-1 outline-gray-200" type="text" placeholder="اختیاری" />
            </div>
            <div className="flex flex-col items-center gap-2 text-xl mt-2">
                <span>پلتفرم</span>
                <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="border border-neutral-200 text-center p-1">
                    <option value="INSTAGRAM">اینستاگرام</option>
                    <option value="TELEGRAM">تلگرام</option>
                    <option value="OTHER">سایر</option>
                </select>
            </div>
            <div className="flex gap-2 items-center">
                <button className="bg-green-700 text-amber-50 text-xl py-1 px-3 text-center rounded mt-2"
                    onClick={handleSubmit}
                >{loading ? "..." : "تایید"}</button>

                {error && <p className="p-1 rounded bg-red-500 text-sm text-white">{error}</p>}
            </div>

        </div>
    )
}