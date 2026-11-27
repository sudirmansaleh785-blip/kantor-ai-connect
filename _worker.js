export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        worker: "aktif",
        secret: !!env.OPENAI_API_KEY
      });
    }

    if (url.pathname === "/api/director" && request.method === "POST") {
      if (!env.OPENAI_API_KEY) {
        return Response.json({ error: "OPENAI_API_KEY belum terpasang" }, { status: 500 });
      }

      try {
        const body = await request.json();

        const ai = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: "Anda adalah Direktur AI KANTOR, asisten manajemen bisnis yang profesional, cerdas, analitis, praktis dan berbahasa Indonesia. Berikan jawaban terstruktur, jelas dan dapat dilaksanakan."
              },
              {
                role: "user",
                content: body.command || ""
              }
            ],
            temperature: 0.7
          })
        });

        const result = await ai.json();

        if (!ai.ok) {
          return Response.json({
            error: result.error?.message || "Kesalahan API OpenAI"
          }, { status: ai.status });
        }

        return Response.json({
          result: result.choices?.[0]?.message?.content || "AI tidak memberikan jawaban."
        });

      } catch (e) {
        return Response.json({ error: e.message }, { status: 500 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
