"use client"

import { useEffect } from "react";
import { useGetStoresQuery } from "@/src/redux/store/api";
import { useAppDispatch, useAppSelector } from "@/src/redux/store/hooks"
import { setActiveStore } from "@/src/redux/store/slices/store-slice";

export default function StoreSelector() {
    const dispatch = useAppDispatch();
    const activeStoreId = useAppSelector((state) => state.store.activeStoreId);

    const { data: stores, isLoading, isError } = useGetStoresQuery();

    useEffect(() => {
        if (stores && stores.length > 0 && !activeStoreId) {
            dispatch(setActiveStore(stores[0].id));
        }
    }, [stores, activeStoreId, dispatch]);

    if (isLoading) return <p>در حال بارگذاری فروشگاه‌ها...</p>;
    if (isError) return <p>خطا در دریافت فروشگاه‌ها</p>;
    if (!stores || stores.length === 0) return <p>هیچ فروشگاهی یافت نشد.</p>;

    return (
        <div className="p-2 border border-neutral-100">
            <label htmlFor="store-select">فروشگاه فعال: </label>
            <select
                id="store-select"
                value={activeStoreId ?? ""}
                onChange={(e) => dispatch(setActiveStore(e.target.value))}
            >
                {stores.map((store) => (
                    <option key={store.id} value={store.id}>
                        {store.name} — {store.platform}
                    </option>
                ))}
            </select>

        </div>
    )
}