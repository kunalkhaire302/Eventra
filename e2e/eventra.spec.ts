import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const SCREENSHOTS_DIR = path.resolve(import.meta.dirname, "../docs/screenshots");
const shouldSaveScreenshots = process.env.CAPTURE_SCREENSHOTS === "true";

async function snap(page: Page, filename: string) {
  if (!shouldSaveScreenshots) return;
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.addEventListener("load", resolve, { once: true });
              img.addEventListener("error", resolve, { once: true });
            }),
      ),
    );
  });
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, filename), fullPage: false });
}

function trackBrowserErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      // Ignore expected 401 when unauthenticated SPA checks /api/auth/me on /login or /register
      if (text.includes("status of 401")) return;
      errors.push(`console.error: ${text}`);
    }
  });
  return errors;
}

test.describe("Eventra End-to-End Customer, Admin & Security Flows", () => {
  test("Customer workflow: register, login, search, filter, book, verify persistence, and cancel", async ({
    page,
  }) => {
    const errors = trackBrowserErrors(page);
    const uniqueEmail = `e2e.customer.${Date.now()}@eventra.test`;

    // 1. Register page
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
    await snap(page, "02-register.png");

    await page.getByLabel("Full name").fill("E2E Customer");
    await page.getByLabel("Email address").fill(uniqueEmail);
    await page.getByLabel("Password", { exact: true }).fill("CustomerPass123");
    await page.getByRole("button", { name: "Create account" }).click();

    // 2. Event discovery page
    await expect(page).toHaveURL(/\/events/);
    await expect(page.getByRole("heading", { name: "Find your next experience." })).toBeVisible();
    await expect(page.getByText("India Edge & Cloud Systems Summit")).toBeVisible();
    await snap(page, "03-event-discovery.png");

    // 3. Logout & Login check
    await page.getByRole("button", { name: /E2E Customer/i }).click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login/);
    await snap(page, "01-login.png");

    await page.getByLabel("Email address").fill(uniqueEmail);
    await page.getByLabel("Password", { exact: true }).fill("CustomerPass123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/events/);

    // 4. Search + Category + Price filters
    await page.getByRole("button", { name: "Filters" }).click();
    await page.getByRole("button", { name: "Concert", exact: true }).click();
    await page.getByLabel("Min price (₹)").fill("1000");
    await page.getByLabel("Max price (₹)").fill("2000");
    await expect(page.getByText("Monsoon Acoustic Sessions Live")).toBeVisible();
    await snap(page, "04-search-filtering.png");

    // 5. Open Event Details
    await page.getByRole("link", { name: "Monsoon Acoustic Sessions Live" }).first().click();
    await expect(page).toHaveURL(/\/events\/.+/);
    await expect(page.getByText("80 / 80 seats")).toBeVisible();
    await snap(page, "05-event-details.png");

    // 6. Choose quantity = 2
    await page.getByRole("button", { name: "Increase ticket quantity" }).click();
    await expect(page.getByLabel("Number of tickets")).toHaveValue("2");
    await snap(page, "06-ticket-quantity.png");

    // 7. Complete booking
    await page.getByRole("button", { name: "Confirm booking" }).click();
    await expect(page.getByRole("heading", { name: "Booking confirmed" })).toBeVisible();
    await expect(page.getByText("78 / 80 seats")).toBeVisible();
    await snap(page, "07-booking-success.png");

    // 8. My Bookings + cancel dialog
    await page.getByRole("link", { name: "View My Bookings" }).click();
    await expect(page).toHaveURL(/\/bookings/);
    await expect(page.getByText("Monsoon Acoustic Sessions Live")).toBeVisible();
    await snap(page, "08-my-bookings.png");

    // Verify rendered event artwork loads cleanly without broken images
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll("img"))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute("src")),
    );
    expect(brokenImages).toEqual([]);

    await page.getByRole("button", { name: "Cancel booking" }).first().click();
    await expect(page.getByRole("heading", { name: "Cancel ticket reservation?" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("heading", { name: "Cancel ticket reservation?" })).not.toBeVisible();

    await page.getByRole("button", { name: "Cancel booking" }).first().click();
    await expect(page.getByRole("heading", { name: "Cancel ticket reservation?" })).toBeVisible();
    await snap(page, "09-cancellation-dialog.png");

    await page.getByRole("button", { name: "Confirm cancellation" }).click();
    await page.getByRole("tab", { name: /Cancelled/i }).click();
    await expect(page.getByText("Monsoon Acoustic Sessions Live")).toBeVisible();

    // 9. Refresh browser & verify persistence + restored seats
    await page.reload();
    await page.getByRole("tab", { name: /Cancelled/i }).click();
    await expect(page.getByText("Monsoon Acoustic Sessions Live")).toBeVisible();

    await page.goto("/events");
    await page.getByRole("link", { name: "Monsoon Acoustic Sessions Live" }).first().click();
    await expect(page.getByText("80 / 80 seats")).toBeVisible();

    // 10. Responsive viewports & screenshots (320px, 375px, 390px, 768px, 1024px, 1440px, 1920px)
    await page.setViewportSize({ width: 390, height: 844 });
    await snap(page, "16-mobile-booking.png");
    let overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.goto("/events");
    await expect(page.getByRole("heading", { name: "Find your next experience." })).toBeVisible();
    await expect(page.getByText("India Edge & Cloud Systems Summit")).toBeVisible();
    await page.setViewportSize({ width: 375, height: 812 });
    await snap(page, "15-mobile-discovery.png");
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `Unexpected horizontal overflow at ${width}px`).toBe(false);
    }

    // Filter expected 409 Conflict network logs from deliberate duplicate-code & blocked-delete tests
    const unexpectedErrors = errors.filter((e) => !e.includes("status of 409"));
    expect(unexpectedErrors).toEqual([]);
  });

  test("Administrator workflow: overview, create, edit, add seats, duplicate guard, delete policy", async ({
    page,
  }) => {
    const errors = trackBrowserErrors(page);
    const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@eventra.local";
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || "AdminPass123!";
    const uniqueCode = `E2E-ADM-${Date.now().toString().slice(-5)}`;

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/login");
    await page.getByLabel("Email address").fill(adminEmail);
    await page.getByLabel("Password", { exact: true }).fill(adminPassword);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByRole("heading", { name: "Operations overview" })).toBeVisible();
    await snap(page, "10-admin-overview.png");

    await page.getByRole("link", { name: "Manage events" }).click();
    await expect(page).toHaveURL(/\/admin\/events/);
    await expect(page.getByRole("heading", { name: "Event management" })).toBeVisible();
    await expect(page.getByRole("table")).toBeVisible();
    await snap(page, "11-admin-events-table.png");

    // Create event
    await page.getByRole("main").getByRole("link", { name: "Create event" }).click();
    await expect(page).toHaveURL(/\/admin\/events\/new/);
    await page.getByLabel("Event code").fill(uniqueCode);
    await page.getByLabel("Event name").fill("E2E Playwright Festival");
    await page
      .getByLabel("Description")
      .fill("End-to-end automated verification event for Eventra.");
    await page.getByLabel("Venue").fill("Bengaluru Palace Grounds");
    await page.getByLabel("Ticket price (₹ INR)").fill("750");
    await page.getByLabel("Total seat capacity").fill("40");
    await snap(page, "12-admin-create-event.png");
    await page.getByRole("button", { name: "Create event" }).click();

    const table = page.getByRole("table");
    const row = table.locator("tr", { hasText: uniqueCode });
    await expect(page).toHaveURL(/\/admin\/events$/);
    await expect(row).toBeVisible();

    // Edit event
    await row.getByRole("link", { name: /^Edit / }).click();
    await expect(page.getByRole("heading", { name: new RegExp(`Edit event: ${uniqueCode}`) })).toBeVisible();
    await page.getByLabel("Event name").fill("E2E Playwright Festival Updated");
    await snap(page, "13-admin-edit-event.png");
    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(page).toHaveURL(/\/admin\/events$/);
    await expect(row.getByText("E2E Playwright Festival Updated")).toBeVisible();

    // Add seats
    await row.getByRole("button", { name: /^Add seats to / }).click();
    await expect(page.getByRole("heading", { name: "Add seat inventory" })).toBeVisible();
    await page.getByLabel("Seats to add").fill("20");
    await snap(page, "14-admin-add-seats.png");
    await page.getByRole("button", { name: "Add seats" }).click();
    await expect(row.getByText("60 / 60")).toBeVisible();

    // Attempt duplicate event code
    await page.getByRole("main").getByRole("link", { name: "Create event" }).click();
    await page.getByLabel("Event code").fill(uniqueCode);
    await page.getByLabel("Event name").fill("Duplicate Event");
    await page.getByLabel("Description").fill("Duplicate event code should trigger server 409 error.");
    await page.getByLabel("Venue").fill("Mumbai");
    await page.getByRole("button", { name: "Create event" }).click();
    await expect(page.getByRole("alert")).toContainText(uniqueCode);

    // Attempt to delete seeded event with confirmed bookings (EVT-CONF-BLR27) -> blocked
    await page.goto("/admin/events");
    await table.getByRole("button", { name: "Delete India Edge & Cloud Systems Summit" }).click();
    await page.getByRole("button", { name: "Confirm deletion" }).click();
    await expect(page.getByRole("alert")).toContainText("confirmed bookings");
    await page.getByRole("button", { name: "Keep event" }).click();

    // Delete eligible newly created event -> succeeds & absent from customer discovery
    await row.getByRole("button", { name: /^Delete / }).click();
    await page.getByRole("button", { name: "Confirm deletion" }).click();
    await expect(row).not.toBeVisible();

    await page.goto("/events");
    await expect(page.getByText("E2E Playwright Festival Updated")).not.toBeVisible();
    // Filter expected 409 Conflict network logs from deliberate duplicate-code & blocked-delete tests
    const unexpectedErrors = errors.filter((e) => !e.includes("status of 409"));
    expect(unexpectedErrors).toEqual([]);
  });

  test("Security workflow: ordinary user denied admin routes, direct APIs, and cross-user cancellation", async ({
    page,
  }) => {
    const errors = trackBrowserErrors(page);
    const userEmail = process.env.DEMO_USER_EMAIL || "alex@eventra.local";
    const userPassword = process.env.DEMO_USER_PASSWORD || "UserPass123!";

    // Register a second user who tries to touch Alex's bookings
    const secondEmail = `intruder.${Date.now()}@eventra.test`;
    await page.goto("/register");
    await page.getByLabel("Full name").fill("Second User");
    await page.getByLabel("Email address").fill(secondEmail);
    await page.getByLabel("Password", { exact: true }).fill("IntruderPass123");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/events/);

    // Direct admin route navigation denied
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Access restricted" })).toBeVisible();

    // Direct admin API call denied with 403
    const adminApiStatus = await page.evaluate(async () => {
      const res = await fetch("/api/events", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "Eventra",
        },
        body: JSON.stringify({
          eventCode: "HACK-1",
          name: "Unauthorized",
          description: "Should fail",
          venue: "None",
          category: "OTHER",
          startsAt: new Date(Date.now() + 86_400_000).toISOString(),
          ticketPriceMinor: 100,
          totalSeats: 10,
        }),
      });
      return res.status;
    });
    expect(adminApiStatus).toBe(403);

    // Direct cross-user cancel attempt on Alex's seeded booking (20000000-0000-4000-8000-000000000001)
    const crossCancelStatus = await page.evaluate(async () => {
      const res = await fetch("/api/bookings/20000000-0000-4000-8000-000000000001/cancel", {
        method: "POST",
        credentials: "include",
        headers: { "X-Requested-With": "Eventra" },
      });
      return res.status;
    });
    expect(crossCancelStatus).toBe(403);

    // Verify Alex's booking is still CONFIRMED
    await page.goto("/events");
    await page.getByRole("button", { name: /Second User/i }).click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login/);

    await page.getByLabel("Email address").fill(userEmail);
    await page.getByLabel("Password", { exact: true }).fill(userPassword);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/events/);
    await page.goto("/bookings");
    await expect(page.getByText("EVT-SEED001")).toBeVisible();

    // Note: browser logs 403 HTTP resource errors in console when testing direct 403 API fetches, so filter expected 403 network logs
    const unexpectedErrors = errors.filter((e) => !e.includes("403"));
    expect(unexpectedErrors).toEqual([]);
  });
});
