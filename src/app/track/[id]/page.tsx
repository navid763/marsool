import { notFound } from "next/navigation";
import prisma from "../../../lib/prisma";

export default async function TrackPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: orderId } = await params;

    const order = await prisma.order.findUnique({
        where: { id: orderId }
    });

    if (!order) return notFound();

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold">وضعیت سفارش شما</h1>
            <p>نام مشتری: {order.customerName}</p>
            <p>وضعیت سفارش: {order.status}</p>
            {order.postalTrackingCode && <p>کد رهگیری پستی: {order.postalTrackingCode}</p>}
        </div>
    );
}