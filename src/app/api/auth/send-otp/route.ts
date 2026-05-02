import { NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { phone } = body;

        if (!phone) {
            return NextResponse.json({ error: "شماره موبایل الزامی است" }, { status: 400 });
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
        return NextResponse.json({ message: "successfully sent otp code" }, { status: 200 });

    } catch (err) {
        console.error("OTP Error:", err);
        return NextResponse.json({ error: "خطا در سرور" }, { status: 500 });
    }
}