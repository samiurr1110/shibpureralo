import fs from "node:fs";

const categories = JSON.parse(fs.readFileSync("src/_data/categories.json", "utf8"));
const catMap = Object.fromEntries(categories.map((c) => [c.slug, c]));

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

const bnNum = (v) => String(v ?? "").replace(/[0-9]/g, (d) => BN_DIGITS[d]);

// Date parts in Bangladesh time, regardless of the build server's time zone
function dhakaParts(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d)) return null;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka", year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", minute: "2-digit", hour12: false,
  }).formatToParts(d);
  const get = (t) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day"), h: get("hour") % 24, min: get("minute") };
}

function bnDate(date) {
  const p = dhakaParts(date);
  if (!p) return "";
  return `${bnNum(p.d)} ${BN_MONTHS[p.m - 1]} ${bnNum(p.y)}`;
}

function bnTime(date) {
  const p = dhakaParts(date);
  if (!p) return "";
  const period = p.h < 4 ? "রাত" : p.h < 12 ? "সকাল" : p.h < 15 ? "দুপুর" : p.h < 18 ? "বিকেল" : p.h < 20 ? "সন্ধ্যা" : "রাত";
  const h12 = p.h % 12 === 0 ? 12 : p.h % 12;
  return `${period} ${bnNum(h12)}:${bnNum(String(p.min).padStart(2, "0"))}`;
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets", "src/uploads": "uploads", "src/admin": "admin" });

  // All published news, newest first
  eleventyConfig.addCollection("news", (api) =>
    api.getFilteredByGlob("src/news/*.md").filter((n) => !n.data.draft).sort((a, b) => b.date - a.date)
  );
  eleventyConfig.addCollection("gallery", (api) =>
    api.getFilteredByGlob("src/gallery/*.md").sort((a, b) => b.date - a.date)
  );

  eleventyConfig.addFilter("bnNum", bnNum);
  eleventyConfig.addFilter("bnDate", bnDate);
  eleventyConfig.addFilter("bnDateTime", (d) => `${bnDate(d)}, ${bnTime(d)}`);
  eleventyConfig.addFilter("iso", (d) => (d instanceof Date ? d.toISOString() : ""));
  eleventyConfig.addFilter("year", () => bnNum(dhakaParts(new Date()).y));
  eleventyConfig.addFilter("catName", (slug) => catMap[slug]?.name || "সংবাদ");
  eleventyConfig.addFilter("catGroup", (slug) => catMap[slug]?.group || "general");
  eleventyConfig.addFilter("byCat", (arr, slug) => (arr || []).filter((n) => n.data.category === slug));
  eleventyConfig.addFilter("flag", (arr, key) => (arr || []).filter((n) => n.data[key] === true));
  eleventyConfig.addFilter("exclude", (arr, url) => (arr || []).filter((n) => n.url !== url));
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("skip", (arr, n) => (arr || []).slice(n));
  eleventyConfig.addFilter("absUrl", (path, base) => {
    if (!path) return "";
    if (/^https?:\/\//.test(path) || !base) return path;
    return base.replace(/\/$/, "") + path;
  });
  eleventyConfig.addFilter("youtubeId", (url) => {
    const m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "md"],
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
