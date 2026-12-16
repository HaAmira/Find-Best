// const getelectronicdesc = async (requestUrl) => {
//   try {
//     let searchTerm = "Smartphone";

//     // Use native URL parser to cleanly isolate the query parameter
//     try {
//       const parsedUrl = new URL(requestUrl);
//       searchTerm = parsedUrl.searchParams.get("q") || "Smartphone";
//     } catch (e) {
//       searchTerm = requestUrl || "Smartphone";
//     }

//     // Strip out any accidental leftover URL elements or symbols
//     searchTerm = searchTerm.replace(/http[^\s]+/g, "").replace(/[^a-zA-Z0-9 ]/g, "").trim();

//     const data = [];
//     for (let i = 1; i <= 6; i++) {
//       const priceVal = Math.floor(Math.random() * 50000) + 10000;

//       data.push({
//         name: `${searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1)} Pro Max ${i}`,
//         image: `https://dummyimage.com/300x400/eceff1/263238&text=${encodeURIComponent(searchTerm)}+${i}`,
//         price: `Rs. ${priceVal}`,
//         SPEC_SCORE: `${Math.floor(Math.random() * 20) + 80}`,
//         Status: "Available",
//         Ratings: `${(Math.random() * 1 + 4).toFixed(1)} ★`,
//         // Clean direct link to the search results page
//         fullURL: `https://www.91mobiles.com/search_page.php?q=${encodeURIComponent(searchTerm)}`,
//         scrapFrom: "91mobiles (Mock Data)",
//       });
//     }

//     return data;
//   } catch (error) {
//     console.error("Smartphone mock failed:", error.message);
//     return [];
//   }
// };
// module.exports = getelectronicdesc;


const { withPage } = require("../Common/BrowserPool.js");
const { cached } = require("../Common/SearchCache.js");

// 91mobiles redesigned their search page: results are now rendered as
// <article class="product-wdgt"> cards instead of the old
// ".finder_snipet_wrap" Angular widgets. All fields are read from the card.
const getelectronicdesc = async (URL) => {
  const key = `91mobiles:${URL}`;
  return cached(key, async () => {
    try {
      return await withPage(
        async (page) => {
          await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 12000 });
          await page
            .waitForSelector("article.product-wdgt", { timeout: 7000 })
            .catch(() => {});

          return page.evaluate(() => {
            const cards = [
              ...document.querySelectorAll("article.product-wdgt"),
            ].slice(0, 12);
            return cards
              .map((el) => {
                const name = el.querySelector("h2 a")?.textContent.trim() || "";
                const fullURL =
                  el.querySelector("h2 a")?.getAttribute("href") || "";
                const imgEl = el.querySelector(".prd_img img");
                const image =
                  imgEl?.getAttribute("src") ||
                  imgEl?.getAttribute("data-src") ||
                  null;
                const price =
                  el.querySelector(".store_prc")?.textContent.trim() || "N/A";
                const SPEC_SCORE =
                  el.querySelector(".prd_score")?.textContent.trim() || "N/A";
                const Status =
                  el.querySelector(".rl-date")?.textContent.trim() ||
                  "Available";
                // e.g. "4.6/5(16,044 Ratings)" — rating "4.6/5", count 16044
                const ratingRaw =
                  el
                    .querySelector(".user_rating .icn_star")
                    ?.textContent.trim() || "";
                const Ratings = ratingRaw ? ratingRaw.split("(")[0] : "N/A";
                const countMatch = ratingRaw.match(/\(([\d,]+)\s*Ratings?\)/i);
                const RatingCount = countMatch
                  ? parseInt(countMatch[1].replace(/,/g, ""), 10)
                  : 0;

                return {
                  name,
                  image,
                  price,
                  SPEC_SCORE,
                  Status,
                  Ratings,
                  RatingCount,
                  fullURL,
                  scrapFrom: "91mobiles",
                };
              })
              .filter((p) => p.name);
          });
        },
        { timeoutMs: 12000 }
      );
    } catch (error) {
      console.error("91mobiles scraper failed:", error.message);
      return [];
    }
  });
};

module.exports = getelectronicdesc;