import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import createIntlMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";

const locales = ["fr", "en", "es"] as const;
const defaultLocale = "fr";

const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale,
  // Keep URLs without /fr,/en,/es prefixes; locale stored in cookie/headers
  localePrefix: "never",
});

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/notes(.*)",
  "/api/notes(.*)",
  "/api/users(.*)",
  "/api/spaces(.*)",
  "/api/ai(.*)",
]);

export default clerkMiddleware((auth, req) => {
  const { pathname } = req.nextUrl;

  if (isProtectedRoute(req)) {
    auth.protect();
  }

  // Skip intl handling for API/static assets
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/trpc") ||
    pathname.startsWith("/_next") ||
    pathname.match(
      /\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)$/
    )
  ) {
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/notes") ||
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up") ||
    pathname.startsWith("/clerk")
  ) {
    return NextResponse.next();
  }

  return intlMiddleware(req);
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
