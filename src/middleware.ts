import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/about",
  "/pricing", 
  "/docs",
  "/sign-in",
  "/sign-up",
  "/setup",
  "/api/webhook/clerk",
  "/api/webhook/stripe",
  "/api/ai-status",
]);

export default clerkMiddleware((auth, req) => {
  if (isPublicRoute(req)) return;
  
  // For now, allow all requests to pass through
  return;
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
