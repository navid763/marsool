"use client"
import { useState } from "react";
import type { Order } from "@prisma/client";
import { useUpdateOrderMutation, useDeleteOrderMutation } from "@/src/redux/store/api";
import { toast } from "sonner";
import { OrderStatus } from "@prisma/client";


export default function OrderItem({ order, storeId }: { order: Order, storeId: string }) {
    const STATUS_OPTIONS = Object.values(OrderStatus);

    const [isEditing, setIsEditing] = useState(false);

    const [status, setStatus] = useState(order.status);
    const [postalCode, setPostalCode] = useState(order.postalTrackingCode || "_");

    const [updateOrder, { isLoading: isUpdating }] = useUpdateOrderMutation();
    const [deleteOrder, { isLoading: isDeleting }] = useDeleteOrderMutation();

    const handleUpdate = async () => {

        try {
            await updateOrder({
                id: order.id,
                storeId,
                body: {
                    status: status as Order["status"],
                    postalTrackingCode: postalCode || undefined
                }
            }).unwrap();

            toast.success("سفارش با موفقیت بروزرسانی شد");
            setIsEditing(false);
        } catch (err) {
            toast.error("خطا در بروزرسانی سفارش");
            console.error(err);
        }
    }

    const handleDelete = async () => {
        if (!confirm("آیا از حذف این سفارش اطمینان دارید؟")) return;
        try {
            await deleteOrder({
                id: order.id,
                storeId
            }).unwrap();

            toast.success("سفارش حذف شد", { className: "!bg-green-300 !text-red" });
        } catch (err) {
            toast.error("خطا در حذف سفارش");
            console.error(err);
        }
    }

    return (
        <div className="border border-neutral-300 p-8  mb-8">
            <p>شناسه: {order.id}</p>
            <p>مشتری: {order.customerName ?? "—"}</p>
            <p>تلفن: {order.customerPhone}</p>
            <p>وضعیت: {order.status}</p>
            <p>کد رهگیری پستی: {order.postalTrackingCode ?? "—"}</p>
            <p>مبلغ: {order.totalPrice ?? "—"}</p>

            {isEditing ? (
                <div>
                    <div>
                        <label>وضعیت: </label>
                        <select value={status} onChange={(e) => setStatus(e.target.value as Order["status"])}>
                            {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label>کد رهگیری: </label>
                        <input
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                        />
                    </div>
                    <button onClick={handleUpdate} disabled={isUpdating}>
                        {isUpdating ? "در حال ذخیره..." : "ذخیره"}
                    </button>
                    <button onClick={() => setIsEditing(false)}>انصراف</button>
                </div>
            ) : (
                <div>
                    <button onClick={() => setIsEditing(true)}>ویرایش</button>
                    <button onClick={handleDelete} disabled={isDeleting}>
                        {isDeleting ? "در حال حذف..." : "حذف"}
                    </button>
                </div>
            )}
        </div>
    );

}