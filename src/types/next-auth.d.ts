import { DefaultSession, DefaultUser } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            phone?: string | null;
            hasStore: boolean;
        } & DefaultSession["user"];
    }

    interface User extends DefaultUser {
        phone?: string | null;
        hasStore?: boolean
    }
}

declare module "next-auth/jwt" {
    interface JWT extends DefaultJWT {
        id: string;
        phone?: string | null;
        hasStore?: boolean;
    }
}
