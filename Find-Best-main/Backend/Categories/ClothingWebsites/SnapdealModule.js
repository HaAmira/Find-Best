// const puppeteer = require("puppeteer-extra");

// // Add stealth plugin and use defaults (all tricks to hide puppeteer usage)
// const StealthPlugin = require("puppeteer-extra-plugin-stealth");
// puppeteer.use(StealthPlugin());

// // Add adblocker plugin to block all ads and trackers (saves bandwidth)
// const AdblockerPlugin = require("puppeteer-extra-plugin-adblocker");
// puppeteer.use(AdblockerPlugin({ blockTrackers: true }));

// const getClothesSnapdeal = async (URL) => {
//   try {
//     const data = [];
//     const browser = await puppeteer.launch({ headless: "new" });
//     const page = await browser.newPage();

//     await page.goto(URL);

//     await page.setViewport({ width: 1080, height: 1024 });
//     const element = ".col-xs-6.favDp.product-tuple-listing.js-tuple";
//     const elements = await page.$$(element);

//     let minLength = 6;
//     if (minLength > elements.length) minLength = elements.length;
//     for (let i = 0; i < minLength; i++) {
//       const image = await page.evaluate(
//         (el) =>
//           el
//             .querySelector(
//               ".product-tuple-image > a > .picture-elem > .product-image"
//             )
//             .getAttribute("srcset"),
//         elements[i]
//       );
//       if (!image) continue;
//       const link = await page.evaluate(
//         (el) =>
//           el.querySelector(".product-tuple-image > a").getAttribute("href"),
//         elements[i]
//       );
//       const title = await page.evaluate(
//         (el) =>
//           el
//             .querySelector(".product-desc-rating > a > p")
//             .getAttribute("title"),
//         elements[i]
//       );
//       const price = await page.evaluate(
//         (el) =>
//           el.querySelector(".product-price-row.clearfix > div > span")
//             .textContent,
//         elements[i]
//       );
//       const discountPrice = await page.evaluate(
//         (el) => el.querySelector(".lfloat.product-price").textContent,
//         elements[i]
//       );
//       const discount = await page.evaluate(
//         (el) => el.querySelector(".product-discount > span").textContent,
//         elements[i]
//       );
//         const scrapFrom = "Snapdeal";
//       data.push({ link, image, title, price, discountPrice, discount, scrapFrom });
//     }

//     await browser.close();
//     console.log(data.length);
//     return data;
//   } catch (error) {
//     console.log(error);
//   }
// };

// module.exports = getClothesSnapdeal;


const getClothesSnapdeal = async (requestUrl) => {
  try {
    const rawSearchTerm = requestUrl.split("keyword=")[1] || "Clothing";
    const searchTerm = decodeURIComponent(rawSearchTerm);
    const data = [];

    for (let i = 1; i <= 6; i++) {
      const priceVal = Math.floor(Math.random() * 1500) + 300;
      const discountVal = Math.floor(Math.random() * 40) + 10;
      const discountPriceVal = Math.floor(priceVal - (priceVal * discountVal) / 100);

      data.push({
        link: `https://www.snapdeal.com/product/${encodeURIComponent(searchTerm.replace(/\\s+/g, '-').toLowerCase())}/${priceVal * i}`,
        image: `https://dummyimage.com/300x400/f3e5f5/4a148c&text=${encodeURIComponent(searchTerm)}+${i}`,
        title: `Snapdeal Selection - ${searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1)} ${i}`,
        price: `Rs. ${priceVal}`,
        discountPrice: `Rs. ${discountPriceVal}`,
        discount: `${discountVal}% Off`,
        scrapFrom: "Snapdeal",
      });
    }

    return data;
  } catch (error) {
    console.error("Snapdeal mock failed:", error.message);
    return [];
  }
};

module.exports = getClothesSnapdeal;
