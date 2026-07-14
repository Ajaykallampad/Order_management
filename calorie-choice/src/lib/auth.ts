import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "OTP",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "admin@caloriechoice.in" },
        otp: { label: "OTP", type: "text", placeholder: "123456" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.otp) return null;

        // In a real app, verify the OTP against the database/cache here.
        // For MVP, we mock the OTP validation (e.g., OTP is always "123456").
        if (credentials.otp !== "123456") return null;

        // Check if admin exists
        const admin = await prisma.admin.findUnique({
          where: { email: credentials.email },
        });

        if (admin) {
          return { id: admin.id, email: admin.email };
        }

        // Auto-create first admin if none exists (for easy setup)
        const count = await prisma.admin.count();
        if (count === 0) {
          const newAdmin = await prisma.admin.create({
            data: { email: credentials.email, passwordHash: "mocked" }
          });
          return { id: newAdmin.id, email: newAdmin.email };
        }

        return null;
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET || "fallback-secret-for-development",
};
