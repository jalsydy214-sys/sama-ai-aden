/**
 * سما AI — Offline Teacher Library (IndexedDB with automatic localStorage Fallback)
 * Stores saved lessons, plans, quizzes, slides, games, and notes 100% offline.
 */
(function (global) {
  var DB_NAME = 'SamaAdenTeacherDB';
  var DB_VERSION = 1;
  var STORE_NAME = 'library_items';
  var LS_FALLBACK_KEY = 'sama_ai_library_fallback_v1';

  var dbPromise = null;

  function hasIndexedDB() {
    try {
      return Boolean(global.indexedDB);
    } catch (e) {
      return false;
    }
  }

  function openDB() {
    if (!hasIndexedDB()) return Promise.resolve(null);
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve) {
      try {
        var req = global.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = function (e) {
          var db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            var store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            store.createIndex('subject', 'subject', { unique: false });
            store.createIndex('grade', 'grade', { unique: false });
            store.createIndex('updatedAt', 'updatedAt', { unique: false });
          }
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (e) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  function readFallback() {
    try {
      var raw = localStorage.getItem(LS_FALLBACK_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function writeFallback(list) {
    try { localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(list)); } catch (e) {}
  }

  async function listItems() {
    var db = await openDB();
    if (!db) {
      return readFallback().sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
    }
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(STORE_NAME, 'readonly');
        var req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = function () {
          var arr = req.result || [];
          arr.sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
          resolve(arr);
        };
        req.onerror = function () { resolve(readFallback()); };
      } catch (e) {
        resolve(readFallback());
      }
    });
  }

  async function saveItem(item) {
    var record = Object.assign({
      id: 'lib_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      title: 'مورد تعليمي',
      subject: 'العلوم',
      grade: 'الصف الخامس الأساسي',
      category: 'lesson-planner',
      content: '',
      ctx: null,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }, item || {});
    record.updatedAt = Date.now();

    var db = await openDB();
    if (!db) {
      var list = readFallback().filter(function (x) { return x.id !== record.id; });
      list.unshift(record);
      writeFallback(list);
      return record;
    }

    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(record);
        tx.oncomplete = function () { resolve(record); };
        tx.onerror = function () {
          var list = readFallback().filter(function (x) { return x.id !== record.id; });
          list.unshift(record);
          writeFallback(list);
          resolve(record);
        };
      } catch (e) {
        resolve(record);
      }
    });
  }

  async function deleteItem(id) {
    var db = await openDB();
    if (!db) {
      writeFallback(readFallback().filter(function (x) { return x.id !== id; }));
      return true;
    }
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function replaceAllItems(items) {
    var safeArr = Array.isArray(items) ? items : [];
    var db = await openDB();
    if (!db) {
      writeFallback(safeArr);
      return safeArr.length;
    }
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        var store = tx.objectStore(STORE_NAME);
        safeArr.forEach(function (it) { if (it && it.id) store.put(it); });
        tx.oncomplete = function () { resolve(safeArr.length); };
        tx.onerror = function () { resolve(0); };
      } catch (e) {
        resolve(0);
      }
    });
  }

  global.SamaLibraryDB = {
    listItems: listItems,
    saveItem: saveItem,
    deleteItem: deleteItem,
    replaceAllItems: replaceAllItems,
    hasIndexedDB: hasIndexedDB
  };
})(window);
