const puppeteer = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");

puppeteer.use(StealthPlugin());

const DEFAULT_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const BLOCKED_RESOURCE_TYPES = new Set([
  "image",
  "stylesheet",
  "font",
  "media",
  "texttrack",
  "object",
  "beacon",
  "csp_report",
  "imageset",
]);

const BLOCKED_HOST_FRAGMENTS = [
  "doubleclick.net",
  "googlesyndication.com",
  "google-analytics.com",
  "googletagmanager.com",
  "facebook.net",
  "hotjar.com",
  "criteo.com",
  "adservice.google",
];

let browserInstance = null;
let launchPromise = null;

/**
 * Returns a shared, warm Chromium browser instance.
 */
const getBrowser = async () => {
  if (browserInstance && browserInstance.connected) {
    return browserInstance;
  }
  if (launchPromise) {
    return launchPromise;
  }

  launchPromise = puppeteer
    .launch({
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--no-first-run",
        "--disable-extensions",
        "--disable-background-networking",
      ],
    })
    .then((browser) => {
      browserInstance = browser;
      browser.on("disconnected", () => {
        if (browserInstance === browser) {
          browserInstance = null;
        }
      });
      return browser;
    })
    .finally(() => {
      launchPromise = null;
    });

  return launchPromise;
};

/**
 * Opens a lightweight tab in the shared browser with image/CSS/font blocking
 * enabled so pages reach DOMContentLoaded much faster.
 */
const withPage = async (fn, { blockResources = true, timeoutMs = 12000 } = {}) => {
  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    page.setDefaultTimeout(timeoutMs);
    page.setDefaultNavigationTimeout(timeoutMs);
    await page.setUserAgent(DEFAULT_UA);

    if (blockResources) {
      await page.setRequestInterception(true);
      page.on("request", (req) => {
        const type = req.resourceType();
        if (BLOCKED_RESOURCE_TYPES.has(type)) {
          return req.abort().catch(() => {});
        }
        const url = req.url();
        if (BLOCKED_HOST_FRAGMENTS.some((frag) => url.includes(frag))) {
          return req.abort().catch(() => {});
        }
        return req.continue().catch(() => {});
      });
    }

    return await fn(page);
  } finally {
    await page.close().catch(() => {});
  }
};

/**
 * Caps a scraper promise so one hung website cannot stall the whole search.
 */
const withDeadline = (promise, ms = 14000, fallback = [], label = "Scraper") => {
  let timer;
  const timeoutPromise = new Promise((resolve) => {
    timer = setTimeout(() => {
      console.warn(`${label} timed out after ${ms}ms — returning fallback.`);
      resolve(fallback);
    }, ms);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
};

const closeBrowser = async () => {
  if (browserInstance) {
    const b = browserInstance;
    browserInstance = null;
    await b.close().catch(() => {});
  }
};

process.once("SIGINT", () => {
  closeBrowser().finally(() => process.exit(0));
});
process.once("SIGTERM", () => {
  closeBrowser().finally(() => process.exit(0));
});

module.exports = { getBrowser, withPage, withDeadline, closeBrowser, DEFAULT_UA };
