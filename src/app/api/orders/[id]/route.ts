import { NextRequest, NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { ApiResponse } from "@/src/types/api";
import { Order, Prisma } from "@prisma/client";
import { UpdateOrderSchema } from "@/src/lib/zod/schema";
import { validateInput } from "@/src/lib/zod/validate";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {

    try {
        const { id: orderId } = await params;

        const session = await getServerSession(authOptions);

        if (!session || !session?.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" }, { status: 401 })
        }

        const order = await prisma.order.findUnique({
            where: {
                id: orderId
            },
            include: { store: true }
        });


        if (!order || order.isDeleted || order.store.userId !== session.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "شما دسترسی ویرایش این سفارش را ندارید و یا سفارش وجود ندارد", code: "FORBIDDEN" },
                { status: 403 });
        }

        return NextResponse.json<ApiResponse<Order>>({
            error: false,
            message: "سفارش با موفقیت دریافت شد",
            data: order
        }, { status: 200 });

    } catch (error) {
        console.error("Error finding order: ", error);
        return NextResponse.json<ApiResponse>({ error: true, message: "server error during finding order", code: "SERVER_ERROR_FINDING_ORDER" },
            { status: 500 }
        );
    }
}



export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: orderId } = await params;

        const session = await getServerSession(authOptions);
        if (!session || !session.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" },
                { status: 401 });
        }

        const body = await req.json();
        const validation = validateInput(UpdateOrderSchema, body);

        if (!validation.success) return validation.response;

        const {
            customerPhone,
            customerName,
            description,
            status,
            postalTrackingCode,
            totalPrice
        } = validation.data;

        const existingOrder = await prisma.order.findFirst({
            where: {
                id: orderId,
                isDeleted: false
            },
            include: { store: true }
        });

        if (!existingOrder) {
            return NextResponse.json<ApiResponse>({ error: true, message: "سفارش یافت نشد", code: "ORDER_NOT_FOUND" },
                { status: 404 });
        }

        if (existingOrder.store.userId !== session.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "شما دسترسی ویرایش این سفارش را ندارید", code: "FORBIDDEN" },
                { status: 403 });
        }

        const dataToUpdate: Prisma.OrderUpdateInput = {};
        if (status !== undefined) dataToUpdate.status = status;
        if (postalTrackingCode !== undefined) dataToUpdate.postalTrackingCode = postalTrackingCode;
        if (customerName !== undefined) dataToUpdate.customerName = customerName;
        if (customerPhone !== undefined) dataToUpdate.customerPhone = customerPhone;
        if (description !== undefined) dataToUpdate.description = description;
        if (totalPrice !== undefined) dataToUpdate.totalPrice = totalPrice;

        const updatedOrder = await prisma.order.update({
            where: { id: orderId },
            data: dataToUpdate
        });

        return NextResponse.json<ApiResponse<Order>>({
            error: false,
            message: "سفارش با موفقیت بروزرسانی شد",
            data: updatedOrder
        }, { status: 200 });

    } catch (error) {
        console.error("Error updating order: ", error);
        return NextResponse.json({ error: true, message: "خطای سرور در هنگام بروزرسانی" },
            { status: 500 });
    }
}


export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: orderId } = await params;

        const session = await getServerSession(authOptions);

        if (!session || !session?.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" }, { status: 401 })
        }

        const order = await prisma.order.findFirst({
            where: {
                id: orderId,
                isDeleted: false
            },
            include: { store: true }
        });


        if (!order || order.isDeleted || order.store.userId !== session.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "شما دسترسی ویرایش این سفارش را ندارید و یا سفارش وجود ندارد", code: "FORBIDDEN" },
                { status: 403 });
        }

        await prisma.order.update({
            where: { id: orderId },
            data: { isDeleted: true }
        });


        return NextResponse.json<ApiResponse>({ error: false, message: "سفارش با موفقیت حذف شد", },
            { status: 200 });

    } catch (error) {
        console.error("Error deleting order: ", error);
        return NextResponse.json({ error: true, message: "خطای سرور در هنگام حذف" },
            { status: 500 });
    }
}