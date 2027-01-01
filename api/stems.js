function unavailable() {
  return new Response(JSON.stringify({
    error: "Stem separation is not available yet.",
    code: "STEM_SEPARATION_COMING_SOON"
  }), {
    status: 503,
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}

// Keep this paid AI endpoint disabled until authentication, upload
// ownership checks, quotas, and cost controls are in place.
export async function GET() {
  return unavailable();
}

export async function POST() {
  return unavailable();
}
