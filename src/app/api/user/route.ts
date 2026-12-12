import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/app/api/auth/[...nextauth]/route";
import prisma from "@/src/lib/prisma";
import { ApiResponse } from "@/src/types/api";
import { UpdateUserSchema } from "@/src/lib/zod/schema";
import { validateInput } from "@/src/lib/zod/validate";
import type { UserPublicProfile } from "@/src/types/api";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user.id) {
            return NextResponse.json<ApiResponse>(
                { error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" },
                { status: 401 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },

            select: { id: true, name: true, phone: true, email: true },
        });

        if (!user) {
            return NextResponse.json<ApiResponse>(
                { error: true, message: "کاربر یافت نشد", code: "USER_NOT_FOUND" },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<UserPublicProfile>>(
            { error: false, message: "اطلاعات کاربر دریافت شد", data: user },
            { status: 200 }
        );

    } catch (error) {
        console.error("Error fetching user:", error);
        return NextResponse.json<ApiResponse>(
            { error: true, message: "خطای سرور", code: "SERVER_ERROR" },
            { status: 500 }
        );
    }
};




export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user.id) {
            return NextResponse.json<ApiResponse>(
                { error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" },
                { status: 401 }
            );
        }

        const body = await req.json();

        const validation = validateInput(UpdateUserSchema, body);
        if (!validation.success) return validation.response;
        const { name } = validation.data;

        const updatedUser = await prisma.user.update({
            where: { id: session.user.id },
            data: { name },
            select: { id: true, name: true, phone: true, email: true }
        });

        return NextResponse.json<ApiResponse<UserPublicProfile>>(
            { error: false, message: "نام با موفقیت بروزرسانی شد", data: updatedUser },
            { status: 200 }
        );
    } catch (err) {
        console.error("Error updating user:", err);
        return NextResponse.json<ApiResponse>(
            { error: true, message: "خطای سرور", code: "SERVER_ERROR" },
            { status: 500 }
        );
    }
}