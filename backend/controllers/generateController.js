/**
 * Calls the Cloudflare Worker from the server so its bearer token never
 * reaches the browser. The image body passes straight through; JSON errors
 * (including our own 429s upstream) are re-issued with the same status.
 */
export async function generateImage(req, res) {
    const prompt = (req.body?.prompt ?? "").trim();

    if (!prompt) {
        return res.status(400).json({ message: "A prompt is required." });
    }

    const url = process.env.WORKER_URL;
    const token = process.env.CLOUDFLARE_AI_TOKEN;
    if (!url || !token) {
        return res.status(500).json({
            message: "Generation is not configured. The server needs WORKER_URL and CLOUDFLARE_AI_TOKEN.",
        });
    }

    try {
        const upstream = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ prompt }),
        });

        if (!upstream.ok) {
            let message = "The image service is having trouble.";
            const text = await upstream.text();
            try {
                message = JSON.parse(text)?.message ?? message;
            } catch {
                if (text) message = text.slice(0, 300);
            }
            return res.status(upstream.status).json({ message });
        }

        const blob = await upstream.blob();
        res.setHeader("Content-Type", blob.type || "image/png");
        res.setHeader("Content-Length", String(blob.size));
        res.send(Buffer.from(await blob.arrayBuffer()));
    } catch (error) {
        res.status(502).json({
            message: "The image service did not answer. Try again in a moment.",
        });
    }
}
