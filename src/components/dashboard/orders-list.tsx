"use client"

import { useAppSelector } from "@/src/redux/store/hooks";
import { useGetOrdersQuery } from "@/src/redux/store/api";
import { useState } from "react";
import OrderItem from "./order-item";

export default function OrderList() {
    const activeStoreId = useAppSelector(state => state.store.activeStoreId);
    const [page, setPage] = useState(1);

    const { data, isLoading, isFetching, isError } = useGetOrdersQuery(
        { storeId: activeStoreId ?? "", page, limit: 10 },
        { skip: !activeStoreId }
    );

    if (!activeStoreId) return <p>ابتدا یک فروشگاه انتخاب کنید.</p>;
    if (isLoading) return <p>در حال بارگذاری سفارشات...</p>;
    if (isError) return <p>خطا در دریافت سفارشات</p>;
    if (!data || data.items.length === 0) return <p>هیچ سفارشی یافت نشد.</p>;


    return (
        <div>
            <h2>
                سفارشات
                {isFetching && <span> (در حال بروزرسانی...)</span>}
            </h2>

            <p>
                صفحه {data.pagination.page} از {data.pagination.totalPages} —
                مجموع {data.pagination.total} سفارش
            </p>

            {data.items.map(order => {
                return <OrderItem order={order} storeId={activeStoreId} key={order.id} />
            })}

            <div>
                <button
                    disabled={!data.pagination.hasPrev}
                    onClick={() => setPage((p) => p - 1)}
                >
                    صفحه قبل
                </button>
                <p>...</p>
                <button
                    disabled={!data.pagination.hasNext}
                    onClick={() => setPage((p) => p + 1)}
                >
                    صفحه بعد
                </button>
            </div>
        </div>
    )
}