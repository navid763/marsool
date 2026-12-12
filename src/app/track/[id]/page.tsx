"use client";
import { useParams } from "next/navigation";
import { useGetTrackOrderQuery } from "@/src/redux/store/api";

const STATUS_LABELS: Record<string, string> = {
    PENDING: "در انتظار بررسی",
    PROCESSING: "در حال پردازش",
    SHIPPED: "ارسال شده",
    DELIVERED: "تحویل داده شده",
    CANCELLED: "لغو شده",
};


const STATUS_COLORS: Record<string, string> = {
    PENDING: "bg-yellow-50 text-yellow-700 border-yellow-200",
    PROCESSING: "bg-blue-50 text-blue-700 border-blue-200",
    SHIPPED: "bg-purple-50 text-purple-700 border-purple-200",
    DELIVERED: "bg-green-50 text-green-700 border-green-200",
    CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

export default function TrackPage() {
    const params = useParams();
    const orderId = params.id as string;

    const { data: order, isLoading, isError } = useGetTrackOrderQuery(orderId, {
        skip: !orderId,
    });

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 font-sans" dir="rtl">
                <div className="animate-pulse flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                    <p className="text-gray-500 text-sm">در حال بارگذاری اطلاعات سفارش...</p>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 font-sans" dir="rtl">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-red-100 text-center max-w-sm w-full mx-4">
                    <p className="text-red-600 font-medium">سفارشی با این شناسه یافت نشد.</p>
                </div>
            </div>
        );
    }

    if (!order) return null;

    const statusColor = STATUS_COLORS[order.status] || "bg-gray-50 text-gray-700 border-gray-200";

    return (
        <div className="min-h-screen w-full sm:w-[50vw] flex items-center justify-center bg-gray-50 p-4 font-sans" dir="rtl">
            <div className="bg-white max-w-lg w-full rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-6 sm:p-8">


                <div className="border-b border-gray-100 pb-5 mb-5 flex justify-between items-center">
                    <h1 className="text-lg font-bold text-gray-800">وضعیت سفارش</h1>
                    <span className="text-xs text-gray-400 font-mono tracking-wider">{orderId.slice(-6).toUpperCase()}#</span>
                </div>


                <div className="space-y-4">
                    {order.customerName && (
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-500">نام مشتری</span>
                            <span className="text-sm font-medium text-gray-900">{order.customerName}</span>
                        </div>
                    )}

                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">وضعیت فعلی</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColor}`}>
                            {STATUS_LABELS[order.status] ?? order.status}
                        </span>
                    </div>

                    {order.postalTrackingCode && (
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-500">کد رهگیری پستی</span>
                            <span className="text-sm font-mono font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-md select-all">
                                {order.postalTrackingCode}
                            </span>
                        </div>
                    )}

                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">تاریخ ثبت</span>
                        <span className="text-sm font-medium text-gray-800">
                            {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                        </span>
                    </div>

                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">آخرین بروزرسانی</span>
                        <span className="text-sm font-medium text-gray-800">
                            {new Date(order.updatedAt).toLocaleDateString("fa-IR")}
                        </span>
                    </div>
                </div>

            </div>
        </div>
    );
}
