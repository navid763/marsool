import { NextRequest, NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { ApiResponse, PaginatedData } from "@/src/types/api";
import { Order } from "@prisma/client";
import { CreateOrderSchema } from "@/src/lib/zod/schema";
import { validateInput } from "@/src/lib/zod/validate";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" }, { status: 401 })
        }

        const body = await req.json();
        const validation = validateInput(CreateOrderSchema, body);
        if (!validation.success) return validation.response;

        const {
            customerPhone,
            customerName,
            description,
            status,
            storeId,
            postalTrackingCode,
            totalPrice
        } = validation.data;

        if (!storeId) {
            return NextResponse.json<ApiResponse>({ error: true, message: "فروشگاه جهت ثبت سفارش نیاز است", code: "STORE_REQUIRED" },
                { status: 400 }
            );
        }

        const store = await prisma.store.findFirst({
            where: {
                id: storeId,
                userId: session.user.id //ensure the user who is logged in, owns the store
            }
        });



        if (!store) {
            return NextResponse.json<ApiResponse>({ error: true, message: "دسترسی به این فروشگاه ندارید", code: "STORE_FORBIDDEN" },
                { status: 403 }
            );
        }

        const newOrder = await prisma.order.create({
            data: {
                customerName: customerName || null,
                customerPhone,
                description: description || null,
                status: status || "PENDING",
                postalTrackingCode: postalTrackingCode || null,
                totalPrice: totalPrice || null,
                storeId
            }
        });

        return NextResponse.json<ApiResponse<Order>>({ error: false, message: "سفارش با موفقیت ساخته شد", data: newOrder },
            { status: 200 }
        )

    } catch (error) {
        console.error("Error creating order: ", error);
        return NextResponse.json<ApiResponse>({ error: true, message: "server error during creating order", code: "SERVER_ERROR_CREATING_ORDER" },
            { status: 500 }
        );
    }
}



export async function GET(req: NextRequest) {
    try {
        const searchParams = req.nextUrl.searchParams;
        const storeId = searchParams.get("store-id");

        const pageParam = searchParams.get("page");
        const limitParam = searchParams.get("limit");

        const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);
        const limit = Math.min(
            MAX_PAGE_SIZE,
            Math.max(1, parseInt(limitParam ?? String(DEFAULT_PAGE_SIZE), 10) || DEFAULT_PAGE_SIZE)
        );
        const skip = (page - 1) * limit;

        const session = await getServerSession(authOptions);

        if (!session || !session?.user.id) {
            return NextResponse.json<ApiResponse>({ error: true, message: "احراز هویت ناموفق", code: "NEED_AUTH" }, { status: 401 })
        }

        if (!storeId) {
            return NextResponse.json<ApiResponse>({ error: true, message: "ID فروشگاه مورد نیاز است", code: "STORE_ID_REQUIRED" },
                { status: 400 });
        }

        const store = await prisma.store.findFirst({
            where: {
                id: storeId,
                userId: session.user.id, //ensure the user who has logged in, owns the store
                isDeleted: false
            }
        });

        if (!store) {
            return NextResponse.json<ApiResponse>({ error: true, message: "فروشگاه یافت نشد یا دسترسی به آن ندارید", code: "STORE_NOT_FOUND_OR_FORBIDDEN" },
                { status: 404 });
        }

        const [total, orders] = await prisma.$transaction([
            prisma.order.count({
                where: {
                    storeId: storeId,
                    isDeleted: false
                }
            }),

            prisma.order.findMany({
                where: {
                    storeId: storeId,
                    isDeleted: false
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit
            })
        ])

        const totalPages = Math.ceil(total / limit);


        return NextResponse.json<ApiResponse<PaginatedData<Order>>>(
            {
                error: false,
                message: "successfully got orders",
                data: {
                    items: orders,
                    pagination: {
                        page,
                        limit,
                        total,
                        totalPages,
                        hasNext: page < totalPages,
                        hasPrev: page > 1
                    }
                }
            },
            { status: 200 });


    } catch (error) {
        console.error("Error finding order: ", error);
        return NextResponse.json<ApiResponse>({ error: true, message: "server error during finding order", code: "SERVER_ERROR_FINDING_ORDER" },
            { status: 500 }
        );
    }
}


