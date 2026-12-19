// Lee una receta desde un link. Casi todas las páginas de recetas incluyen
// los datos en formato schema.org/Recipe (JSON-LD); aquí se extraen.

const minutos = iso => {
  const m = /P(?:\d+D)?T?(?:(\d+)H)?(?:(\d+)M)?/.exec(iso || '');
  return m ? (+(m[1] || 0)) * 60 + (+(m[2] || 0)) || null : null;
};

function buscarReceta(nodo) {
  if (!nodo || typeof nodo !== 'object') return null;
  if (Array.isArray(nodo)) {
    for (const n of nodo) { const r = buscarReceta(n); if (r) return r; }
    return null;
  }
  const tipo = [].concat(nodo['@type'] || []);
  if (tipo.includes('Recipe')) return nodo;
  return buscarReceta(nodo['@graph']) || null;
}

function pasos(instr) {
  const out = [];
  const recorrer = x => {
    if (!x) return;
    if (typeof x === 'string') { x.split(/\n+/).map(s => s.trim()).filter(Boolean).forEach(s => out.push(s)); return; }
    if (Array.isArray(x)) { x.forEach(recorrer); return; }
    if (x.itemListElement) { recorrer(x.itemListElement); return; }
    if (x.text) out.push(String(x.text).trim());
  };
  recorrer(instr);
  return out.map(s => s.replace(/<[^>]+>/g, '').trim()).filter(Boolean);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Usa POST.' });
  const url = String(req.body?.url || '').trim();
  let u;
  try { u = new URL(url); } catch { return res.status(400).json({ error: 'Ese link no es válido.' }); }
  if (!/^https?:$/.test(u.protocol) || /^(localhost|0\.|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[)|\.internal$|\.local$/.test(u.hostname)) {
    return res.status(400).json({ error: 'Ese link no es válido.' });
  }

  try {
    const r = await fetch(u, { signal: AbortSignal.timeout(10000), headers: { 'user-agent': 'Mozilla/5.0 (recetario personal)', 'accept-language': 'es' } });
    if (!r.ok) return res.status(422).json({ error: `La página respondió con error ${r.status}.` });
    const html = (await r.text()).slice(0, 3_000_000);

    const bloques = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    let receta = null;
    for (const b of bloques) {
      try { receta = buscarReceta(JSON.parse(b[1].trim())); } catch { /* bloque mal formado */ }
      if (receta) break;
    }
    if (!receta) return res.status(422).json({ error: 'No encontré una receta legible en esa página. Prueben con otra o pidan una idea.' });

    res.json({
      titulo: receta.name,
      minutos: minutos(receta.totalTime) || minutos(receta.cookTime),
      ingredientes: [].concat(receta.recipeIngredient || []).map(s => String(s).trim()),
      pasos: pasos(receta.recipeInstructions),
    });
  } catch (e) {
    res.status(500).json({ error: 'No pude abrir esa página.' });
  }
}
