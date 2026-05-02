import Link from "next/link";

export default async function Index() {

    return (
        <div className="flex flex-col items-center gap-6">
            <h1 className="text-3xl font-bold">NextAuth.js Example</h1>
            <Link href="/login" className="text-xl text-white bg-fuchsia-900 p-1 rounded-sm">LogIn</Link>
            <div>
                This is an example site to demonstrate how to use{" "}
                <Link href="https://nextjs.authjs.dev">NextAuth.js</Link>{" "}
                for authentication. Check out the{" "}
                <Link href="/server-example" className="underline">
                    Server
                </Link>{" "}
                and the{" "}
                <Link href="/client-example" className="underline">
                    Client
                </Link>{" "}
                examples to see how to secure pages and get session data.
            </div>
            <div>
                WebAuthn users are reset on every deploy, do not expect your test user(s)
                to still be available after a few days. It is designed to only
                demonstrate registration, login, and logout briefly.
            </div>
            <div className="flex flex-col rounded-md bg-gray-100">
                <div className="rounded-t-md bg-gray-200 p-4 font-bold">
                    Current Session
                </div>
                <pre className="whitespace-pre-wrap break-all px-4 py-6">
                    kkk
                </pre>
            </div>
        </div>
    )
}
