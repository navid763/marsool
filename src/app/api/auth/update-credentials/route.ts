import { NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import bcrypt from "bcrypt";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../[...nextauth]/route";
import { ApiResponse } from "@/src/types/api";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json<ApiResponse>(
                { error: true, message: "access denied, login first!", code: "ACESS_DENIED" },
                { status: 401 });
        }

        const { email, password } = await req.json();
        const currentUser = await prisma.user.findUnique({ where: { id: session?.user.id } });

        const updateData: { password?: string; email?: string; emailVerified?: boolean } = {};
        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        if (email && email !== currentUser?.email) {
            const emailExists = await prisma.user.findUnique({ where: { email: email } });
            if (emailExists) {
                return NextResponse.json<ApiResponse>(
                    { error: true, message: "email already exists", code: "EMAIL_EXISTS" },
                    { status: 400 });
            }

            updateData.email = email;
            updateData.emailVerified = false;

            const token = crypto.randomUUID();
            await prisma.verificationToken.create({
                data: {
                    identifier: email,
                    token,
                    expires: new Date(Date.now() + (12 * 60 * 60 * 1000)) // 12 hours
                }
            });

            // SEND THE EMAIL VERIFICATION BY AN EMAIL SERVICE LATER
            // for test just logging the email verification
            console.log(`email verification list(test): http://localhost:3000/verify-email?token=${token}`);
        }

        await prisma.user.update({
            where: { id: session?.user.id },
            data: updateData
        });


        return NextResponse.json<ApiResponse>(
            { error: false, message: "اطلاعات با موفقیت بروزرسانی شد. اگر ایمیل را تغییر دادید، لطفا آن را تایید کنید." },
            { status: 200 });

    } catch (err) {
        console.log("error during updating credientials: ", err);

        return NextResponse.json<ApiResponse>(
            { error: true, message: "خطا در سرور", code: "SERVER_ERROR" },
            { status: 500 });
    }

}