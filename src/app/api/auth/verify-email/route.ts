import { NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiResponse } from "@/src/types/api";

export async function POST(req: Request) {
    try {
        const { token } = await req.json();
        if (!token) {
            return NextResponse.json<ApiResponse>(
                { error: true, message: "توکن یافت نشد", code: "TOKEN_NOT_FOUND" },
                { status: 400 })
        }

        const verificationRec = await prisma.verificationToken.findFirst({ where: { token } });
        if (!verificationRec) {
            return NextResponse.json<ApiResponse>(
                { error: true, message: "توکن نامعتبر", code: "INVALID_TOKEN" },
                { status: 400 })
        }

        if (verificationRec.expires < new Date()) {
            return NextResponse.json<ApiResponse>
                ({ error: true, message: "توکن منقضی شده", code: "TOKEN_EXPIRED" },
                    { status: 400 })
        }

        await prisma.user.update({
            where: { email: verificationRec.identifier },
            data: { emailVerified: true }
        });

        await prisma.verificationToken.delete({
            where: { token, identifier: verificationRec.identifier }
        });


        return NextResponse.json<ApiResponse>(
            { error: false, message: "ایمیل شما با موفقیت تایید شد" },
            { status: 200 });
    } catch (err) {
        return NextResponse.json({ error: "خطا در سرور", errorObject: err }, { status: 500 });

    }
}