export function isClerkConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() &&
    process.env.CLERK_SECRET_KEY?.trim(),
  );
}

export function getApiBaseUrl() {
  return (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");
}

export function getServerAuthConfig() {
  return {
    clerkConfigured: isClerkConfigured(),
    apiBaseUrl: getApiBaseUrl(),
    appEnv: process.env.APP_ENV ?? process.env.NODE_ENV ?? "development",
  };
}
