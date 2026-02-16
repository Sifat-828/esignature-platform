import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    // Protect dashboard routes
    if (req.nextUrl.pathname.startsWith("/dashboard") && !req.nextauth.token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized({ req, token }) {
        // Public routes that don't require authentication
        if (req.nextUrl.pathname.startsWith("/sign/")) {
          return true;
        }
        // Dashboard routes require authentication
        if (req.nextUrl.pathname.startsWith("/dashboard")) {
          return token !== null;
        }
        return true;
      },
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/api/dashboard/:path*", "/api/clients/:path*", "/api/templates/:path*", "/api/agreements/send"],
};
