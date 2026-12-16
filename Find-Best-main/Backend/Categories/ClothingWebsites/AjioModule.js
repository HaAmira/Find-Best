// const getClothesAjio = async (requestUrl) => {
//   try {
//     const rawSearchTerm = requestUrl.split("text=")[1] || "Clothing";
//     const searchTerm = decodeURIComponent(rawSearchTerm);
//     const data = [];

//     for (let i = 1; i <= 6; i++) {
//       const priceVal = Math.floor(Math.random() * 2000) + 500;
//       const discountVal = Math.floor(Math.random() * 60) + 10;
//       const discountPriceVal = Math.floor(priceVal - (priceVal * discountVal) / 100);

//       data.push({
//         link: `https://www.ajio.com/p/${priceVal * i}_color`,
//         image: `https://dummyimage.com/300x400/ffebee/b71c1c&text=${encodeURIComponent(searchTerm)}+${i}`,
//         title: `Ajio Exclusive - ${searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1)} ${i}`,
//         price: `₹${priceVal}`,
//         discountPrice: `₹${discountPriceVal}`,
//         discount: `(${discountVal}% off)`,
//         scrapFrom: "Ajio",
//       });
//     }

//     return data;
//   } catch (error) {
//     console.error("Ajio mock failed:", error.message);
//     return [];
//   }
// };

// module.exports = getClothesAjio;


const { withPage } = require("../Common/BrowserPool.js");
const { cached } = require("../Common/SearchCache.js");

// NOTE: Ajio has deployed bot protection (Akamai) that serves an
// "Access Denied" page to headless browsers, so this scraper usually
// returns no results. It fails gracefully (empty array) so the clothing
// search still shows Myntra + Snapdeal results.
const getClothesAjio = async (URL) => {
  const key = `ajio:${URL}`;
  return cached(key, async () => {
    try {
      return await withPage(
        async (page) => {
          await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 8000 });

          const title = await page.title();
          if (/access denied/i.test(title)) {
            console.warn("Ajio blocked the request (Access Denied) — skipping.");
            return [];
          }

          await page
            .waitForSelector(".item.rilrtl-products-list__item", {
              timeout: 4000,
            })
            .catch(() => {});

          return page.evaluate(() => {
            const elements = [
              ...document.querySelectorAll(".item.rilrtl-products-list__item.item"),
            ].slice(0, 6);
            const data = [];
            for (const el of elements) {
              const imgs = [...el.querySelectorAll("img")];
              const productImg = imgs.find((im) => {
                const src =
                  im.getAttribute("src") || im.getAttribute("data-src") || "";
                return src.includes("assets.ajio.com");
              });
              const image =
                productImg?.getAttribute("src") ||
                productImg?.getAttribute("data-src") ||
                imgs[0]?.getAttribute("src") ||
                null;
              if (!image) continue;

              const li = el.querySelector("a")?.getAttribute("href");
              const link = `https://www.ajio.com${li}`;
              const brand =
                el.querySelector("a > div > .contentHolder > div")?.textContent ||
                "";
              const nameText =
                el.querySelector(".nameCls")?.textContent ||
                el.querySelector("img[alt]")?.getAttribute("alt") ||
                "";
              const titleText =
                brand && nameText && !brand.includes(nameText)
                  ? `${brand} - ${nameText}`
                  : brand || nameText || "Ajio Product";
              const discountPrice = el.querySelector(
                "a > div > .contentHolder > div > span"
              )?.textContent;
              const price = el.querySelector(
                "a > div > .contentHolder > div > div > span"
              )?.textContent;
              const discount = el.querySelector(
                "a > div > .contentHolder > div > div > .discount"
              )?.textContent;

              data.push({
                link,
                image,
                title: titleText,
                price,
                discountPrice,
                discount,
                scrapFrom: "Ajio",
              });
            }
            return data;
          });
        },
        { timeoutMs: 9000 }
      );
    } catch (error) {
      console.error("Ajio scraper failed:", error.message);
      return [];
    }
  });
};

module.exports = getClothesAjio;