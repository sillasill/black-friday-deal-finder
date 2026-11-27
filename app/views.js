// HTML for the deal finder pages. Every value from the data is escaped
// before it reaches the page, and every price shown is computed from the
// deal's own sale and usual prices, so a card can never show a discount
// that does not match its two prices.

import { discountOf, savingOf } from "./filters.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const checkedAt = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }) + " UTC";

const VERDICT_LABEL = {
  "new-low": "NEW LOW",
  strong: "STRONG DEAL",
  routine: "ROUTINE SALE",
};

const VERDICT_BLURB = {
  "new-low": "Lowest price tracked — a genuine bargain.",
  strong: "A real cut below the usual selling price.",
  routine: "A cut off an inflated reference price — check the note.",
};

export function verdictBadge(d) {
  return `<span class="verdict verdict-${d.verdict}" title="${escape(VERDICT_BLURB[d.verdict])}">${VERDICT_LABEL[d.verdict]}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta"><span class="store">${escape(d.store)}</span> · ${escape(d.category)}</p>
  <p class="prices"><span class="sale">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${discountOf(d)}% off</span></p>
  <p class="saving">You save ${usd(savingOf(d))}</p>
  <p class="verdict-row">${verdictBadge(d)}</p>
  <p class="checked">Checked ${checkedAt(d.checked)}</p>
  <p class="actions"><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
</article>`;
}

export function dealRows(deals) {
  if (deals.length === 0) {
    return `<li class="empty">No deal matches those filters. Clear the search or lower the minimum discount.</li>`;
  }
  return deals.map((d) => `<li>${dealCard(d)}</li>`).join("");
}

export function statsBar(deals, total) {
  const saved = deals.reduce((sum, d) => sum + savingOf(d), 0);
  const avg = deals.length ? Math.round(deals.reduce((sum, d) => sum + discountOf(d), 0) / deals.length) : 0;
  const lows = deals.filter((d) => d.verdict === "new-low").length;
  return `<p class="stats"><strong>${deals.length}</strong> of ${total} deals · <strong>${lows}</strong> at new lows · <strong>${usd(Math.round(saved))}</strong> total savings · <strong>${avg}%</strong> average discount</p>`;
}

export function listPage(deals, shown, state) {
  const counts = {};
  for (const d of deals) counts[d.category] = (counts[d.category] ?? 0) + 1;
  const chips = ["All", ...Object.keys(counts)]
    .map(
      (c) =>
        `<button type="button" class="chip${state.category === c ? " active" : ""}" data-cat="${escape(c)}">${escape(c)}${c === "All" ? "" : ` (${counts[c]})`}</button>`,
    )
    .join("");
  const stores = ["All", ...new Set(deals.map((d) => d.store))];
  const storeOptions = stores
    .map((s) => `<option value="${escape(s)}"${state.store === s ? " selected" : ""}>${escape(s)}</option>`)
    .join("");
  const discounts = [0, 20, 30, 40, 50];
  const discountOptions = discounts
    .map(
      (p) =>
        `<option value="${p}"${state.minDiscount === p ? " selected" : ""}>${p === 0 ? "Any discount" : `${p}% off or more`}</option>`,
    )
    .join("");
  const sorts = { discount: "Biggest discount", saving: "Biggest saving ($)", price: "Lowest price", verdict: "Best verdict first" };
  const sortOptions = Object.entries(sorts)
    .map(([v, label]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`)
    .join("");
  return `<h1>Black Friday deals, checked today</h1>
<p class="lede">Every price below was read by our agent on 27 November 2026 and is shown with the store it came from, the usual price, and an honest verdict on whether it is really a deal.</p>
<section class="controls" aria-label="Search and filter deals">
  <label class="search">Search deals <input id="search" type="search" placeholder="Try “AirPods”, “OLED” or “vacuum”" value="${escape(state.q)}"></label>
  <div class="chips" role="group" aria-label="Filter by category">${chips}</div>
  <div class="selects">
    <label>Store <select id="store">${storeOptions}</select></label>
    <label>Discount <select id="min-discount">${discountOptions}</select></label>
    <label>Sort by <select id="sort">${sortOptions}</select></label>
  </div>
</section>
${statsBar(shown, deals.length)}
<ul class="deals">${dealRows(shown)}</ul>`;
}

export function dealPage(d) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store">${escape(d.store)}</span> · ${escape(d.category)}</p>
  <p class="prices big"><span class="sale">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${discountOf(d)}% off</span></p>
  <p class="saving">You save ${usd(savingOf(d))} off the usual price of ${usd(d.was)}.</p>
  <p class="verdict-row">${verdictBadge(d)} <span class="verdict-why">${escape(VERDICT_BLURB[d.verdict])}</span></p>
  <h2>Why this verdict</h2>
  <p>${escape(d.note)}</p>
  <h2>How it was checked</h2>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Price checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="actions"><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">View it at ${escape(d.store)} ↗</a></p>
  <p class="fineprint">Prices change fast on Black Friday — confirm the price at the store before you buy. This site takes no payment and earns nothing from the link.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
