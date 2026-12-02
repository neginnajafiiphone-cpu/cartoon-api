export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const { image } = req.body || {};
    if (!image) return res.status(400).json({ error: 'No image provided' });

    const PROMPT = "Transform this photo into a high-detail cute 3D Pixar-style animated character figurine. Keep the exact same face, design, colors, markings and personality. Soft rounded 3D clay shapes, big expressive eyes, soft studio lighting, centered. Solid pure white background (#FFFFFF), no background shadows, no text.";
    const apiUrl = 'https://' + 'glif.app' + '/api/mcp';

    const response = await fetch(apiUrl, {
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
            intelligence: "lite"
          }
        }
      })
    });

    const text = await response.text();
    const urlMatch = text.match(/https:\/\/[^\s"'\\]+\.(png|jpg|jpeg|webp)/i);

    if (urlMatch) {
      return res.status(200).json({ imageUrl: urlMatch[0] });
    } else {
      return res.status(500).json({ error: 'No image URL returned', details: text });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
