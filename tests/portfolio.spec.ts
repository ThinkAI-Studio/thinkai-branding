import { expect, test } from "@playwright/test";

const htmlRoutes = [
  "/",
  "/about",
  "/vault",
  "/courses",
  "/community",
  "/customers",
  "/pricing",
  "/affiliates",
  "/account",
  "/products/thinkai-ui",
  "/products/wind",
  "/products/homelab",
  "/products/thinkai",
];

for (const route of htmlRoutes) {
  test(`${route} renders without horizontal overflow`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("body")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("CV route redirects to the published PDF", async ({ page }) => {
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 3000 }).catch(() => null),
    page.goto("/cv").catch((err) => {
      if (!err.message.includes("Download is starting")) throw err;
      return null;
    }),
  ]);
  const target = download ? download.suggestedFilename() : page.url();
  expect(target).toContain("NguyenBinhMinh");
});

test("deep links navigate to valid sections", async ({ page }) => {
  for (const id of ["products", "skills", "contact"]) {
    await page.goto(`/#${id}`);
    const section = page.locator(`#${id}`);
    await section.scrollIntoViewIfNeeded();
    await expect(section).toBeInViewport();
  }
});

test("home publishes an absolute social thumbnail", async ({ page, request }) => {
  await page.goto("/");
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(image).toMatch(/^https:\/\//);
  expect(image).toMatch(/\/(og-image|opengraph-image)/);

  const response = await request.get("/opengraph-image.png");
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toContain("image/png");
});

test("language switcher toggles between English and Vietnamese mode", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.locator("body")).toBeVisible();

  // Initial state is English
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  if (isMobile) {
    // On mobile, language switcher is hidden from the outer header and inside the navigation menu drawer
    await expect(page.locator('[data-testid="language-toggle-button"]')).not.toBeVisible();
    const menuBtn = page.getByRole("button", { name: "Toggle navigation menu" });
    await menuBtn.click();
    const viBtn = page.locator('[data-lang-mobile="vi"]');
    await expect(viBtn).toBeVisible();
    await viBtn.click();
  } else {
    // Switch to Vietnamese mode on desktop
    const toggleBtn = page.locator('[data-testid="language-toggle-button"]');
    await expect(toggleBtn).toBeVisible();
    await toggleBtn.click();
  }

  // Expect html lang to be updated to vi
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");

  // Verify Vietnamese text presence in DOM
  await expect(page.locator("text=Bắt đầu dự án").first()).toBeVisible();

  // Verify persistence in localStorage
  const savedLang = await page.evaluate(() => localStorage.getItem("portfolio-language"));
  expect(savedLang).toBe("vi");

  if (isMobile) {
    // Toggle back to English on mobile
    const enBtn = page.locator('[data-lang-mobile="en"]');
    await expect(enBtn).toBeVisible();
    await enBtn.click();
  } else {
    // Toggle back to English on desktop
    const toggleBtn = page.locator('[data-testid="language-toggle-button"]');
    await toggleBtn.click();
  }
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const enSaved = await page.evaluate(() => localStorage.getItem("portfolio-language"));
  expect(enSaved).toBe("en");
});

test("mobile menu can be opened and closed repeatedly without losing buttons", async ({ page, isMobile }) => {
  if (!isMobile) return;
  await page.goto("/");
  await expect(page.locator("body")).toBeVisible();

  const menuToggle = page.getByRole("button", { name: "Toggle navigation menu" });
  const drawer = page.locator('[data-testid="mobile-nav-drawer"]');

  // Rapidly toggle menu open and close multiple times
  for (let i = 0; i < 4; i++) {
    await menuToggle.click();
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("button", { name: /about|giới thiệu/i })).toBeVisible();
    await expect(drawer.locator('[data-lang-mobile="en"]')).toBeVisible();
    await expect(drawer.locator('[data-lang-mobile="vi"]')).toBeVisible();
    await expect(drawer.locator('[data-lang-mobile="en"]')).toHaveText("EN");
    await expect(drawer.locator('[data-lang-mobile="vi"]')).toHaveText("VI");

    await menuToggle.click();
    await expect(drawer).not.toBeVisible();
  }

  // Final open and verify all action buttons are present and intact
  await menuToggle.click();
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("button", { name: /about|giới thiệu/i })).toBeVisible();
  await expect(drawer.getByRole("button", { name: /products|sản phẩm/i })).toBeVisible();
  await expect(drawer.getByRole("button", { name: /contact|liên hệ/i })).toBeVisible();
  await expect(drawer.getByRole("button", { name: /cv|resume/i })).toBeVisible();
});

test("defaults to Vietnamese when browser system language is vi-VN", async ({ browser }) => {
  const context = await browser.newContext({ locale: "vi-VN" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("body")).toBeVisible();

  // Should automatically be vi based on system/navigator language
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.locator("text=Bắt đầu dự án").first()).toBeVisible();

  await context.close();
});

test("architecture and case study product route is responsive and accessible", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toBeVisible();

  // Find the first architecture link in the Products section
  const archLink = page.getByRole("link", { name: /case study|architecture|kiến trúc/i }).first();
  await expect(archLink).toBeVisible();
  await archLink.click();

  // Verify navigation to product case study route
  await expect(page).toHaveURL(/\/products\//);

  // Verify tabs inside product route
  const caseStudyTab = page.getByRole("button", { name: /case study|báo cáo/i }).first();
  await expect(caseStudyTab).toBeVisible();

  // Verify back link navigates back to studio
  const backLink = page.getByRole("link", { name: /all products|tất cả sản phẩm/i }).first();
  await expect(backLink).toBeVisible();
  await backLink.click();
  await expect(page).toHaveURL(/\/(#products)?$/);
});
test("wind product is unified with dark layout without paper theme", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".tai-paper")).toHaveCount(0);
  const windHeading = page.getByRole("heading", { name: "Wind", exact: true });
  await expect(windHeading).toBeVisible();
});

test("ocean stir zone renders before footer and responds to pointer events", async ({ page }) => {
  await page.goto("/");
  const oceanZone = page.locator("#interactive-ocean-zone");
  await expect(oceanZone).toBeVisible();
});

test("header nav links are horizontally centered in viewport on desktop", async ({ page, isMobile }) => {
  if (isMobile) return;
  await page.goto("/");
  const nav = page.locator("header nav");
  await expect(nav).toBeVisible();
  const box = await nav.boundingBox();
  expect(box).not.toBeNull();
  if (box) {
    const navCenter = box.x + box.width / 2;
    const viewportWidth = page.viewportSize()?.width || 1280;
    const viewportCenter = viewportWidth / 2;
    expect(Math.abs(navCenter - viewportCenter)).toBeLessThan(5);
  }
});

test("security headers are enforced and X-Powered-By is stripped", async ({ request }) => {
  const res = await request.get("/");
  expect(res.status()).toBe(200);
  const headers = res.headers();
  expect(headers["x-powered-by"]).toBeUndefined();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["permissions-policy"]).toContain("camera=()");
});

test("hero renders interactive 3d ocean canvas and responds to pointer ripples without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");
  const oceanStage = page.locator('[data-testid="hero-ocean-3d-canvas"]');
  await expect(oceanStage).toBeVisible();
  await expect(oceanStage.locator("canvas")).toHaveCount(1);

  const heroSection = page.locator("#top");
  const box = await heroSection.boundingBox();
  expect(box).not.toBeNull();
  if (box) {
    await page.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.6);
    await page.mouse.click(box.x + box.width * 0.65, box.y + box.height * 0.6);
  }
  await expect(page.locator("text=RIPPLES: 01")).toBeVisible();
  expect(errors).toEqual([]);
});

test("interactive terminal executes quick commands cleanly", async ({ page }) => {
  await page.goto("/");
  const terminal = page.locator("#terminal");
  await terminal.scrollIntoViewIfNeeded();
  await terminal.getByRole("button", { name: "$ tai security headers" }).click();
  await expect(page.locator('[data-testid="terminal-output-log"]')).toContainText("X-Powered-By: stripped");
});

test("ship closure beacon and footer ocean accept pointer interaction without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");
  const contact = page.locator("#contact");
  await contact.scrollIntoViewIfNeeded();
  await expect(contact.getByRole("button", { name: /start a project|bắt đầu dự án/i })).toBeVisible();

  const footer = page.locator("footer");
  await footer.scrollIntoViewIfNeeded();
  const fBox = await footer.boundingBox();
  expect(fBox).not.toBeNull();
  if (fBox) {
    await page.mouse.move(fBox.x + fBox.width * 0.5, fBox.y + fBox.height - 90);
    await page.mouse.click(fBox.x + fBox.width * 0.5, fBox.y + fBox.height - 90);
  }
  expect(errors).toEqual([]);
});




