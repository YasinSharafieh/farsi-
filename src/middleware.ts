import { defineMiddleware } from 'astro:middleware';
// «هٔ» دونویسه‌ای در سافاری گاهی جابه‌جا می‌نشیند؛ در خروجی به نویسهٔ یکپارچهٔ «ۀ» بدل می‌شود.
export const onRequest = defineMiddleware(async (_, next) => {
  const r = await next();
  if (!r.headers.get('content-type')?.includes('text/html')) return r;
  return new Response((await r.text()).replaceAll('\u0647\u0654', '\u06C0'), r);
});
