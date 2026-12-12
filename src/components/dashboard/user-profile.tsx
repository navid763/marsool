"use client"
import { useGetUserQuery, useUpdateUserMutation } from "@/src/redux/store/api";
import { useState } from "react";
import { toast } from "sonner";

export default function UserProfile() {
    const { data: user, isLoading, isError } = useGetUserQuery();
    const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();


    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState("");

    const handleSave = async () => {
        if (!name.trim()) {
            toast.error("نام نمیتواند خالی باشد");
            return
        }

        try {
            await updateUser({ name }).unwrap();
            toast.success("نام با موفقیت بروزرسانی شد");
            setIsEditing(false);
        } catch (err) {
            if (err?.data?.code === "INPUT_VALIDATION_ERROR") {
                const errorMessages = Object.values(err.data.details.fieldErrors);
                errorMessages.forEach(mes => {
                    toast.error(mes, { duration: 3000 });
                });
            } else { toast.error("خطا در بروزرسانی نام"); }
            console.error(err);
        }
    }

    if (isLoading) return <p>در حال بارگذاری پروفایل...</p>;
    if (isError) return <p>خطا در دریافت پروفایل</p>;

    return (
        <div className="border border-neutral-200 p-8 mb-8">
            <h3>پروفایل کاربر</h3>
            <p>شماره تلفن: {user?.phone ?? "—"}</p>
            <p>ایمیل: {user?.email ?? "—"}</p>

            {isEditing ? (
                <div className="mt-6 bg-red-50 ">
                    <label>نام: </label>
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="نام خود را وارد کنید"
                    />
                    <button onClick={handleSave} disabled={isUpdating}>
                        {isUpdating ? "در حال ذخیره..." : "ذخیره"}
                    </button>
                    <button onClick={() => setIsEditing(false)}>انصراف</button>
                </div>
            ) : (
                <div>
                    <p>نام: {user?.name ?? "تنظیم نشده"}</p>
                    <button onClick={() => setIsEditing(true)}>ویرایش نام</button>
                </div>
            )}
        </div>
    )
}