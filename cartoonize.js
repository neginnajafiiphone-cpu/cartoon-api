export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', 'https://printoria-store.myshopify.com/');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const { image } = req.body;
    const PROMPT = `Transform this image into a cute 3D Pixar-style animated character. Keep the same design, colors, markings and personality. Soft rounded 3D shapes, big expressive eyes, soft studio lighting, centered. Solid pure white background (#FFFFFF), no background shadows, no text.`;

    const response = await fetch('https://glif.app', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GLIF_API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/event-stream'
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "compose_project",
          arguments: {
            prompt: `${PROMPT} Reference image: ${image}`,
            intelligence: "smart"
          }
        }
      })
    });

    const data = await response.json();
    const imageUrl = data?.result?.content?.[0]?.text || data?.output;
    res.status(200).json({ imageUrl });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate image' });
  }
}
