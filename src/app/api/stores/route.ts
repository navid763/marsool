import { NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { authOptions } from "../auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { ApiResponse } from "@/src/types/api";
import { Store } from "@prisma/client";


export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" }, { status: 401 })
        }

        const body = await req.json();
        const { name, handle, platform } = body;

        if (!name) {
            return NextResponse.json<ApiResponse>({ error: true, message: "نام فروشگاه الزامیست", code: "STORE_NAME_REQUIRED" },
                { status: 400 }
            );
        }

        const storeExists = await prisma.store.findFirst({
            where: {
                userId: session.user.id,
                OR: [
                    { name: name },
                    ...(handle ? [{ handle: handle }] : [])
                ]
            }
        });

        if (storeExists) {
            return NextResponse.json<ApiResponse>({ error: true, message: "فروشگاه با این مشخصات قبلا ساخته اید", code: "STORE_ALREADY_EXISTS" },
                { status: 400 }
            );
        }

        const store = await prisma.store.create({
            data: {
                name,
                userId: session.user.id,
                handle: handle || null,
                platform: platform || "INSTAGRAM"
            }
        });

        return NextResponse.json<ApiResponse<Store>>({ error: false, message: "فروشگاه با موفقیت ساخته شد", data: store },
            { status: 200 }
        )


    } catch (error) {
        console.error("Error creating store: ", error);
        return NextResponse.json<ApiResponse>({ error: true, message: "server error during creating store", code: "SERVER_ERROR_CREATING_STORE" },
            { status: 500 }
        );
    }
}


export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" }, { status: 401 })
        }

        const stores = await prisma.store.findMany({
            where: { userId: session.user.id }
        });

        // type StoreSummary = {
        //     name: string;
        //     handle: string;
        //     platform: Store['platform'];
        // };
        const storeSummary = stores.map(i => {
            return {
                id: i.id,
                name: i.name,
                handle: i.handle,
                platform: i.platform
            }
        });
        return NextResponse.json<ApiResponse<typeof storeSummary>>(
            { error: false, message: "got user's stores successfully", data: storeSummary },
            { status: 200 });

    } catch (error) {
        console.error("Error getting store: ", error);
        return NextResponse.json<ApiResponse>({ error: true, message: "server error during getting stores", code: "SERVER_ERROR_GETTING_STORE" },
            { status: 500 }
        );
    }
}