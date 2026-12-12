// Renders public/og-default.png (1200x630), the social card used when a page
// has no image of its own. Run with `node scripts/og-image.mjs` after changing it.
import { chromium } from 'playwright';

const html = `<!doctype html><html><head><style>
  body{margin:0;width:1200px;height:630px;background:#121416;color:#e6e4dd;
    font-family:ui-monospace,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace;
    display:flex;flex-direction:column;justify-content:space-between;padding:72px 80px;box-sizing:border-box}
  .mark{font-size:120px;font-weight:700;letter-spacing:-4px}
  .mark span{color:#5fd3a6}
  .tag{font-family:system-ui,sans-serif;font-size:40px;color:#a3a7ab;max-width:900px;line-height:1.3}
  .rule{height:6px;width:160px;background:#5fd3a6}
</style></head><body>
  <div class="rule"></div>
  <div><div class="mark">ga2<span>.io</span></div>
  <div class="tag">Projects, build notes and security research by Greg Tew.</div></div>
</body></html>`;

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.screenshot({ path: new URL('../public/og-default.png', import.meta.url).pathname });
await browser.close();
