import { NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiResponse } from "@/src/types/api";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { phone } = body;

        if (!phone) {
            return NextResponse.json<ApiResponse>(
                { error: true, message: "شماره موبایل الزامی است", code: "PHONE_REQUIRED" },
                { status: 400 });
        }

        if (!normalizePhone(phone)) {
            return NextResponse.json<ApiResponse>(
                { error: true, message: "شماره تلفن نامعتبر است", code: "PHONE_INVALID" },
                { status: 400 });
        }

        const code = Math.floor(10000 + Math.random() * 90000).toString();
        const expiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 min

        await prisma.otpCode.deleteMany({
            where: { phone }
        });


        await prisma.otpCode.create({
            data: {
                phone,
                code,
                expiresAt
            }
        });

        console.log(`successfully sent otp code ${code} to ${phone}`);
        return NextResponse.json<ApiResponse>(
            { error: false, message: "successfully sent otp code", data: null },
            { status: 200 });

    } catch (err) {
        console.error("OTP Error:", err);
        return NextResponse.json<ApiResponse>(
            { error: true, message: "خطا در سرور", code: "SERVER_ERROR" },
            { status: 500 });
    }
}

function normalizePhone(phone: string): string | null {
    const cleaned = phone.replace(/\s+/g, '').trim();

    if (!/^\d+$/.test(cleaned)) { // only numeric characters
        return null;
    }

    if (/^09\d{9}$/.test(cleaned)) {// starts by 0 and has 11 digits
        return cleaned;
    }

    if (/^9\d{9}$/.test(cleaned)) {// starts without 0 and has 10 digits
        return '0' + cleaned;
    }

    return null;
}