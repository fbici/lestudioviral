export function GET() {
  return Response.json(
    { service: "le-studio-viral-web", status: "ok" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
