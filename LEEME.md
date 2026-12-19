# Qué cocinamos

App para planificar almuerzos en pareja: 14 recetas fáciles y editables, calendario semanal, despensa compartida y lista de compras.

## Archivos

| Archivo | Para qué |
|---|---|
| `index.html` | La app completa (recetas, despensa, compras) |
| `api/importar.js` | Lee una receta desde un link |
| `api/sugerir.js` | Pide una idea de receta a Claude |
| `supabase.sql` | Crea las tablas en Supabase |

## Pasos (unos 15 minutos)

1. **Supabase**: creen un proyecto gratis en supabase.com. Vayan a *SQL Editor*, peguen `supabase.sql` y ejecútenlo.
2. En Supabase, *Project Settings > API*: copien la **Project URL** y la clave **anon public**.
3. Abran `index.html` y completen arriba de todo:
   ```js
   window.MENU_CONFIG = {
     supabaseUrl: 'https://xxxx.supabase.co',
     supabaseKey: 'eyJ...',   // la clave anon, no la service_role
     hogar: 'bastian-y-polola-7k2'  // inventen algo difícil de adivinar
   };
   ```
4. **GitHub**: suban la carpeta a un repo nuevo.
5. **Vercel**: *Add New > Project*, elijan el repo y *Deploy*. No necesita configuración de build.
6. Para las ideas con IA: en Vercel, *Settings > Environment Variables*, agreguen `ANTHROPIC_API_KEY` (de console.anthropic.com) y `HOGAR` con el mismo código que pusieron en `index.html`, y vuelvan a desplegar. `HOGAR` evita que alguien más use su clave. Sin esto, todo lo demás funciona igual.
7. Abran la URL en los dos teléfonos y agréguenla a la pantalla de inicio.

## Notas

- Sin Supabase configurado, la app guarda todo solo en ese navegador.
- La despensa se refresca cada vez que vuelven a abrir la app.
- Es una app sin login: quien tenga la URL podría editar. Para una despensa no es grave; si quieren, después se agrega inicio de sesión.
- Las recetas se editan desde la app (botón Editar). Los cambios a las 14 originales se guardan aparte y se pueden revertir con “Volver a la receta original”.
- La lista de compras toma los almuerzos de la semana que estén mirando en Semana, desde hoy en adelante.
