import { NextResponse, type NextRequest } from "next/server";
import { env } from "./lib/worker-env";

export async function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
  const url = (env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL)?.replace(/\/$/, "");
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next();

  const params = new URLSearchParams({
    select: "destination_path,status_code",
    source_path: `eq.${request.nextUrl.pathname}`,
    is_active: "eq.true",
    limit: "1",
  });
  let response: Response;
  try {
    response = await fetch(`${url}/rest/v1/redirects?${params}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not check the configured redirects.", error);
    return NextResponse.next();
  }
  if (!response.ok) {
    console.error("Could not check the configured redirects.", response.status);
    return NextResponse.next();
  }

  const [redirect] = await response.json() as { destination_path: string; status_code: number }[];
  if (!redirect || !redirect.destination_path.startsWith("/") || redirect.destination_path.startsWith("//") || ![301, 302, 307, 308].includes(redirect.status_code)) return NextResponse.next();
  const destination = new URL(redirect.destination_path, request.url);
  if (destination.origin !== request.nextUrl.origin) return NextResponse.next();
  return NextResponse.redirect(destination, redirect.status_code);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|brand/).*)"],
};
