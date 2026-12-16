const { withPage } = require("./BrowserPool.js");
const { cached } = require("./SearchCache.js");

// Scrape real customer-review text for a product. Only Amazon and Flipkart
// expose enough review text to be worth scraping; other sources return [].
// Called only for the TOP-ranked products (not the whole catalog) to keep
// the extra scrape time bounded.

const fetchAmazonReviews = async (page, url) => {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 10000 });
  await page
    .waitForSelector('[data-hook="review"]', { timeout: 4500 })
    .catch(() => {});
  return page.evaluate(() => {
    return [...document.querySelectorAll('[data-hook="review"]')]
      .slice(0, 6)
      .map((r) => ({
        stars:
          r
            .querySelector('[data-hook="review-star-rating"]')
            ?.textContent.trim()
            .split(" ")[0] || null,
        title:
          r.querySelector('[data-hook="reviewTitle"]')?.textContent.trim() ||
          "",
        text:
          r
            .querySelector('[data-hook="reviewText"]')
            ?.textContent.replace(/\s+/g, " ")
            // strip Amazon's screen-reader boilerplate
            .replace(
              /Brief content visible, double tap to read full content\.\s*Full content visible, double tap to read brief content\./g,
              ""
            )
            .trim()
            .slice(0, 400) || "",
      }))
      .filter((r) => r.text);
  });
};

const fetchFlipkartReviews = async (page, url) => {
  // Flipkart has a dedicated reviews page: swap /p/ for /product-reviews/
  const reviewsUrl = url.replace("/p/", "/product-reviews/");
  await page.goto(reviewsUrl, { waitUntil: "domcontentloaded", timeout: 10000 });
  await page
    .waitForFunction(
      () =>
        [...document.querySelectorAll("div, p")].some(
          (d) => !d.querySelector("div") && d.textContent.trim().length > 60
        ),
      { timeout: 4500 }
    )
    .catch(() => {});
  return page.evaluate(() => {
    // Class names rotate on Flipkart, so use a structural heuristic:
    // review bodies are text-only blocks of moderate length.
    return [...document.querySelectorAll("div, p")]
      .filter(
        (d) =>
          !d.querySelector("div") &&
          d.textContent.trim().length > 60 &&
          d.textContent.trim().length < 2000
      )
      .slice(0, 6)
      .map((d) => ({
        stars: null,
        title: "",
        text: d.textContent.replace(/\s+/g, " ").trim().slice(0, 400),
      }));
  });
};

/**
 * Fetch reviews for several products in parallel using the shared warm browser.
 * @param {Array<{link: string}>} products
 * @returns {Array<Array<{stars, title, text}>>} reviews per product (same order)
 */
const fetchReviewsForProducts = async (products) => {
  return Promise.all(
    products.map(async (product) => {
      const url = product.link || "";
      let fetcher = null;
      if (url.includes("amazon.in")) fetcher = fetchAmazonReviews;
      else if (url.includes("flipkart.com")) fetcher = fetchFlipkartReviews;
      if (!fetcher) return [];

      return cached(`reviews:${url}`, async () => {
        try {
          return await withPage((page) => fetcher(page, url), {
            timeoutMs: 11000,
          });
        } catch (err) {
          console.error(`Review scrape failed for ${url}:`, err.message);
          return [];
        }
      });
    })
  );
};

module.exports = { fetchReviewsForProducts };