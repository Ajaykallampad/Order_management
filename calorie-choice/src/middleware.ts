import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    if (path.startsWith("/super-admin")) {
      if (token?.role !== "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/login", req.url));
      }
    }

    if (path.startsWith("/admin")) {
      if (token?.role !== "BRANCH_ADMIN" && token?.role !== "BRANCH_STAFF") {
        // Redirect super admins who try to access branch pages back to their dashboard
        if (token?.role === "SUPER_ADMIN") {
            return NextResponse.redirect(new URL("/super-admin", req.url));
        }
        return NextResponse.redirect(new URL("/login", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        if (req.nextUrl.pathname.startsWith("/api/auth") || req.nextUrl.pathname === "/login") {
          return true;
        }
        return !!token;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/super-admin/:path*"],
};
