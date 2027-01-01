function unavailable() {
  return new Response(JSON.stringify({
    error: "AI Beat Search is not available yet.",
    code: "AI_SEARCH_COMING_SOON"
  }), {
    status: 503,
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}

// Keep this paid AI endpoint disabled until it uses real published
// catalog data, verified user access, and usage limits.
export async function GET() {
  return unavailable();
}

export async function POST() {
  return unavailable();
}
