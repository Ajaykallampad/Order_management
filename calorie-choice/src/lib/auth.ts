import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/lib/db";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "admin@caloriechoice.in" },
        password: { label: "Password", type: "password", placeholder: "********" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const genericError = new Error("Invalid credentials or account locked.");

        const admin = await prisma.admin.findUnique({
          where: { email: credentials.email },
        });

        if (!admin || !admin.passwordHash) {
          // Dummy compare to avoid timing attack enumeration
          await bcrypt.compare(credentials.password, "$2a$10$XJ.DummyHashHereForTimingAttackPrev1234");
          throw genericError;
        }

        if (admin.lockedUntil && admin.lockedUntil > new Date()) {
          await bcrypt.compare(credentials.password, admin.passwordHash);
          throw genericError;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          admin.passwordHash
        );

        if (!isPasswordValid) {
          const newAttempts = admin.failedLoginAttempts + 1;
          const lockAccount = newAttempts >= 5;
          const lockedUntil = lockAccount ? new Date(Date.now() + 15 * 60 * 1000) : null;

          await prisma.admin.update({
            where: { id: admin.id },
            data: { 
              failedLoginAttempts: newAttempts,
              lockedUntil 
            }
          });

          throw genericError;
        }

        if (admin.status !== "ACTIVE") {
          throw genericError;
        }

        // Reset on success
        await prisma.admin.update({
          where: { id: admin.id },
          data: {
            failedLoginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date()
          }
        });

        return {
          id: admin.id,
          email: admin.email,
          role: admin.role,
          branchId: admin.branchId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.branchId = user.branchId;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.branchId = token.branchId as string | null;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
