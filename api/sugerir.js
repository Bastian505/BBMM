// Pide a Claude una receta fácil con lo que hay en la despensa.
// Requiere la variable de entorno ANTHROPIC_API_KEY en Vercel.

const MODELO = 'claude-haiku-5-5';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Usa POST.' });
  // Si definen HOGAR en Vercel, solo responde a su app (evita que otros gasten sus créditos)
  if (process.env.HOGAR && req.body?.hogar !== process.env.HOGAR) {
    return res.status(403).json({ error: 'Esta app no está autorizada para pedir ideas.' });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Falta configurar ANTHROPIC_API_KEY en Vercel.' });
  }

  const tengo = (req.body?.tengo || []).slice(0, 80).join(', ') || 'casi nada';
  const pref = String(req.body?.preferencia || '').slice(0, 200);

  const prompt = `Somos una pareja en Chile, cocineros novatos. Propón UN almuerzo casero fácil para 2 personas.
Tenemos: ${tengo}. Damos por hecho sal, aceite, ajo, pimienta, comino y orégano.
${pref ? 'Preferencia: ' + pref : ''}
Usa sobre todo lo que tenemos; puede faltar 1 o 2 cosas fáciles de comprar.
Escribe los pasos para principiantes: fuego (bajo, medio, alto), cómo saber que algo está listo, nada de técnicas difíciles.
Responde SOLO con JSON, sin texto extra, con esta forma:
{"titulo":"","minutos":30,"tip":"","antes":["preparación previa"],"ingredientes":["250 g de arroz"],"pasos":[{"texto":"","minutos":0}]}
"minutos" en cada paso es el tiempo de espera de ese paso (0 si no hay).`;

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({ model: MODELO, max_tokens: 1500, messages: [{ role: 'user', content: prompt }] }),
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: 'El servicio de ideas no respondió. Intenten de nuevo.' });
    const texto = j.content?.[0]?.text || '';
    const json = JSON.parse(texto.slice(texto.indexOf('{'), texto.lastIndexOf('}') + 1));
    res.json(json);
  } catch (e) {
    res.status(500).json({ error: 'No pude armar la idea. Intenten de nuevo.' });
  }
}
