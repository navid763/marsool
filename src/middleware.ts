import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
    // گرفتن توکن (وضعیت لاگین) کاربر
    const token = await getToken({ req });
    const path = req.nextUrl.pathname;

    // ۱. بررسی صفحات مربوط به احراز هویت (ورود و ثبت‌نام)
    const isAuthPage = path.startsWith("/login") || path.startsWith("/register");

    if (isAuthPage) {
        if (token) {
            if (token.hasStore === false) { // if user has no stores, they make create a store before heading to the dshboard
                return NextResponse.redirect(new URL("/onboarding/create-store", req.url));
            }
            // اگر کاربر لاگین بود، او را به داشبورد ریدایرکت کن
            return NextResponse.redirect(new URL("/dashboard", req.url));
        }
        // در غیر این صورت اجازه بده صفحه لاگین را ببیند
        return NextResponse.next();
    }

    // ۲. بررسی دسترسی مسیرهای ادمین (در صورت وجود در پروژه)
    if (path.startsWith("/admin")) {
        if (token?.role !== "admin") {
            // اگر ادمین نبود، بره به داشبورد (یا صفحه ورود)
            return NextResponse.redirect(new URL("/dashboard", req.url));
        }
    }

    // ۳. بررسی دسترسی مسیرهای داشبورد
    if (path.startsWith("/dashboard")) {
        if (!token) {
            // اگر لاگین نکرده بود، بفرستش برای لاگین
            return NextResponse.redirect(new URL("/login", req.url));
        }
    }

    //protect "/onboarding" path; only users who have no stores can head to onboarding page
    if (path.startsWith("/onboarding/create-store")) {
        if (!token) {
            return NextResponse.redirect(new URL("/login", req.url));
        }
        // ✅ اگر قبلاً فروشگاه ساخته، بفرستش داشبورد
        if (token.hasStore === true) {
            return NextResponse.redirect(new URL("/dashboard", req.url));
        }
        return NextResponse.next();
    }


    if (path.startsWith("/dashboard")) {
        if (!token) {
            return NextResponse.redirect(new URL("/login", req.url));
        }
        // ✅ اگر فروشگاه نداره، بفرستش onboarding
        if (token.hasStore === false) {
            return NextResponse.redirect(new URL("/onboarding/create-store", req.url));
        }
    }

    // برای بقیه مسیرها (مثل صفحه اصلی یا track) اجازه عبور بده
    return NextResponse.next();
}

// حتماً مسیرهای login و register را هم به matcher اضافه کنید
export const config = {
    matcher: [
        "/dashboard/:path*",
        "/admin/:path*",
        "/login",
        "/register",
        "/onboarding/create-store"
    ],
};
