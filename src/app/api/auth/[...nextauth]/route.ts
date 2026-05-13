import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/src/lib/prisma";
import bcrypt from "bcrypt";
// import { v4 as uuidv4 } from "uuid";


export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma),

    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    providers: [
        CredentialsProvider({
            id: "phone-otp",
            name: "phone OTP",
            credentials: {
                phone: { label: "Phone", type: "text" },
                code: { label: "Code", type: "text" },
            },
            async authorize(credentials) {
                if (!credentials?.phone || !credentials.code) {
                    throw new Error("شماره تلفن و کد تایید الزامیست")
                }

                const optRecord = await prisma.otpCode.findFirst({
                    where: {
                        phone: credentials.phone,
                        code: credentials.code,
                        verified: false,
                        expiresAt: { gt: new Date() }
                    },
                    orderBy: { createdAt: "desc" }
                });

                if (!optRecord) {
                    throw new Error("کد وارد شده نامعتبر است و یا منقضی شده است.");
                }

                await prisma.otpCode.update({
                    where: { id: optRecord.id },
                    data: { verified: true }
                });

                let user = await prisma.user.findUnique({
                    where: { phone: credentials.phone },
                    include: {
                        stores: {
                            select: { id: true },
                            take: 1
                        }
                    }
                });

                if (!user) {
                    user = await prisma.user.create({
                        data: { phone: credentials.phone },
                        include: {
                            stores: {
                                select: { id: true },
                                take: 1
                            }
                        }
                    });
                }

                return {
                    id: user.id,
                    phone: user.phone,
                    name: user.name,
                    email: user.email,
                    hasStore: user.stores.length > 0
                }
            }
        }),
        CredentialsProvider({
            id: "email-password",
            name: "email password",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("ایمیل و رمز عبور الزامی است.");
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email },
                    include: {
                        stores: {
                            select: { id: true },
                            take: 1,
                            where: { isDeleted: false }
                        }
                    }
                });

                if (!user || !user.password) {
                    throw new Error("کاربری با این مشخصات یافت نشد یا رمز عبور تنظیم نشده است.");
                }

                if (!user.emailVerified) {
                    throw new Error("ایمیل تایید نشده است. با شماره تلفن وارد شوید و ایمیل خود را تایید کنید.");

                }

                const isPassWordValid = await bcrypt.compare(credentials.password, user.password);

                if (!isPassWordValid) {
                    throw new Error("رمز عبور یا ایمیل صحیح نیست!")
                }
                return {
                    id: user.id,
                    phone: user.phone,
                    name: user.name,
                    email: user.email,
                    hasStore: user.stores.length > 0
                };
            }
        }),
    ],


    callbacks: {
        async jwt({ token, user, session, trigger }) {
            if (user) {
                token.id = user.id;
                token.phone = user.phone;
                token.hasStore = user.hasStore;
            }

            if (trigger === "update" && session?.hasStore !== undefined) {
                token.hasStore = session.hasStore;
            }

            return token;
        },

        async session({ session, token }) {
            if (token && session.user) {
                session.user.id = token.id as string;
                session.user.phone = token.phone as string;
                session.user.hasStore = token.hasStore as boolean;
            }
            return session;
        }
    },

    pages: {
        signIn: '/login'
    },
    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };