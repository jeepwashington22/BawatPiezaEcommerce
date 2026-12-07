const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

export async function GET() {
  if (!API_BASE_URL) {
    return Response.json(
      { error: "The backend URL is not configured for this storefront." },
      { status: 500 },
    );
  }

  try {
    const upstream = await fetch(`${API_BASE_URL}/api/v1/store/reviews`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (error) {
    console.error("[store reviews] Backend request failed:", error);
    return Response.json(
      { error: "Customer reviews could not be loaded right now." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}