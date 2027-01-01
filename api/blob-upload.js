export async function POST() {
  return new Response(JSON.stringify({
    error: "AI audio uploads are not available yet.",
    code: "AI_UPLOAD_COMING_SOON"
  }), {
    status: 503,
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}

// This public signed-upload endpoint stays disabled until verified
// authentication, strict upload limits, and abuse controls are added.
