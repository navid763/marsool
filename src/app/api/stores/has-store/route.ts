import { NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { authOptions } from "../../auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { ApiResponse } from "@/src/types/api";
import { Store } from "@prisma/client";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" }, { status: 401 })
        }

        const store = await prisma.store.findFirst({
            where: {
                userId: session.user.id
            }
        });

        if (!store) {
            return NextResponse.json<ApiResponse>({ error: true, message: "فروشگاهی برای کاربر پیدا نشد", code: "STORE_NOT_FOUND" },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<Store>>({ error: false, message: "فروشگاه با موفقیت یافت شد", data: store },
            { status: 200 }
        )

    } catch (error) {
        console.error(error);
        return NextResponse.json<ApiResponse>({ error: true, message: "error during finding store", code: "SERVER_ERROR_FINDING_STORE" },
            { status: 400 }
        );
    }

}