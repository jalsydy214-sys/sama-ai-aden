/**
 * سما AI — Unified Offline Storage Engine (IndexedDB v2 + Automatic localStorage Fallback)
 * Permanently stores:
 *  1. Conversations (full messages[] + live activeArtifact + ctx + pinned + timestamps)
 *  2. Sama Skills (manual + self-learned skills with enabled toggles & JSON export/import)
 *  3. Legacy Library Items (backward compatibility)
 */
(function (global) {
  var DB_NAME = 'SamaAdenTeacherDB';
  var DB_VERSION = 2;

  var STORE_CHATS = 'conversations';
  var STORE_SKILLS = 'skills';
  var STORE_LIB = 'library_items';

  var LS_CHATS = 'sama_ai_chats_db_v2';
  var LS_CHATS_LEGACY = 'sama_ai_conversations_v1';
  var LS_SKILLS = 'sama_ai_skills_db_v2';
  var LS_LIB = 'sama_ai_library_fallback_v1';

  var dbPromise = null;

  function hasIndexedDB() {
    try { return Boolean(global.indexedDB); } catch (e) { return false; }
  }

  function openDB() {
    if (!hasIndexedDB()) return Promise.resolve(null);
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve) {
      try {
        var req = global.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = function (e) {
          var db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_LIB)) {
            var libStore = db.createObjectStore(STORE_LIB, { keyPath: 'id' });
            libStore.createIndex('updatedAt', 'updatedAt', { unique: false });
          }
          if (!db.objectStoreNames.contains(STORE_CHATS)) {
            var chatStore = db.createObjectStore(STORE_CHATS, { keyPath: 'id' });
            chatStore.createIndex('updatedAt', 'updatedAt', { unique: false });
          }
          if (!db.objectStoreNames.contains(STORE_SKILLS)) {
            var skillStore = db.createObjectStore(STORE_SKILLS, { keyPath: 'id' });
            skillStore.createIndex('updatedAt', 'updatedAt', { unique: false });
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

  function readLS(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function writeLS(key, list) {
    try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {}
  }

  function sortDesc(arr) {
    return (arr || []).slice().sort(function (a, b) {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return (Number(b.updatedAt) || Number(b.createdAt) || 0) - (Number(a.updatedAt) || Number(a.createdAt) || 0);
    });
  }

  async function listFromStore(storeName, lsKey) {
    var db = await openDB();
    if (!db) return sortDesc(readLS(lsKey));
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(storeName, 'readonly');
        var req = tx.objectStore(storeName).getAll();
        req.onsuccess = function () { resolve(sortDesc(req.result || [])); };
        req.onerror = function () { resolve(sortDesc(readLS(lsKey))); };
      } catch (e) {
        resolve(sortDesc(readLS(lsKey)));
      }
    });
  }

  async function putToStore(storeName, lsKey, record) {
    // Always mirror into localStorage as an instant resilient fallback
    var cached = readLS(lsKey).filter(function (x) { return x && x.id !== record.id; });
    cached.unshift(record);
    writeLS(lsKey, cached.slice(0, 120));

    var db = await openDB();
    if (!db) return record;
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(record);
        tx.oncomplete = function () { resolve(record); };
        tx.onerror = function () { resolve(record); };
      } catch (e) {
        resolve(record);
      }
    });
  }

  async function deleteFromStore(storeName, lsKey, id) {
    writeLS(lsKey, readLS(lsKey).filter(function (x) { return x && x.id !== id; }));
    var db = await openDB();
    if (!db) return true;
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(id);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function replaceStore(storeName, lsKey, items) {
    var safeArr = Array.isArray(items) ? items.filter(function (x) { return x && x.id; }) : [];
    writeLS(lsKey, safeArr.slice(0, 120));
    var db = await openDB();
    if (!db) return safeArr.length;
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(storeName, 'readwrite');
        var store = tx.objectStore(storeName);
        store.clear();
        safeArr.forEach(function (it) { store.put(it); });
        tx.oncomplete = function () { resolve(safeArr.length); };
        tx.onerror = function () { resolve(0); };
      } catch (e) {
        resolve(0);
      }
    });
  }

  // ==================== CONVERSATIONS API ====================
  async function listChats() {
    var chats = await listFromStore(STORE_CHATS, LS_CHATS);
    if (!chats.length) {
      // Seamless one-time migration from v1 localStorage if present
      var legacy = readLS(LS_CHATS_LEGACY);
      if (Array.isArray(legacy) && legacy.length) {
        var now = Date.now();
        var migrated = legacy.map(function (c, idx) {
          return Object.assign({
            id: c.id || ('chat_' + (now - idx * 1000)),
            title: c.title || 'محادثة سابقة',
            pinned: false,
            createdAt: typeof c.createdAt === 'number' ? c.createdAt : (now - idx * 60000),
            updatedAt: typeof c.updatedAt === 'number' ? c.updatedAt : (now - idx * 60000),
            messages: Array.isArray(c.messages) ? c.messages : [],
            activeArtifact: c.activeArtifact || null,
            ctx: c.ctx || null
          });
        });
        await replaceStore(STORE_CHATS, LS_CHATS, migrated);
        return sortDesc(migrated);
      }
    }
    return chats;
  }

  async function saveChat(chat) {
    var now = Date.now();
    var rec = Object.assign({
      id: 'chat_' + now + '_' + Math.random().toString(36).slice(2, 6),
      title: 'محادثة جديدة',
      pinned: false,
      createdAt: now,
      updatedAt: now,
      messages: [],
      activeArtifact: null,
      ctx: null
    }, chat || {});
    if (typeof rec.createdAt !== 'number') rec.createdAt = now;
    rec.updatedAt = now;
    return putToStore(STORE_CHATS, LS_CHATS, rec);
  }

  async function deleteChat(id) {
    return deleteFromStore(STORE_CHATS, LS_CHATS, id);
  }

  async function replaceAllChats(list) {
    return replaceStore(STORE_CHATS, LS_CHATS, list);
  }

  // ==================== SAMA SKILLS API ====================
  async function listSkills() {
    return listFromStore(STORE_SKILLS, LS_SKILLS);
  }

  async function saveSkill(skill) {
    var now = Date.now();
    var rec = Object.assign({
      id: 'skill_' + now + '_' + Math.random().toString(36).slice(2, 6),
      name: 'مهارة جديدة',
      description: '',
      rules: '',
      formatExample: '',
      enabled: true,
      source: 'manual',
      createdAt: now,
      updatedAt: now
    }, skill || {});
    if (typeof rec.createdAt !== 'number') rec.createdAt = now;
    rec.updatedAt = now;
    return putToStore(STORE_SKILLS, LS_SKILLS, rec);
  }

  async function deleteSkill(id) {
    return deleteFromStore(STORE_SKILLS, LS_SKILLS, id);
  }

  async function replaceAllSkills(list) {
    return replaceStore(STORE_SKILLS, LS_SKILLS, list);
  }

  // ==================== LEGACY LIBRARY API ====================
  async function listItems() { return listFromStore(STORE_LIB, LS_LIB); }
  async function saveItem(item) {
    var rec = Object.assign({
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
    rec.updatedAt = Date.now();
    return putToStore(STORE_LIB, LS_LIB, rec);
  }
  async function deleteItem(id) { return deleteFromStore(STORE_LIB, LS_LIB, id); }
  async function replaceAllItems(items) { return replaceStore(STORE_LIB, LS_LIB, items); }

  global.SamaDB = {
    hasIndexedDB: hasIndexedDB,
    listChats: listChats,
    saveChat: saveChat,
    deleteChat: deleteChat,
    replaceAllChats: replaceAllChats,
    listSkills: listSkills,
    saveSkill: saveSkill,
    deleteSkill: deleteSkill,
    replaceAllSkills: replaceAllSkills
  };

  global.SamaLibraryDB = {
    listItems: listItems,
    saveItem: saveItem,
    deleteItem: deleteItem,
    replaceAllItems: replaceAllItems,
    hasIndexedDB: hasIndexedDB
  };
})(window);
