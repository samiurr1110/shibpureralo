// শিবপুরের আলো — small helpers: Bangla date, বঙ্গাব্দ, ticker, tabs, share, search
(function () {
  const D = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const bn = (v) => String(v).replace(/[0-9]/g, (d) => D[d]);
  const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
  const DAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
  const BMONTHS = ["বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন", "চৈত্র"];

  // Today's date in Bangladesh time (UTC+6, no daylight saving)
  const now = new Date(Date.now() + 6 * 3600 * 1000);
  const y = now.getUTCFullYear(), m = now.getUTCMonth(), d = now.getUTCDate();

  const today = document.getElementById("bn-today");
  if (today) today.textContent = `${DAYS[now.getUTCDay()]}, ${bn(d)} ${MONTHS[m]} ${bn(y)}`;

  // Bangabda per Bangladesh's revised calendar (2019): 1 Boishakh = 14 April;
  // Boishakh–Ashwin 31 days, Kartik–Magh 30, Falgun 29 (30 in a Gregorian leap year), Chaitra 30.
  function bangabda(y, m, d) {
    const startYear = (m > 3 || (m === 3 && d >= 14)) ? y : y - 1;
    const start = Date.UTC(startYear, 3, 14);
    let days = Math.round((Date.UTC(y, m, d) - start) / 86400000);
    const next = startYear + 1;
    const leap = (next % 4 === 0 && next % 100 !== 0) || next % 400 === 0;
    const lens = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap ? 30 : 29, 30];
    let i = 0;
    while (i < 11 && days >= lens[i]) { days -= lens[i]; i++; }
    return `${bn(days + 1)} ${BMONTHS[i]} ${bn(startYear - 593)} বঙ্গাব্দ`;
  }
  const bEl = document.getElementById("bn-bangabda");
  if (bEl) bEl.textContent = bangabda(y, m, d);

  // Ticker speed depends on text length
  const tick = document.querySelector(".ticker-move");
  if (tick) tick.style.setProperty("--tick-time", Math.max(20, Math.round(tick.scrollWidth / 70)) + "s");

  // Sidebar tabs
  document.querySelectorAll(".tabs").forEach((box) => {
    box.querySelectorAll(".tab-head").forEach((btn) => {
      btn.addEventListener("click", () => {
        box.querySelectorAll(".tab-head, .tab-pane").forEach((el) => el.classList.remove("on"));
        btn.classList.add("on");
        box.querySelector(`[data-pane="${btn.dataset.tab}"]`).classList.add("on");
      });
    });
  });

  // Share buttons
  const url = location.href.split("#")[0];
  document.querySelectorAll(".share").forEach((bar) => {
    const title = bar.dataset.title || document.title;
    const u = encodeURIComponent(url);
    bar.querySelector(".sh-fb").href = `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    bar.querySelector(".sh-wa").href = `https://wa.me/?text=${encodeURIComponent(title + " " + url)}`;
    bar.querySelector(".sh-ms").href = `fb-messenger://share/?link=${u}`;
    const copy = bar.querySelector(".sh-copy");
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(url); copy.textContent = "কপি হয়েছে ✓"; }
      catch (e) { prompt("লিংকটি কপি করুন:", url); }
      setTimeout(() => (copy.textContent = "লিংক কপি"), 2000);
    });
  });

  // Search page
  const results = document.getElementById("search-results");
  if (results) {
    const q = (new URLSearchParams(location.search).get("q") || "").trim();
    const input = document.getElementById("search-q");
    const status = document.getElementById("search-status");
    if (input) input.value = q;
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    if (q) {
      status.textContent = "খোঁজা হচ্ছে...";
      fetch("/search.json").then((r) => r.json()).then((items) => {
        const words = q.toLowerCase().split(/\s+/).filter(Boolean);
        const hits = items.filter((n) => {
          const hay = (n.t + " " + n.s + " " + n.c).toLowerCase();
          return words.every((w) => hay.includes(w));
        });
        status.textContent = hits.length ? `"${q}" — ${bn(hits.length)}টি খবর পাওয়া গেছে` : `"${q}" — কোনো খবর পাওয়া যায়নি`;
        results.innerHTML = hits.slice(0, 50).map((n) =>
          `<article class="card card-row" style="grid-template-columns:1fr"><div class="card-body"><span class="cat cat-general">${esc(n.c)}</span><h3><a href="${esc(n.u)}">${esc(n.t)}</a></h3>${n.s ? `<p>${esc(n.s)}</p>` : ""}<time>${esc(n.d)}</time></div></article>`
        ).join("");
      }).catch(() => { status.textContent = "খোঁজা যায়নি, আবার চেষ্টা করুন।"; });
    }
  }
})();
