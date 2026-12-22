/*
  UI phase stand-in for live data (PR-422): when another tab saves a store, this tab reloads it, so its next save
  starts from the latest data instead of silently overwriting it. Each persisted store registers itself here
  when its module loads, so pages that are not open yet stay out of the first download.
*/
const stores = new Map();
let listening = false;

export function syncAcrossTabs(store) {
  stores.set(store.persist.getOptions().name, store);
  if (!listening && typeof window !== "undefined") {
    listening = true;
    window.addEventListener("storage", (event) => stores.get(event.key)?.persist.rehydrate());
  }
  return store;
}
