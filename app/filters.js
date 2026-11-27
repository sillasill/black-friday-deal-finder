// Filtering and sorting for the deal list. Pure functions over the deal data,
// so the list page and the detail page share one rule for what counts.

export const CATEGORIES = ["Audio", "Laptops", "TVs", "Wearables", "Gaming", "Home", "Toys", "Smart home"];
export const STORES = ["Amazon", "Best Buy", "Walmart", "Dell", "Google Store"];
export const SORTS = {
  discount: "Biggest discount",
  saving: "Biggest saving ($)",
  price: "Lowest price",
  verdict: "Best verdict first",
};

const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2 };

export function discountOf(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function savingOf(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function matchesQuery(d, q) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(needle);
}

export function applyFilters(deals, state) {
  return deals.filter(
    (d) =>
      matchesQuery(d, state.q) &&
      (state.category === "All" || d.category === state.category) &&
      (state.store === "All" || d.store === state.store) &&
      discountOf(d) >= state.minDiscount,
  );
}

export function sortDeals(deals, sort) {
  const list = [...deals];
  if (sort === "discount") list.sort((a, b) => discountOf(b) - discountOf(a) || savingOf(b) - savingOf(a));
  else if (sort === "saving") list.sort((a, b) => savingOf(b) - savingOf(a));
  else if (sort === "price") list.sort((a, b) => a.price - b.price);
  else if (sort === "verdict") list.sort((a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountOf(b) - discountOf(a));
  return list;
}

export function defaultState() {
  return { q: "", category: "All", store: "All", minDiscount: 0, sort: "discount" };
}

// Read the starting filters from the URL so a link can open a filtered view
// (and so a screenshot can show a filter working): ?q=&cat=&store=&min=&sort=
export function stateFromUrl() {
  const params = new URLSearchParams(location.search);
  const state = defaultState();
  state.q = params.get("q") ?? "";
  const cat = params.get("cat");
  if (cat && (cat === "All" || CATEGORIES.includes(cat))) state.category = cat;
  const store = params.get("store");
  if (store && (store === "All" || STORES.includes(store))) state.store = store;
  const min = Number.parseInt(params.get("min") ?? "0", 10);
  if (Number.isFinite(min) && min >= 0 && min <= 90) state.minDiscount = min;
  const sort = params.get("sort");
  if (sort && sort in SORTS) state.sort = sort;
  return state;
}
