// Leads live in IndexedDB: localStorage stops at about 5 MB.
function request(mode, run) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("bokaro-leads", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("kv");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("kv", mode);
      const req = run(tx.objectStore("kv"));
      tx.oncomplete = () => { db.close(); resolve(req.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

export const readIntern = () => request("readonly", (kv) => kv.get("intern"));
export const writeIntern = (meta) => request("readwrite", (kv) => kv.put(meta, "intern"));
export const readStore = () => request("readonly", (kv) => kv.get("store"));
export const writeStore = (store) => request("readwrite", (kv) => kv.put(store, "store"));
