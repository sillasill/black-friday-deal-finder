// The deal finder: hash routes, live search and filters, no network requests.
// The deals live in data.js; this file only renders them and wires the controls.
//
//   #/            the list, with search, category chips, store and discount
//                 filters, and sorting — the starting filters can also come
//                 from the URL (?q=&cat=&store=&min=&sort=)
//   #/deal/<id>   one deal, with its verdict, evidence and check time
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, sortDeals, stateFromUrl } from "./filters.js";
import { dealPage, dealRows, listPage, missingPage, statsBar } from "./views.js";

const app = document.getElementById("app");

function renderList(state) {
  const shown = sortDeals(applyFilters(deals, state), state.sort);
  app.innerHTML = listPage(deals, shown, state);
  const search = document.getElementById("search");
  search.addEventListener("input", () => {
    state.q = search.value;
    rerenderListOnly(state);
  });
  for (const chip of app.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.cat;
      renderList(state);
    });
  }
  document.getElementById("store").addEventListener("change", (event) => {
    state.store = event.target.value;
    renderList(state);
  });
  document.getElementById("min-discount").addEventListener("change", (event) => {
    state.minDiscount = Number.parseInt(event.target.value, 10);
    renderList(state);
  });
  document.getElementById("sort").addEventListener("change", (event) => {
    state.sort = event.target.value;
    renderList(state);
  });
  const input = document.getElementById("search");
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
}

// Typing in the search box only swaps the deal rows and the stats line, so
// the cursor never jumps out of the box.
function rerenderListOnly(state) {
  const shown = sortDeals(applyFilters(deals, state), state.sort);
  const list = app.querySelector(".deals");
  const stats = app.querySelector(".stats");
  if (list) list.innerHTML = dealRows(shown);
  if (stats) stats.outerHTML = statsBar(shown, deals.length);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Deal not found"} | Deal Scout — Black Friday 2026`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "Deal Scout — Black Friday 2026";
    renderList(stateFromUrl());
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
