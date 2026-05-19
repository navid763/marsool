import { NextRequest, NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { ApiResponse } from "@/src/types/api";
import { Store, Prisma } from "@prisma/client";
import { UpdateStoreSchema } from "@/src/lib/zod/schema";
import { validateInput } from "@/src/lib/zod/validate";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {

    try {
        const { id: storeId } = await params;

        const session = await getServerSession(authOptions);

        if (!session || !session?.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" }, { status: 401 })
        }

        const store = await prisma.store.findFirst({
            where: {
                id: storeId,
                userId: session.user.id
            }
        });


        if (!store) {
            return NextResponse.json<ApiResponse>({ error: true, message: "فروشگاه وجود ندارد", code: "STORE_NOT_FOUND" },
                { status: 404 });
        }

        return NextResponse.json<ApiResponse<Store>>({
            error: false,
            message: "فروشگاه با موفقیت دریافت شد",
            data: store
        }, { status: 200 });

    } catch (error) {
        console.error("Error finding store: ", error);
        return NextResponse.json<ApiResponse>({ error: true, message: "server error during finding store", code: "SERVER_ERROR_FINDING_STORE" },
            { status: 500 }
        );
    }
}


export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: storeId } = await params;

        const session = await getServerSession(authOptions);
        if (!session || !session.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" },
                { status: 401 });
        }

        const body = await req.json();
        const validation = validateInput(UpdateStoreSchema, body);
        if (!validation.success) return validation.response;

        const { name, handle, platform } = validation.data;

        const existingStore = await prisma.store.findFirst({
            where: {
                id: storeId,
                userId: session.user.id
            }
        });

        if (!existingStore) {
            return NextResponse.json<ApiResponse>({ error: true, message: "فروشگاه نامعتبر", code: "STORE_INVALID" },
                { status: 404 });
        }


        const dataToUpdate: Prisma.StoreUpdateInput = {};
        if (name !== undefined) dataToUpdate.name = name;
        if (platform !== undefined) dataToUpdate.platform = platform;
        if (handle !== undefined) dataToUpdate.handle = handle;

        const updatedStore = await prisma.store.update({
            where: { id: storeId },
            data: dataToUpdate
        });

        return NextResponse.json<ApiResponse<Store>>({
            error: false,
            message: "فروشگاه با موفقیت بروزرسانی شد",
            data: updatedStore
        }, { status: 200 });

    } catch (error) {
        console.error("Error updating store: ", error);
        return NextResponse.json({ error: true, message: "خطای سرور در هنگام بروزرسانی" },
            { status: 500 });
    }
}


export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: storeId } = await params;

        const session = await getServerSession(authOptions);

        if (!session || !session?.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" }, { status: 401 })
        }

        const store = await prisma.store.findFirst({
            where: {
                id: storeId,
                userId: session.user.id
            }
        });


        if (!store) {
            return NextResponse.json<ApiResponse>({ error: true, message: "شما دسترسی ویرایش این فروشگاه را ندارید و یا وجود ندارد", code: "FORBIDDEN" },
                { status: 403 });
        }

        await prisma.store.update({
            where: { id: storeId },
            data: { isDeleted: true }
        });


        return NextResponse.json<ApiResponse>({ error: false, message: "فروشگاه با موفقیت حذف شد", },
            { status: 200 });

    } catch (error) {
        console.error("Error deleting store: ", error);
        return NextResponse.json({ error: true, message: "خطای سرور در هنگام حذف" },
            { status: 500 });
    }
}