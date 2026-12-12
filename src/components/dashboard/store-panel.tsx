"use client";
import { useState } from "react";
import { useUpdateStoreMutation, useDeleteStoreMutation, useGetStoresQuery } from "@/src/redux/store/api";
import { useAppDispatch, useAppSelector } from "@/src/redux/store/hooks";
import { clearActiveStore } from "@/src/redux/store/slices/store-slice";
import { toast } from "sonner";

const PLATFORM_OPTIONS = ["INSTAGRAM", "TELEGRAM", "OTHER"];

export default function StorePanel() {
    const dispatch = useAppDispatch();
    const activeStoreId = useAppSelector((state) => state.store.activeStoreId);


    const { data: stores } = useGetStoresQuery();
    const activeStore = stores?.find((s) => s.id === activeStoreId);

    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState("");
    const [handle, setHandle] = useState("");
    const [platform, setPlatform] = useState("INSTAGRAM");


    // useEffect(() => {
    //     if (activeStore) {
    //         setName(activeStore.name);
    //         setHandle(activeStore.handle ?? "");
    //         setPlatform(activeStore.platform);
    //         setIsEditing(false)
    //     }
    // }, [activeStore]);

    const handleStartEdit = () => {
        if (activeStore) {
            setName(activeStore.name);
            setHandle(activeStore.handle ?? "");
            setPlatform(activeStore.platform);
            setIsEditing(true);
        }
    };


    const [updateStore, { isLoading: isUpdating }] = useUpdateStoreMutation();
    const [deleteStore, { isLoading: isDeleting }] = useDeleteStoreMutation();

    const handleUpdate = async () => {
        if (!activeStoreId || !name.trim()) return;
        try {
            await updateStore({
                id: activeStoreId,
                body: { name, handle: handle || undefined, platform },
            }).unwrap();
            toast.success("فروشگاه با موفقیت بروزرسانی شد");
            setIsEditing(false);

        } catch (err) {
            toast.error("خطا در بروزرسانی فروشگاه");
            console.error(err);
        }
    };

    const handleDelete = async () => {
        if (!activeStoreId) return;
        if (!confirm("آیا از حذف این فروشگاه اطمینان دارید؟ این عمل قابل بازگشت نیست.")) return;

        try {
            await deleteStore({ id: activeStoreId }).unwrap();


            dispatch(clearActiveStore());
            toast.success("فروشگاه با موفقیت حذف شد");
        } catch (err) {
            toast.error("خطا در حذف فروشگاه");
            console.error(err);
        }
    };

    if (!activeStore) return <p>هیچ فروشگاهی انتخاب نشده است.</p>;

    return (
        <div style={{ border: "1px solid #ccc", padding: 12, marginBottom: 16 }}>
            <h3>مدیریت فروشگاه</h3>

            {isEditing ? (
                <div>
                    <div>
                        <label>نام فروشگاه: </label>
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div>
                        <label>آیدی: </label>
                        <input
                            value={handle}
                            onChange={(e) => setHandle(e.target.value)}
                            placeholder="اختیاری"
                        />
                    </div>
                    <div>
                        <label>پلتفرم: </label>
                        <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                            {PLATFORM_OPTIONS.map((p) => (
                                <option key={p} value={p}>{p}</option>
                            ))}
                        </select>
                    </div>
                    <button onClick={handleUpdate} disabled={isUpdating}>
                        {isUpdating ? "در حال ذخیره..." : "ذخیره"}
                    </button>
                    <button onClick={() => setIsEditing(false)}>انصراف</button>
                </div>
            ) : (
                <div>
                    <p>نام: {activeStore.name}</p>
                    <p>آیدی: {activeStore.handle ?? "—"}</p>
                    <p>پلتفرم: {activeStore.platform}</p>
                    <button onClick={handleStartEdit}>ویرایش فروشگاه</button>
                    <button onClick={handleDelete} disabled={isDeleting}>
                        {isDeleting ? "در حال حذف..." : "حذف فروشگاه"}
                    </button>
                </div>
            )}
        </div>
    );
}