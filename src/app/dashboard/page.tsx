"use client"
// import { useEffect, useState } from "react";

const DashboardAuth = () => {
    // const [isAuth, setIsAuth] = useState<boolean>(false);
    // const [username, setUsername] = useState<string>("");

    // useEffect(() => {
    //     const auth = localStorage.getItem("isAuth");
    //     const savedUser = localStorage.getItem("username");

    //     if (auth === "true" && savedUser) {
    //         setIsAuth(true);
    //         setUsername(savedUser);
    //     }
    // }, []);

    // const handleLogin = () => {
    //     if (!username) return alert("نام کاربری را وارد کنید");

    //     // شبیه‌سازی لاگین
    //     localStorage.setItem("isAuth", "true");
    //     localStorage.setItem("username", username);
    //     setIsAuth(true);
    // };

    // const handleLogout = () => {
    //     localStorage.clear();
    //     setIsAuth(false);
    //     setUsername("");
    // };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            {/* {!isAuth ? (
                <div className="w-full max-w-sm bg-white rounded-xl shadow p-6">
                    <h1 className="text-xl font-bold text-center mb-6">
                        ورود به داشبورد
                    </h1>

                    <input
                        type="text"
                        placeholder="نام کاربری"
                        className="w-full border rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring focus:ring-blue-300"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <button
                        // onClick={handleLogin}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                    >
                        ورود
                    </button>
                </div>
            ) : (
                <div className="w-full max-w-md bg-white rounded-xl shadow p-6 text-center">
                    <h1 className="text-2xl font-bold mb-2">داشبورد</h1>
                    <p className="text-gray-600 mb-6">
                        خوش آمدی <span className="font-semibold">{username}</span>
                    </p>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="p-4 bg-gray-100 rounded-lg">Widget 1</div>
                        <div className="p-4 bg-gray-100 rounded-lg">Widget 2</div>
                    </div>

                    <button
                        // onClick={handleLogout}
                        className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition"
                    >
                        خروج
                    </button>
                </div>
            )} */}
            <h1 className="text-3xl">dashboard page</h1>
        </div>
    );
};

export default DashboardAuth;
