 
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
