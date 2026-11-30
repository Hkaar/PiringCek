// Audit aksesibilitas (axe-core, WCAG 2.2 AA) untuk semua rute, mode terang dan gelap.
// Server harus sudah menyala: `npm run dev` (atau `npm start`), lalu `npm run test:a11y`.
import { chromium } from "playwright-core";
import { AxeBuilder } from "@axe-core/playwright";

const BASE_URL = process.env.A11Y_BASE_URL || "http://127.0.0.1:3000";
const THEMES = ["light", "dark"];
const ROUTES = [
  "/",
  "/masuk/",
  "/daya-terima/",
  "/dasbor/",
  "/scan/",
  "/riwayat/",
  "/rekap/",
  "/insight/",
  "/menu/",
];
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

let browser;
try {
  browser = await chromium.launch();
} catch (e) {
  console.error(`Gagal membuka Chromium: ${e.message.split("\n")[0]}`);
  console.error("Jalankan: npx playwright-core install chromium");
  process.exit(2);
}

const violations = [];
let audited = 0;

async function visit(page, route) {
  await page.goto(BASE_URL + route, { waitUntil: "networkidle" });
  // picu reveal whileInView: gulir ke bawah, lalu kembali
  await page.evaluate(async () => {
    const step = 600;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
}

async function audit(page, theme, label) {
  const isDark = await page.evaluate(() =>
    document.documentElement.classList.contains("dark"),
  );
  if (isDark !== (theme === "dark")) {
    throw new Error(`${label}: tema ${theme} tidak aktif (kelas dark = ${isDark})`);
  }
  const result = await new AxeBuilder({ page })
    .withTags(TAGS)
    .exclude("nextjs-portal")
    .analyze();
  audited += 1;
  for (const v of result.violations) {
    const targets = v.nodes
      .slice(0, 3)
      .map((n) => n.target.join(" "))
      .join(" | ");
    violations.push(
      `[${theme}] ${label} — ${v.id} (${v.impact}): ${v.help} — ${targets}`,
    );
  }
}

for (const theme of THEMES) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  await context.addInitScript((t) => {
    try {
      localStorage.setItem("piringcek:theme", t);
    } catch {}
  }, theme);
  const page = await context.newPage();

  for (const route of ROUTES) {
    await visit(page, route);
    await audit(page, theme, route);

    if (route === "/scan/") {
      await page.getByRole("button", { name: "Ambil foto" }).click();
      await page
        .getByRole("heading", { name: "Hasil analisis" })
        .waitFor({ timeout: 15000 });
      await page.waitForTimeout(800);
      await audit(page, theme, "/scan/ (hasil)");
    }

    if (route === "/menu/") {
      const tabs = page.getByRole("tab");
      const n = await tabs.count();
      for (let i = 0; i < n; i++) {
        const tab = tabs.nth(i);
        const name = ((await tab.textContent()) || `tab ${i + 1}`).trim();
        await tab.click();
        await page.waitForTimeout(500);
        await audit(page, theme, `/menu/ (tab ${name})`);
      }
      await page.getByRole("button", { name: "Tambah Menu Baru" }).click();
      await page.getByRole("dialog").waitFor();
      await page.waitForTimeout(500);
      await audit(page, theme, "/menu/ (dialog tambah)");
    }

    if (route === "/riwayat/") {
      const href = await page
        .locator('a[href*="/riwayat/detail"]')
        .first()
        .getAttribute("href", { timeout: 2000 })
        .catch(() => null);
      if (href) {
        await visit(page, href);
        await audit(page, theme, "/riwayat/detail/");
      } else {
        console.log("lewati detail: tidak ada scan");
      }
    }
  }
  await context.close();
}

await browser.close();

if (violations.length) {
  for (const line of violations) console.log(line);
  console.log(`\na11y: ${violations.length} pelanggaran`);
  process.exit(1);
}
console.log(
  `a11y: 0 pelanggaran di ${audited / THEMES.length} halaman × ${THEMES.length} tema`,
);
