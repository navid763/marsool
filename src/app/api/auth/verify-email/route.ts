import { NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";


export async function POST(req: Request) {
    try {
        const { token } = await req.json();
        if (!token) {
            return NextResponse.json({ error: "token not found" }, { status: 400 })
        }

        const verificationRec = await prisma.verificationToken.findFirst({ where: { token } });
        if (!verificationRec) {
            return NextResponse.json({ error: "invalid token" }, { status: 400 })
        }

        if (verificationRec.expires < new Date()) {
            return NextResponse.json({ error: "token has expired" }, { status: 400 })
        }

        await prisma.user.update({
            where: { email: verificationRec.identifier },
            data: { emailVerified: true }
        });

        await prisma.verificationToken.delete({
            where: { token, identifier: verificationRec.identifier }
        });


        return NextResponse.json({ message: "ایمیل شما با موفقیت تایید شد" }, { status: 200 });
    } catch (err) {
        return NextResponse.json({ error: "خطا در سرور", errorObject: err }, { status: 500 });

    }
}