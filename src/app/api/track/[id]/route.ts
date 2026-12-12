import { NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiResponse } from "@/src/types/api";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: orderId } = await params;

        const orderToShow = await prisma.order.findFirst({
            where: {
                id: orderId,
                isDeleted: false,
            },
            select: {
                // id: true,
                customerName: true,
                status: true,
                postalTrackingCode: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!orderToShow) {
            return NextResponse.json<ApiResponse>(
                { error: true, message: "سفارشی با این شناسه یافت نشد.", code: "ORDER_NOT_FOUND" },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<typeof orderToShow>>({ error: false, data: orderToShow, message: "seccessfully got the order" },
            { status: 200 });
    } catch (error) {

        console.error("Error fetching tracking info:", error);
        return NextResponse.json<ApiResponse>(
            { error: true, message: "خطایی در سرور رخ داد. لطفا دوباره تلاش کنید.", code: "SERVER_ERROR_TRACKING_ORDER" },
            { status: 500 }
        );
    }
}
