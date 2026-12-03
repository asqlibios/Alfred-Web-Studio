import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('.', import.meta.url));
const dist = join(root, 'dist');
const publicDir = join(root, 'public');
// dist only contains reproducible build output. Removing it also drops revoked private assets.
await rm(dist, { recursive: true, force: true, maxRetries: 6, retryDelay: 125 });
await mkdir(dist, { recursive: true });
await cp(publicDir, dist, { recursive: true });
const privateFiles = await readdir(join(publicDir, 'private')).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
  return [];
});
await writeFile(join(dist, 'media-manifest.json'), JSON.stringify(privateFiles));

const pages = [
  ['index', 'سمدان — استوديو الأسطح', 'الرئيسية'],
  ['materials', 'مكتبة الخامات — سمدان', 'الخامات'],
  ['studio', 'صمّم سطحك — سمدان', 'صمّم سطحك'],
  ['portfolio', 'معرض التطبيقات — سمدان', 'المعرض'],
  ['photo', 'ابدأ بصورة المكان — سمدان'],
];
const nav = (name) => pages.slice(1).filter(([, , label]) => label).map(([page, , label]) =>
  `<a href="${page}.html"${name === page ? ' aria-current="page"' : ''}>${label}</a>`).join('');
const wordmark = privateFiles.includes('wordmark.png')
  ? '<img src="private/wordmark.png" width="163" height="67" alt="سمدان SAMDAN">'
  : '<strong>سمدان<small lang="en">SAMDAN</small></strong>';
const [quoteContact, quoteDialog] = await Promise.all(
  ['quote-contact', 'quote-dialog'].map((name) => readFile(join(root, 'src', `${name}.html`), 'utf8')),
);
for (const [page, title] of pages) {
  const source = await readFile(join(root, 'src', `${page}.html`), 'utf8');
  const content = source.replace('<!-- quote-contact -->', () => quoteContact.trim())
    .replace('<!-- quote-dialog -->', () => quoteDialog.trim())
    .replace('<!-- hero-film -->', privateFiles.includes('higgsfield-hero.mp4') ? 'private/higgsfield-hero.mp4' : '')
    .replace('<!-- hero-mobile-film -->', privateFiles.includes('higgsfield-hero-mobile.mp4') ? 'private/higgsfield-hero-mobile.mp4' : '')
    .replace('<!-- hero-poster -->', privateFiles.includes('higgsfield-poster.webp')
      ? '<img src="private/higgsfield-poster.webp" alt="" fetchpriority="high" width="1440" height="813">'
      : '<i></i><i></i><i></i>');
  await writeFile(join(dist, `${page}.html`), `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#142b3b">
<title>${title}</title>
<link rel="icon" href="assets/icon.svg">
<link rel="stylesheet" href="site.css">
<script type="module" src="bundle/site.js"></script>
</head>
<body data-page="${page}">
<a class="skip" href="#main">انتقل إلى المحتوى</a>
<header class="header"><div class="header-inner">
  <a class="brand" href="index.html" aria-label="سمدان · الرئيسية">${wordmark}</a>
  <nav aria-label="التنقل الرئيسي">${nav(page)}</nav>
  <a class="header-cta" href="studio.html#quote">جهّز طلبك <span aria-hidden="true">↖</span></a>
</div></header>
<main id="main">${content}</main>
<footer class="footer"><div class="wrap footer-inner">
  <div><strong>مصنع سمدان</strong><p>الرياض · حي السلي · صناعية الرميح</p></div>
  <p>معاينة خاصة · تجربة خامات وطلبات محلية</p>
</div></footer>
<noscript><p class="wrap">فعّل JavaScript لاستخدام المعاينة التفاعلية.</p></noscript>
</body></html>`);
}
await cp(join(root, 'src', 'site.css'), join(dist, 'site.css'));
await build({
  absWorkingDir: root,
  entryPoints: ['src/site.mjs'],
  bundle: true,
  splitting: true,
  format: 'esm',
  target: ['es2022'],
  minify: true,
  outdir: 'dist/bundle',
  entryNames: '[name]',
  nodePaths: [join(root, 'node_modules')],
  legalComments: 'linked',
});
console.log(`Built ${pages.length} pages. Private media files available: ${privateFiles.length}.`);
