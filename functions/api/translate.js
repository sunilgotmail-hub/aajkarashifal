
export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) {
      return Response.json(
        { ok: false, error: "AI binding is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const text = typeof body.text === "string"
      ? body.text.trim()
      : "";

    if (!text) {
      return Response.json(
        { ok: false, error: "Please provide English text." },
        { status: 400 }
      );
    }

    if (text.length > 1800) {
      return Response.json(
        { ok: false, error: "Text limit is 1800 characters." },
        { status: 413 }
      );
    }

    const result = await env.AI.run(
      "@cf/ai4bharat/indictrans2-en-indic-1B",
      {
        text: text,
        target_language: "hin_Deva"
      }
    );

    const translation = result?.translations?.[0];

    if (!translation) {
      return Response.json(
        { ok: false, error: "Translation unavailable." },
        { status: 502 }
      );
    }

    return Response.json({
      ok: true,
      translation: translation
    });

  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: "Translation service temporarily unavailable."
      },
      { status: 502 }
    );
  }
}
