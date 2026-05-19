"use client"
import { useAppSelector } from "@/src/redux/store/hooks";
import { useCreateOrderMutation } from "@/src/redux/store/api";
import { useState } from "react";
import { OrderStatus } from "@prisma/client";
import { toast } from "sonner";


const INIT_FORM = {
    customerPhone: "",
    customerName: "",
    description: "",
    totalPrice: ""
};


export default function CreateOrderForm() {

    const [form, setForm] = useState(INIT_FORM);
    const [postalTrackingCode, setPostalTrackingCode] = useState("");
    const [status, setStatus] = useState<OrderStatus>("PENDING");
    const [hasshipped, setHasSipped] = useState(false);

    const activeStoreId = useAppSelector(state => state.store.activeStoreId);
    const [createOrer, { isLoading }] = useCreateOrderMutation();


    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };


    const handleSubmit = async () => {
        if (!activeStoreId) {
            toast.error("فروشگاهی برای ثبت سفارش انتخاب نشده");
            return;
        }

        if (!form.customerPhone) {
            toast.error("شماره تلفن مشتری الزامیست");
            return;
        }

        try {
            await createOrer({
                storeId: activeStoreId,
                customerPhone: form.customerPhone,
                customerName: form.customerName || undefined,
                description: form.description || undefined,
                totalPrice: form.totalPrice ? parseInt(form.totalPrice, 10) : undefined,
                status: status || "PENDING",
                postalTrackingCode: postalTrackingCode || undefined
            }).unwrap();

            toast.success("سفارش با موفقیت ثبت شد");
            setForm(INIT_FORM);
            setPostalTrackingCode("");

        } catch (error) {
            toast.error("خطا در ثبت سفارش");
            console.error(error);
        }
    }

    return (
        <div className="border flex w-full flex-col items-center border-neutral-300 p-6 mb-16 rounded" >
            <h3 className="text-2xl font-bold">ثبت سفارش جدید</h3>

            <div className="p-4 text-lg flex items-center justify-between gap-2 w-full">
                <label>تلفن مشتری : <span className="text-sm text-blue-950 font-bold">(الزامی)</span> </label>
                <input
                    className="p-2 border border-neutral-200 rounded"
                    name="customerPhone"
                    value={form.customerPhone}
                    onChange={handleChange}
                    placeholder="09..."
                />
            </div>

            <div className="p-4 text-lg flex items-center justify-between w-full">
                <label>توضیحات:</label>
                <textarea
                    className="p-2 border border-neutral-200 rounded text-start"
                    name="description"
                    placeholder="نام محصول، مدل و..."
                    value={form.description}
                    onChange={handleChange}
                />
            </div>

            <div className="p-4 text-lg flex items-center justify-between w-full">
                <label>نام مشتری: <span className="text-sm text-neutral-400">(اختیاری)</span> </label>
                <input
                    className="p-2 border border-neutral-200 rounded text-start"
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                />
            </div>

            <div className="p-4 text-lg flex items-center justify-between w-full">
                <label> مبلغ:  <span className="text-sm text-neutral-400">(اختیاری)</span></label>
                <input
                    className="p-2 border border-neutral-200 rounded"
                    name="totalPrice"
                    value={form.totalPrice}
                    onChange={handleChange}
                    type="number"
                />
            </div>


            {hasshipped &&
                <div className=" flex  items-center self-start w-full border border-gray-200 mt-2 shadow-gray-300 bg-neutral-50 rounded px-4">
                    <div className="p-4 text-lg flex items-center justify-between w-full">
                        <label> کد رهگیری پستی: </label>
                        <input
                            className="p-2 borderborder-neutral-200 rounded"
                            name="totalPrice"
                            value={postalTrackingCode}
                            onChange={(e) => {
                                const code = e.target.value;
                                setPostalTrackingCode(code);
                                setStatus(code ? "SHIPPED" : "PENDING");
                            }}
                        />
                    </div>
                    <span
                        className="bg-neutral-500 text-amber-50 text-xs p-1 cursor-pointer"
                        onClick={() => {
                            setHasSipped(false);
                            setStatus("PENDING");
                            setPostalTrackingCode("");
                        }}
                    >یستن</span>
                </div>
            }

            {!hasshipped && <div
                className="bg-green-900 text-white p-1.5 rounded cursor-pointer mt-4"
                onClick={() => setHasSipped(true)}
            >بسته را قبلا پست کرده ام</div>}

            <button className="px-4 py-1 bg-amber-600 rounded text-white mt-4 text-2xl"
                onClick={handleSubmit} disabled={isLoading || !activeStoreId}
            >
                {isLoading ? "در حال ثبت..." : "ثبت سفارش"}
            </button>

        </div>
    );
}
