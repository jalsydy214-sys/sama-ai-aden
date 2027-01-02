/**
 * سما AI (Sama AI) — Chat-First Stateful Assistant Controller
 * Features:
 *  - Zero-Clutter Chat-First UI (Topbar + Expansive Chat + Floating Composer)
 *  - Real Stateful Conversation Memory (full messages[] + live editable activeArtifact)
 *  - Permanent IndexedDB Chat History (Today / Yesterday / Earlier, Pin, Rename, Delete, Search)
 *  - Sama Skills System (Manual Manager + Self-Learning Suggestion Card + Direct Skill Creation)
 *  - Unified Multi-Platform Support (Web PWA, Android/iOS Capacitor, Electron Desktop)
 */
(function () {
  const G = window.TeacherGenerators;
  const XML = window.OpenXmlBuilder;
  const DB = window.SamaDB;
  const Native = window.SamaNative || {
    getPlatform: () => 'web',
    setStatusBarTheme: () => {},
    hapticTap: () => {},
    shareText: async () => ({ ok: false }),
    saveNativeFile: async () => ({ ok: false }),
    initKeyboardAndViewport: () => {},
    initBackButton: () => {},
    notify: async () => ({ ok: false })
  };

  const STORAGE_AI_LEGACY = 'sama_ai_provider_v1';
  const STORAGE_AI = 'sama_ai_provider_v2';
  const STORAGE_THEME = 'sama_ai_theme_v3';
  const STORAGE_FONT = 'sama_ai_fontsize_v1';
  const CLOUD_PROXY_URL = 'https://sama-ai-aden.pages.dev/api/chat';

  const EXPLABS_MODELS = [
    'gemini-4-neon',
    'claude-sonnet-5.5',
    'claude-opus-5.5',
    'gemini-4-argon',
    'gpt-6.2-sol',
    'claude-haiku-5.5',
    'gemini-3.8-flash',
    'gpt-6-luna',
    'kimi-k3.1-pro',
    'kimi-k2.6',
    'minimax-m3-batch'
  ];
  const MODEL_COOLDOWN_MS = 180000;
  const modelCooldownUntil = {};

  const PROVIDER_DEFAULTS = {
    builtin: {
      model: '',
      endpoint: '',
      needsKey: false,
      keyUrl: '',
      help: 'يعمل المحرك المدمج محلياً ودون إنترنت أو مفتاح API مع ذاكرة سياقية حية وتطبيق تلقائي لمهارات سما.'
    },
    explabs: {
      model: 'auto-smart',
      endpoint: 'https://api.experientiallabs.ai/v1/chat/completions',
      needsKey: true,
      optionalOnCloud: true,
      keyUrl: '',
      help: 'مفعّل سحابياً تلقائياً بمفتاحين مشفّرين على خادم الاستضافة (11 نموذجاً مع تبديل فوري) — اترك حقل المفتاح فارغاً لاستخدام مفاتيح السحابة الجاهزة.'
    },
    openrouter: {
      model: 'openrouter/free',
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      needsKey: true,
      optionalOnCloud: true,
      keyUrl: 'https://openrouter.ai/keys',
      help: 'مفعّل سحابياً تلقائياً بمفتاح مشفّر على خادم الاستضافة عبر الموجّه الذكي المجاني (openrouter/free) — اترك الحقل فارغاً لاستخدام مفتاح السحابة الجاهز.'
    },
    gemini: {
      model: 'gemini-2.5-flash',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/',
      needsKey: true,
      keyUrl: 'https://aistudio.google.com/apikey',
      help: 'مفتاح Google Gemini المجاني الرسمي من Google AI Studio — يُحفظ في متصفحك كخط احتياطي إضافي.'
    },
    groq: {
      model: 'llama-3.3-70b-versatile',
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      needsKey: true,
      keyUrl: 'https://console.groq.com/keys',
      help: 'مفتاح Groq المجاني الرسمي لتشغيل نماذج Llama 3.3 بسرعة فائقة.'
    },
    ollama: {
      model: 'qwen2.5:7b',
      endpoint: 'http://localhost:11434/v1/chat/completions',
      needsKey: false,
      keyUrl: 'https://ollama.com/download',
      help: 'لا يحتاج أي مفتاح API إطلاقاً! يعمل مجاناً 100% بالاتصال ببرنامج Ollama المحلي على جهاز الكمبيوتر (localhost:11434).'
    }
  };

  // Unified Lucide-style 1.5px Stroke SVG Icons
  const SVG = {
    sparkle: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
    fileText: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h8"/><path d="M8 17h6"/></svg>',
    presentation: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/></svg>',
    gamepad: '<svg class="icon-svg sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4V8Z"/></svg>',
    image: '<svg class="icon-svg sm" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    music: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    film: '<svg class="icon-svg sm" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M17 3v18"/><path d="M3 12h18"/></svg>',
    checkSquare: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    chat: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    pin: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
    edit: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/></svg>',
    trash: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    eye: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>',
    download: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    share: '<svg class="icon-svg sm" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>',
    copy: '<svg class="icon-svg sm" viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    refresh: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    printer: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>',
    play: '<svg class="icon-svg sm" viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    stop: '<svg class="icon-svg sm" viewBox="0 0 24 24"><rect width="14" height="14" x="5" y="5" rx="2"/></svg>',
    check: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  function defaultContext() {
    return {
      school: 'مدارس سماء عدن الأهلية النموذجية',
      stage: 'upper',
      grade: 'الصف الخامس الأساسي',
      subject: 'العلوم',
      unit: 'الوحدة الثانية: الماء والبيئة',
      lesson: 'دورة الماء في الطبيعة',
      duration: 45,
      adenContext: 'بحر عدن، صهاريج الطويلة، وجبل شمسان',
      content: 'التبخر: تحول مياه بحر عدن إلى بخار ماء بفعل حرارة الشمس.\nالتكاثف: صعود البخار وبرودته ليكوّن السحب فوق جبل شمسان.\nالهطول: تساقط الأمطار وامتلاء صهاريج عدن.\nترشيد استهلاك الماء والمحافظة على مصادره.'
    };
  }

  let aiConfig = { provider: 'explabs', apiKey: '', providerKeys: {}, model: 'auto-smart', endpoint: '', forceOffline: false };
  let serverOnline = false;
  let serverHasApiKey = false;
  let conversations = [];
  let skills = [];
  let activeChatId = null;
  let chatSearchQuery = '';
  let activeRecognition = null;
  let editingSkillId = null;
  let offlineReplySeed = 0;

  // Canvas preview state
  let currentDeck = null;
  let currentSlideIdx = 0;
  let revealedCount = 1;
  let selectedVideoStyle = G.VIDEO_STYLES[0];
  let videoAnimHandle = null;

  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const c = $('toastContainer');
    if (!c) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function escapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRichText(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:var(--bg-glass-subtle);padding:1px 6px;border-radius:6px;font-size:0.86em;">$1</code>')
      .replace(/\n/g, '<br>');
  }

  // ==================== THEME & FONT SIZE ====================
  function applyTheme(isDark) {
    document.body.classList.toggle('light-theme', !isDark);
    Native.setStatusBarTheme(isDark);
    const metaTheme = $('metaThemeColor');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#060913' : '#F5F7FB');
    try { localStorage.setItem(STORAGE_THEME, isDark ? 'dark' : 'light'); } catch (e) {}
    syncSettingsControls();
  }

  function applyFontSize(sizeKey) {
    document.body.classList.remove('font-sm', 'font-md', 'font-lg');
    const safe = ['sm', 'md', 'lg'].includes(sizeKey) ? sizeKey : 'md';
    document.body.classList.add('font-' + safe);
    try { localStorage.setItem(STORAGE_FONT, safe); } catch (e) {}
    syncSettingsControls();
  }

  function syncSettingsControls() {
    const isDark = !document.body.classList.contains('light-theme');
    const isSmart = document.body.classList.contains('smartboard-mode');
    document.querySelectorAll('#themeSegmented .seg-btn').forEach((b) => {
      const m = b.getAttribute('data-set-theme');
      b.classList.toggle('active', (m === 'smartboard' && isSmart) || (!isSmart && m === (isDark ? 'dark' : 'light')));
    });
    const curFont = document.body.classList.contains('font-lg') ? 'lg' : document.body.classList.contains('font-sm') ? 'sm' : 'md';
    document.querySelectorAll('#fontSizeSegmented .seg-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-font-size') === curFont);
    });
  }

  function initThemeAndFont() {
    let savedTheme = 'dark';
    let savedFont = 'md';
    try {
      savedTheme = localStorage.getItem(STORAGE_THEME) || 'dark';
      savedFont = localStorage.getItem(STORAGE_FONT) || 'md';
    } catch (e) {}
    applyTheme(savedTheme !== 'light');
    applyFontSize(savedFont);
  }

  // ==================== OVERLAYS & DRAWERS ====================
  function openSheet(sheetId) {
    Native.hapticTap('LIGHT');
    const el = $(sheetId);
    if (el) el.classList.add('open');
  }
  function closeSheet(sheetId) {
    const el = $(sheetId);
    if (el) el.classList.remove('open');
  }
  function closeMobileSidebarIfNeeded() {
    if (window.innerWidth < 1024) {
      $('samaShell').classList.add('sidebar-collapsed');
      $('sidebarBackdrop').classList.remove('visible');
    }
  }
  function closeAllOverlays() {
    let closed = false;
    const fsModal = $('fullscreenPreviewModal');
    if (fsModal && fsModal.classList.contains('open')) {
      fsModal.classList.remove('open');
      $('fsPreviewBody').innerHTML = '';
      closed = true;
    }
    document.querySelectorAll('.sheet-backdrop.open').forEach((s) => { s.classList.remove('open'); closed = true; });
    if ($('samaShell').classList.contains('canvas-open')) {
      $('samaShell').classList.remove('canvas-open');
      closed = true;
    }
    if (window.innerWidth < 1024 && !$('samaShell').classList.contains('sidebar-collapsed')) {
      $('samaShell').classList.add('sidebar-collapsed');
      $('sidebarBackdrop').classList.remove('visible');
      closed = true;
    }
    return closed;
  }

  // ==================== FILE SAVE BRIDGE ====================
  function triggerDownload(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 400);
  }

  async function saveOutputFile(category, fileName, content, mimeType, isBinary = false) {
    Native.hapticTap('MEDIUM');
    const b64 = isBinary
      ? XML.bytesToBase64(content)
      : XML.bytesToBase64(new TextEncoder().encode(content));

    const nativeRes = await Native.saveNativeFile(fileName, mimeType, b64, isBinary ? null : content);
    if (nativeRes && nativeRes.ok) {
      if (!nativeRes.canceled) {
        toast(`تم حفظ الملف: ${fileName}`);
        Native.notify('سما AI', `تم حفظ ${fileName} بنجاح`);
      }
      return;
    }

    let savedOnServer = false;
    if (serverOnline) {
      try {
        const resp = await fetch('/api/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category,
            fileName,
            encoding: isBinary ? 'base64' : 'utf8',
            content: isBinary ? b64 : content
          })
        });
        const data = await resp.json();
        if (data && data.ok) savedOnServer = true;
      } catch (e) {}
    }

    const blob = isBinary
      ? new Blob([content], { type: mimeType })
      : new Blob([content], { type: mimeType + ';charset=utf-8' });
    triggerDownload(blob, fileName);
    toast(savedOnServer ? `تم الحفظ في outputs/${category}/${fileName}` : `تم تنزيل ${fileName} بنجاح`);
  }

  async function checkServerHealth() {
    const plat = Native.getPlatform();
    if (plat === 'electron') {
      $('serverText').textContent = navigator.onLine ? 'سطح المكتب · سحابي تلقائي + أوفلاين' : 'سطح المكتب · وضع الأوفلاين';
      updateLiveStatusDot();
      return;
    }
    if (plat === 'android' || plat === 'ios') {
      $('serverText').textContent = navigator.onLine ? `تطبيق ${plat === 'ios' ? 'iOS' : 'Android'} · سحابي تلقائي` : `تطبيق ${plat === 'ios' ? 'iOS' : 'Android'} · أوفلاين`;
      updateLiveStatusDot();
      return;
    }
    if (navigator.onLine) {
      try {
        const r = await fetchWithTimeout('/api/health', { method: 'GET' }, 4000);
        if (r.ok) {
          const data = await r.json();
          if (data && data.ok) {
            serverOnline = true;
            serverHasApiKey = Boolean(data.hasServerKey);
            $('serverText').textContent = data.mode === 'cloudflare-pages'
              ? 'متصل بسحابة Cloudflare · جاهز أوفلاين'
              : 'متصل بالخادم المحلي · جاهز أوفلاين';
            updateLiveStatusDot();
            return;
          }
        }
      } catch (e) {}
    }
    serverOnline = false;
    serverHasApiKey = false;
    $('serverText').textContent = navigator.onLine ? 'ويب PWA · سحابي تلقائي + أوفلاين' : 'وضع الأوفلاين النشط';
    updateLiveStatusDot();
  }

  function updateLiveStatusDot() {
    const dot = $('liveStatusDot');
    if (!dot) return;
    const onlineActive = navigator.onLine && !aiConfig.forceOffline && aiConfig.provider !== 'builtin';
    dot.classList.toggle('offline', !onlineActive);
    dot.title = onlineActive
      ? 'الذكاء السحابي نشط تلقائياً (تبديل فوري بين 11 نموذجاً)'
      : (aiConfig.forceOffline ? 'الوضع الأوفلاين اليدوي مفعّل' : 'الوضع المدمج أوفلاين');
  }

  // ==================== PERMANENT INDEXEDDB CONVERSATIONS ====================
  function getActiveChat() {
    return conversations.find((c) => c.id === activeChatId) || conversations[0];
  }

  function getActiveContext() {
    const chat = getActiveChat();
    if (chat && chat.ctx) return Object.assign(defaultContext(), chat.ctx);
    return defaultContext();
  }

  function patchActiveContext(patch) {
    const chat = getActiveChat();
    if (!chat) return;
    chat.ctx = Object.assign(getActiveContext(), patch || {});
  }

  async function persistActiveChat() {
    const chat = getActiveChat();
    if (!chat) return;
    chat.updatedAt = Date.now();
    await DB.saveChat(chat);
  }

  async function loadAllData() {
    if (DB && typeof DB.ensureSchemaMigrated === 'function') {
      await DB.ensureSchemaMigrated();
    }
    conversations = await DB.listChats();
    skills = await DB.listSkills();
    if (!conversations.length) {
      await createNewChat(false);
    } else {
      activeChatId = conversations[0].id;
    }
    updateSkillsBadge();
  }

  async function createNewChat(render = true) {
    const now = Date.now();
    const chat = {
      id: 'chat_' + now + '_' + Math.random().toString(36).slice(2, 6),
      title: 'محادثة جديدة',
      pinned: false,
      createdAt: now,
      updatedAt: now,
      messages: [],
      activeArtifact: null,
      ctx: defaultContext()
    };
    conversations.unshift(chat);
    activeChatId = chat.id;
    await DB.saveChat(chat);
    if (render) {
      $('samaShell').classList.remove('canvas-open');
      renderSidebarChats();
      renderChatArea();
      closeMobileSidebarIfNeeded();
      $('composerInput').focus();
    }
    return chat;
  }

  async function togglePinChat(id, evt) {
    if (evt) evt.stopPropagation();
    const chat = conversations.find((c) => c.id === id);
    if (!chat) return;
    chat.pinned = !chat.pinned;
    await DB.saveChat(chat);
    conversations = await DB.listChats();
    renderSidebarChats();
    toast(chat.pinned ? 'تم تثبيت المحادثة بالأعلى' : 'تم إلغاء تثبيت المحادثة');
  }

  async function renameChat(id, evt) {
    if (evt) evt.stopPropagation();
    const chat = conversations.find((c) => c.id === id);
    if (!chat) return;
    const next = window.prompt('أدخل الاسم الجديد للمحادثة:', chat.title || '');
    if (next == null || !next.trim()) return;
    chat.title = next.trim().slice(0, 60);
    await DB.saveChat(chat);
    renderSidebarChats();
    toast('تم تعديل اسم المحادثة');
  }

  async function deleteChatById(id, evt) {
    if (evt) evt.stopPropagation();
    await DB.deleteChat(id);
    conversations = conversations.filter((c) => c.id !== id);
    if (!conversations.length) await createNewChat(false);
    else if (activeChatId === id) activeChatId = conversations[0].id;
    renderSidebarChats();
    renderChatArea();
  }

  function getTimeGroupLabel(chat) {
    if (chat.pinned) return 'مثبّتة';
    const ts = Number(chat.updatedAt || chat.createdAt || Date.now());
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startYesterday = startToday - 86400000;
    if (ts >= startToday) return 'اليوم';
    if (ts >= startYesterday) return 'أمس';
    return 'سابقاً';
  }

  function renderSidebarChats() {
    const q = chatSearchQuery.trim().toLowerCase();
    const filtered = q
      ? conversations.filter((c) =>
          (c.title || '').toLowerCase().includes(q) ||
          (c.messages || []).some((m) => String(m.text || '').toLowerCase().includes(q)) ||
          (c.activeArtifact && String(c.activeArtifact.title || '').toLowerCase().includes(q))
        )
      : conversations;

    $('chatCountBadge').textContent = String(filtered.length);
    if (!filtered.length) {
      $('chatsList').innerHTML = `<div style="padding:12px;font-size:0.78rem;color:var(--text-tertiary);text-align:center;">لا توجد محادثات مطابقة</div>`;
      return;
    }

    const order = ['مثبّتة', 'اليوم', 'أمس', 'سابقاً'];
    const grouped = { 'مثبّتة': [], 'اليوم': [], 'أمس': [], 'سابقاً': [] };
    filtered.forEach((c) => grouped[getTimeGroupLabel(c)].push(c));

    let html = '';
    order.forEach((grp) => {
      if (!grouped[grp].length) return;
      html += `<div class="chat-group-label">${grp}</div>`;
      html += grouped[grp].map((c) => `
        <div class="chat-item ${c.id === activeChatId ? 'active' : ''}" data-chat-id="${c.id}">
          <span class="chat-item-main">
            ${SVG.chat}
            <span class="chat-item-title">${escapeHtml(c.title)}</span>
          </span>
          <span class="chat-item-actions">
            <button class="chat-act-btn ${c.pinned ? 'pinned' : ''}" data-pin-chat="${c.id}" title="${c.pinned ? 'إلغاء التثبيت' : 'تثبيت'}" aria-label="تثبيت">${SVG.pin}</button>
            <button class="chat-act-btn" data-rename-chat="${c.id}" title="إعادة تسمية" aria-label="إعادة تسمية">${SVG.edit}</button>
            <button class="chat-act-btn danger" data-del-chat="${c.id}" title="حذف" aria-label="حذف">${SVG.trash}</button>
          </span>
        </div>
      `).join('');
    });

    $('chatsList').innerHTML = html;

    document.querySelectorAll('.chat-item[data-chat-id]').forEach((el) => {
      el.addEventListener('click', () => {
        activeChatId = el.getAttribute('data-chat-id');
        $('samaShell').classList.remove('canvas-open');
        renderSidebarChats();
        renderChatArea();
        closeMobileSidebarIfNeeded();
      });
    });
    document.querySelectorAll('[data-pin-chat]').forEach((b) => {
      b.addEventListener('click', (e) => togglePinChat(b.getAttribute('data-pin-chat'), e));
    });
    document.querySelectorAll('[data-rename-chat]').forEach((b) => {
      b.addEventListener('click', (e) => renameChat(b.getAttribute('data-rename-chat'), e));
    });
    document.querySelectorAll('[data-del-chat]').forEach((b) => {
      b.addEventListener('click', (e) => deleteChatById(b.getAttribute('data-del-chat'), e));
    });
  }

  // ==================== SAMA SKILLS SYSTEM (MANUAL + SELF-LEARNING) ====================
  function getEnabledSkills() {
    return skills.filter((s) => s && s.enabled !== false);
  }

  function updateSkillsBadge() {
    const enabledCount = getEnabledSkills().length;
    const badge = $('activeSkillsCountBadge');
    if (badge) badge.textContent = `${enabledCount} مفعّلة`;
  }

  function buildSkillsPromptBlock() {
    const active = getEnabledSkills();
    if (!active.length) return '';
    const lines = active.map((s, idx) =>
      `${idx + 1}. **${s.name}**\n   - متى تُستخدم: ${s.description || 'في جميع الردود ذات الصلة'}\n   - القواعد والتعليمات: ${s.rules}${s.formatExample ? `\n   - التنسيق المفضّل: ${s.formatExample}` : ''}`
    );
    return `\n\n### مهارات سما المفعّلة (التزم بها بدقة في كل رد ذي صلة):\n${lines.join('\n')}`;
  }

  function openSkillsManager(focusAdd = false) {
    closeMobileSidebarIfNeeded();
    renderSkillsList();
    if (focusAdd) showSkillForm(null);
    else $('skillFormBox').style.display = 'none';
    openSheet('skillsModal');
  }

  function showSkillForm(skillObj) {
    editingSkillId = skillObj ? skillObj.id : null;
    $('skillFormTitle').textContent = skillObj ? 'تعديل المهارة' : 'إضافة مهارة جديدة';
    $('skillNameInput').value = skillObj ? (skillObj.name || '') : '';
    $('skillDescInput').value = skillObj ? (skillObj.description || '') : '';
    $('skillRulesInput').value = skillObj ? (skillObj.rules || '') : '';
    $('skillFormatInput').value = skillObj ? (skillObj.formatExample || '') : '';
    $('skillFormBox').style.display = 'block';
    $('skillNameInput').focus();
  }

  function renderSkillsList() {
    const listEl = $('skillsList');
    if (!listEl) return;
    if (!skills.length) {
      listEl.innerHTML = `
        <div class="skill-card" style="text-align:center;padding:18px 14px;">
          <p class="skill-card-desc">لا توجد مهارات محفوظة بعد. اضغط <strong>+ إضافة مهارة</strong> أو أخبر «سما» داخل الدردشة بأسلوبك المفضّل لتحفظه تلقائياً.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = skills.map((s) => `
      <div class="skill-card ${s.enabled === false ? 'disabled' : ''}">
        <div class="skill-card-top">
          <div class="skill-card-title-wrap">
            <span class="skill-card-title">${escapeHtml(s.name)}</span>
            <span class="skill-source-badge ${s.source === 'auto' ? 'auto' : ''}">${s.source === 'auto' ? 'ذاتية التعلم' : 'يدوية'}</span>
          </div>
          <label class="skill-switch" title="تفعيل أو إيقاف المهارة">
            <input type="checkbox" data-toggle-skill="${s.id}" ${s.enabled !== false ? 'checked' : ''} />
            <span class="skill-slider"></span>
          </label>
        </div>
        ${s.description ? `<p class="skill-card-desc">${escapeHtml(s.description)}</p>` : ''}
        <p class="skill-card-rules">${escapeHtml(s.rules)}</p>
        ${s.formatExample ? `<p class="skill-card-rules" style="color:var(--accent-sky);">التنسيق: ${escapeHtml(s.formatExample)}</p>` : ''}
        <div class="skill-card-footer">
          <button class="btn btn-ghost btn-sm" type="button" data-edit-skill="${s.id}">${SVG.edit}<span>تعديل</span></button>
          <button class="btn btn-ghost btn-sm" type="button" data-del-skill="${s.id}">${SVG.trash}<span>حذف</span></button>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-toggle-skill]').forEach((chk) => {
      chk.onchange = async () => {
        const hit = skills.find((x) => x.id === chk.getAttribute('data-toggle-skill'));
        if (!hit) return;
        hit.enabled = chk.checked;
        await DB.saveSkill(hit);
        updateSkillsBadge();
        renderSkillsList();
        toast(hit.enabled ? `تم تفعيل مهارة «${hit.name}»` : `تم إيقاف مهارة «${hit.name}»`);
      };
    });

    listEl.querySelectorAll('[data-edit-skill]').forEach((btn) => {
      btn.onclick = () => {
        const hit = skills.find((x) => x.id === btn.getAttribute('data-edit-skill'));
        if (hit) showSkillForm(hit);
      };
    });

    listEl.querySelectorAll('[data-del-skill]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-skill');
        await DB.deleteSkill(id);
        skills = skills.filter((x) => x.id !== id);
        updateSkillsBadge();
        renderSkillsList();
        toast('تم حذف المهارة');
      };
    });
  }

  async function addOrUpdateSkill(skillObj) {
    const saved = await DB.saveSkill(skillObj);
    const idx = skills.findIndex((x) => x.id === saved.id);
    if (idx >= 0) skills[idx] = saved;
    else skills.unshift(saved);
    updateSkillsBadge();
    renderSkillsList();
    return saved;
  }

  function initSkillsManagerUI() {
    $('openSkillsManagerBtn').onclick = () => openSkillsManager(false);
    $('closeSkillsModalBtn').onclick = () => closeSheet('skillsModal');
    $('skillsModal').addEventListener('click', (e) => { if (e.target === $('skillsModal')) closeSheet('skillsModal'); });
    $('showAddSkillFormBtn').onclick = () => showSkillForm(null);
    $('cancelSkillFormBtn').onclick = () => { $('skillFormBox').style.display = 'none'; editingSkillId = null; };

    $('saveSkillFormBtn').onclick = async () => {
      const name = $('skillNameInput').value.trim();
      const description = $('skillDescInput').value.trim();
      const rules = $('skillRulesInput').value.trim();
      const formatExample = $('skillFormatInput').value.trim();
      if (!name || !rules) {
        toast('يرجى كتابة اسم المهارة وتعليماتها أولاً');
        return;
      }
      const existing = editingSkillId ? skills.find((x) => x.id === editingSkillId) : null;
      await addOrUpdateSkill({
        id: existing ? existing.id : undefined,
        name,
        description,
        rules,
        formatExample,
        enabled: existing ? existing.enabled : true,
        source: existing ? existing.source : 'manual',
        createdAt: existing ? existing.createdAt : Date.now()
      });
      $('skillFormBox').style.display = 'none';
      editingSkillId = null;
      toast(`تم حفظ مهارة «${name}» وتفعيلها`);
    };

    $('exportSkillsJsonBtn').onclick = async () => {
      const jsonStr = JSON.stringify({ app: 'Sama AI Skills', version: '1.0', exportedAt: new Date().toISOString(), skills }, null, 2);
      await saveOutputFile('lessons', `sama-skills-${new Date().toISOString().slice(0, 10)}.json`, jsonStr, 'application/json', false);
    };

    $('importSkillsJsonInput').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.skills) ? parsed.skills : []);
        if (!arr.length) throw new Error('empty');
        for (const s of arr) {
          await addOrUpdateSkill({
            name: s.name || 'مهارة مستوردة',
            description: s.description || '',
            rules: s.rules || '',
            formatExample: s.formatExample || '',
            enabled: s.enabled !== false,
            source: s.source || 'manual'
          });
        }
        toast(`تم استيراد ${arr.length} مهارة بنجاح`);
      } catch (err) {
        toast('تعذر استيراد ملف المهارات — تأكد من سلامة JSON');
      }
      e.target.value = '';
    };
  }

  // Detect if teacher explicitly asked Sama to create/save a skill in chat
  function detectDirectSkillCreation(text, chat) {
    const t = text.trim();
    const saveCurrentPattern = /(احفظي?|اعتمدي?)\s*(طريقتنا|أسلوبنا|هذا\s*الأسلوب|ما\s*فعلناه|نفس\s*الطريقة|طريقة\s*هذا\s*الدرس).*(مهارة|مهاره)/;
    const directCreatePattern = /(اصنعي|اصنع|أنشئي|انشئي|أضيفي|اضيفي|تعلّمي|تعلمي|سجّلي|سجلي)\s*(لنفسك\s*)?(مهارة|مهاره)/;

    if (saveCurrentPattern.test(t)) {
      const art = chat && chat.activeArtifact;
      const artTitle = art ? `${artifactMeta(art.type).title} — ${art.ctx.lesson}` : 'أسلوب التدريس الحالي';
      const derivedRules = art
        ? `الاعتماد على هيكل «${art.title}» (${art.ctx.grade}): التمهيد (${art.intro ? art.intro.slice(0, 120) : 'مباشر ومشوّق'})، مع ${art.objectives ? art.objectives.length : 3} أهداف سلوكية واضحة وتفريع للفروق الفردية.`
        : 'اتباع أسلوب المعلم الحواري المختصر والمبتكر كما ورد في المحادثة الحالية.';
      return {
        name: art ? `أسلوب إعداد ${artifactMeta(art.type).title}` : 'أسلوبنا المفضّل في التحضير',
        description: `تُستخدم تلقائياً عند طلب ${artTitle} أو أعمال مشابهة.`,
        rules: derivedRules,
        formatExample: art && art.objectives ? art.objectives.slice(0, 2).join(' | ') : '',
        source: 'auto',
        enabled: true
      };
    }

    if (directCreatePattern.test(t)) {
      const after = t.replace(/^.*?(?:مهارة|مهاره)\s*(?:جديدة\s*)?(?:لـ|ل|في|عن|تخص|باسم)?\s*/, '').trim();
      const shortName = after
        ? (after.split(/[،.:؟?\n]/)[0].trim().slice(0, 44) || 'مهارة تعليمية مخصّصة')
        : 'مهارة تعليمية مخصّصة';
      return {
        name: shortName,
        description: `تُستخدم تلقائياً عند الطلبات المتعلقة بـ: ${shortName}`,
        rules: after || t,
        formatExample: '',
        source: 'auto',
        enabled: true
      };
    }

    return null;
  }

  // Detect recurring preference / style rule to offer gentle Self-Learning Suggestion Card
  function detectPreferenceSuggestion(text, chat) {
    const t = text.trim();
    const isPref = /(دائماً|دائما|دايماً|دايما|كل\s*مرة|اعتمد\s*دائماً|اعتمد\s*هذا|لا\s*تكتب\s*مقدمات|لا\s*تكتبي\s*مقدمات|بدون\s*مقدمات|أفضّل\s*أن|افضل\s*ان|أحب\s*أن\s*يكون|اجعل\s*التمهيد\s*دائماً|اجعلي\s*التمهيد\s*دائماً|خلّ\s*أسلوبك|خلي\s*اسلوبك)/.test(t);
    if (!isPref) return null;

    // Avoid duplicating an already-saved identical skill
    const norm = t.toLowerCase();
    if (skills.some((s) => norm.includes(String(s.name || '').toLowerCase()) || String(s.rules || '').toLowerCase() === norm)) {
      return null;
    }

    let name = 'تفضيل أسلوب المعلم';
    let desc = 'يُطبّق تلقائياً في جميع الردود والتحضيرات القادمة';
    if (/تمهيد.*قصة|قصة.*تمهيد/.test(t)) {
      name = 'تمهيد قصصي قصير';
      desc = 'عند بدء أي خطة درس أو اقتراح تمهيد للحصة';
    } else if (/مقدمات|اختصر|موجز/.test(t)) {
      name = 'ردود مباشرة دون مقدمات طويلة';
      desc = 'في جميع المحادثات والإجابات اليومية';
    } else if (/أهداف|جدول/.test(t)) {
      name = 'تنسيق الأهداف والجدول المعتمد';
      desc = 'عند إعداد خطط الدروس والأهداف السلوكية';
    } else if (/عدن|اليمن/.test(t)) {
      name = 'ربط دائم ببيئة عدن واليمن';
      desc = 'عند صياغة الأمثلة والأنشطة الصفية';
    } else if (/اختبار|أسئلة|اسئلة/.test(t)) {
      name = 'أسلوب الاختبارات القصيرة المفضّل';
      desc = 'عند إعداد الأسئلة والتقويم الصفي';
    }

    return {
      name,
      description: desc,
      rules: t,
      formatExample: '',
      source: 'auto',
      status: 'pending'
    };
  }

  // ==================== STATEFUL ARTIFACT ENGINE (LIVE MEMORY & VISUAL/CONTENT EDITS) ====================
  function detectColorOverride(t) {
    if (/أخضر|اخضر|زمردي|الأخضر/.test(t)) return 'green';
    if (/أزرق|ازرق|سماوي|الأزرق|كحلي/.test(t)) return 'blue';
    if (/ذهبي|الذهبي|تراثي/.test(t)) return 'gold';
    if (/بنفسجي|البنفسجي/.test(t)) return 'purple';
    if (/أحمر|احمر|مرجاني|وردي/.test(t)) return 'coral';
    return null;
  }

  function buildStatefulArtifact(type, ctx, opts = {}) {
    const enabled = getEnabledSkills();
    const wantsStoryIntro = enabled.some((s) => /قصة|حكاية/.test((s.name + ' ' + s.rules)));
    const wantsShortQuiz = enabled.some((s) => /قصير|3\s*أسئلة|ثلاثة\s*أسئلة/.test((s.name + ' ' + s.rules)));
    const colorOverride = opts.colorOverride || null;

    const base = {
      type,
      version: 1,
      ctx: { ...ctx },
      title: ctx.lesson,
      colorOverride,
      gameType: opts.gameType || 'wheel',
      visualMode: opts.visualMode || 'infographic',
      audioMode: opts.audioMode || 'voiceover',
      slidePreviewIdx: 0,
      updatedAt: Date.now()
    };

    if (type === 'lesson-planner') {
      const plan = G.generateLessonPlan(ctx);
      const customIntro = wantsStoryIntro
        ? `قصة قصيرة (دقيقتان): في صباحٍ مشرق قرب ${ctx.adenContext}، لاحظ الطالب سالم ظاهرة مثيرة ترتبط بـ «${ctx.lesson}»، فتوقف وسأل زملاءه: كيف يحدث ذلك يا ترى؟`
        : plan.timeline[0][3];
      const timeline = plan.timeline.map((row, idx) => idx === 0 ? [row[0], row[1], row[2], customIntro] : [...row]);
      return Object.assign(base, {
        intro: customIntro,
        objectives: [...plan.objectives],
        timeline,
        diff: { ...plan.diff }
      });
    }

    if (type === 'assessment-and-curriculum') {
      const a = G.generateAssessment(ctx, opts.difficulty || 'standard');
      const qs = wantsShortQuiz ? a.allQs.slice(0, 3) : a.allQs.map((q) => ({ ...q, options: [...q.options] }));
      return Object.assign(base, {
        difficulty: opts.difficulty || 'standard',
        concepts: [...a.analysis.concepts],
        questions: qs
      });
    }

    if (type === 'animated-pptx') {
      const deck = G.generateSlideDeck(ctx, colorOverride);
      return Object.assign(base, { deck });
    }

    if (type === 'educational-visuals') {
      const vis = G.generateVisualSvg(ctx, base.visualMode, colorOverride);
      return Object.assign(base, { svgMarkup: vis.svg, palette: vis.palette });
    }

    return base;
  }

  function artifactToDocxSpec(art) {
    const ctx = art.ctx;
    const pal = G.getSubjectPalette(ctx.subject, art.colorOverride);
    const todayStr = new Date().toLocaleDateString('ar-YE');

    if (art.type === 'lesson-planner') {
      const timeline = art.timeline || G.generateLessonPlan(ctx).timeline;
      return {
        title: `خطة تحضير درس يومية: ${art.title || ctx.lesson}`,
        subtitle: `${ctx.unit} · ${ctx.grade} (الإصدار ${art.version || 1})`,
        primaryColor: pal.primary,
        accentColor: pal.accent,
        metaPairs: [
          ['المادة', ctx.subject],
          ['الصف', ctx.grade],
          ['الدرس', art.title || ctx.lesson],
          ['الزمن', `${ctx.duration} دقيقة`],
          ['التاريخ', todayStr]
        ],
        sections: [
          {
            callout: {
              title: 'التمهيد التشويقي والربط البيئي',
              lines: [art.intro || timeline[0][3], `الربط ببيئة عدن واليمن: ${ctx.adenContext}`],
              accent: pal.accent,
              fill: 'FDF8EE'
            }
          },
          { heading: 'أولاً: الأهداف السلوكية القابلة للقياس', bullets: art.objectives || [] },
          {
            heading: 'ثانياً: سير الدرس وتوزيع الحصة بالدقائق',
            table: {
              headers: ['المرحلة والزمن', 'دور المعلم', 'دور الطالب', 'المحتوى والأنشطة'],
              rows: timeline,
              headerFill: pal.primary
            }
          },
          {
            heading: 'ثالثاً: مراعاة الفروق الفردية والتمايز',
            callout: {
              title: 'مسارات التمايز التربوي الثلاثة',
              lines: [
                `مسار البداية: ${art.diff?.support || ''}`,
                `مسار الإتقان: ${art.diff?.core || ''}`,
                `مسار التحدي: ${art.diff?.challenge || ''}`
              ],
              accent: pal.secondary,
              fill: 'F0F9FF'
            }
          },
          {
            heading: 'رابعاً: التقويم الختامي والواجب المنزلي',
            callout: {
              title: 'بطاقة الخروج والغلق',
              lines: [timeline[3] ? timeline[3][3] : `تلخيص أبرز مفاهيم «${ctx.lesson}» مع مثال من بيئة عدن.`],
              accent: '15803D',
              fill: 'F0FDF4'
            }
          }
        ]
      };
    }

    if (art.type === 'assessment-and-curriculum') {
      const qs = art.questions || [];
      const totalPts = qs.reduce((s, q) => s + (Number(q.pts) || 2), 0);
      return {
        title: `ورقة عمل واختبار تقويمي: ${art.title || ctx.lesson}`,
        subtitle: `${ctx.subject} · ${ctx.grade} · الدرجة الكلية: ${totalPts} درجات (الإصدار ${art.version || 1})`,
        primaryColor: pal.primary,
        accentColor: pal.accent,
        metaPairs: [
          ['اسم الطالب', '..................................'],
          ['الصف', ctx.grade],
          ['المادة', ctx.subject],
          ['الدرجة', `...... / ${totalPts}`]
        ],
        sections: [
          { heading: 'أولاً: أسئلة الاختيار من متعدد (ضع دائرة حول الإجابة الصحيحة)', examQuestions: qs },
          {
            heading: 'ثانياً: سؤال التفكير الناقد (اكتب إجابتك بخط واضح)',
            examQuestions: [{
              q: `اشرح بأسلوبك كيف نلاحظ تطبيق «${art.title || ctx.lesson}» في (${ctx.adenContext})، واذكر فائدة عملية واحدة:`,
              bloom: 'إبداع وتطبيق',
              pts: 2,
              openLines: 3
            }]
          },
          {
            pageBreak: true,
            heading: 'نموذج الإجابة المعتمد للمعلم (صفحة مستقلة)',
            callout: {
              title: 'مفتاح التصحيح وتوزيع الدرجات',
              lines: qs.map((q, i) => `س${i + 1} (${q.pts} درجات): ${q.options[q.correct]}`),
              accent: '15803D',
              fill: 'F0FDF4'
            },
            table: {
              headers: ['رقم السؤال', 'المستوى المهاري', 'الإجابة الصحيحة', 'الدرجة'],
              rows: qs.map((q, i) => [String(i + 1), q.bloom, q.options[q.correct], String(q.pts)]),
              headerFill: '15803D'
            }
          }
        ]
      };
    }

    return G.generateLessonPlan(ctx).docxSpec;
  }

  function summarizeActiveArtifactForLLM(art) {
    if (!art) return '';
    const lines = [
      `\n\n### العمل النشط حالياً في هذه المحادثة (activeArtifact — النسخة ${art.version || 1}):`,
      `- النوع: ${artifactMeta(art.type).title}`,
      `- الدرس: ${art.title || art.ctx?.lesson} | المادة: ${art.ctx?.subject} | الصف: ${art.ctx?.grade}`
    ];
    if (art.intro) lines.push(`- التمهيد الحالي: ${art.intro}`);
    if (Array.isArray(art.objectives) && art.objectives.length) {
      lines.push(`- الأهداف الحالية:\n  ${art.objectives.map((o, i) => `${i + 1}. ${o}`).join('\n  ')}`);
    }
    if (Array.isArray(art.questions) && art.questions.length) {
      lines.push(`- الأسئلة الحالية (${art.questions.length}):\n  ${art.questions.map((q, i) => `${i + 1}. ${q.q}`).join('\n  ')}`);
    }
    if (art.deck && art.deck.slides) {
      lines.push(`- عدد الشرائح: ${art.deck.slides.length} (${art.deck.slides.map((s) => s.title).join('، ')})`);
    }
    if (art.gameType) lines.push(`- نوع النشاط/اللعبة: ${art.gameType}`);
    lines.push('إذا طلب المعلم أي تعديل (مثل تعديل الأهداف، تغيير الصف، اختصار التمهيد، إضافة أسئلة...) فعدّل مباشرة على هذا العمل النشط واذكر بوضوح ما الذي تغيّر.');
    return lines.join('\n');
  }

  function extractGradeChange(t) {
    if (/روضة|رياض\s*الأطفال|تمهيدي/.test(t)) return { stage: 'kg', grade: 'رياض الأطفال' };
    const mBasic = t.match(/(?:للصف|الصف|لصف|صف)\s*(الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع)(\s*(?:الأساسي|أساسي|ابتدائي|إعدادي))?/);
    if (mBasic) {
      const ord = mBasic[1];
      const stage = /الأول|الثاني|الثالث/.test(ord) ? 'lower' : (/الرابع|الخامس|السادس/.test(ord) ? 'upper' : 'prep');
      return { stage, grade: `الصف ${ord} الأساسي` };
    }
    const mSec = t.match(/(?:للصف|الصف|لصف|صف)\s*(الأول|الثاني|الثالث)\s*(?:الثانوي|ثانوي)/);
    if (mSec) return { stage: 'secondary', grade: `الصف ${mSec[1]} الثانوي` };
    return null;
  }

  // Try to apply an iterative edit directly on chat.activeArtifact (Stateful Offline Engine!)
  function tryIterativeEditOffline(text, chat) {
    const art = chat && chat.activeArtifact;
    if (!art) return null;
    const t = text.trim();

    const isEditVerb = /عدّل|عدل|غيّر|غير|بدّل|بدل|اختصر|بسّط|بسط|صعّب|صعب|أضف|اضف|زد|زود|احذف|شيل|اجعله|اجعلها|خلّه|خله|خلّيه|خليه|حوّله|حوله|حوّل|حول|طوّر|طور/.test(t);
    const gradeChange = extractGradeChange(t);
    const colorChange = detectColorOverride(t);
    const mentionsTarget = /الأهداف|الهدف|التمهيد|التهيئة|المقدمة|سؤال|سؤالين|أسئلة|اسئلة|النشاط|اللعبة|شريحة|الشرائح|ألوان|اللون|خريطة\s*مفاهيم|إنفوجرافيك|الفروق|أمثلة|امثلة|عدن/.test(t) || Boolean(gradeChange) || Boolean(colorChange);

    if (!isEditVerb && !mentionsTarget) return null;
    if (/^(أنشئ|انشئ|أنشئي|حضّر|حضر|حضّري|صمّم|صمم)\s*(لي\s*)?(عرض|لعبة|فيديو|إنفوجرافيك|خريطة|اختبار)/.test(t) && !/عدّل|غيّر|بدّل|حوّل/.test(t)) {
      return null;
    }

    const updated = JSON.parse(JSON.stringify(art));
    updated.version = (art.version || 1) + 1;
    updated.updatedAt = Date.now();
    const changes = [];

    // 0A. Visual Color Palette Override ("غيّر ألوان العرض للأخضر"...)
    if (colorChange) {
      updated.colorOverride = colorChange;
      const newPal = G.getSubjectPalette(updated.ctx.subject, colorChange);
      if (updated.type === 'animated-pptx') {
        if (updated.deck) updated.deck.palette = newPal;
        else updated.deck = G.generateSlideDeck(updated.ctx, colorChange);
      }
      if (updated.type === 'educational-visuals') {
        const vis = G.generateVisualSvg(updated.ctx, updated.visualMode || 'infographic', colorChange);
        updated.svgMarkup = vis.svg;
        updated.palette = vis.palette;
      }
      changes.push(`تم تغيير لوحة الألوان بالكامل إلى **${newPal.name}** مع الحفاظ على التباين والهوية البصرية.`);
    }

    // 0B. Add a new Visual Slide to an active PPTX ("أضف شريحة لعبة / تحدي / مقارنة")
    if (updated.type === 'animated-pptx' && /أضف\s*شريحة|اضف\s*شريحة|شريحة\s*لعبة|شريحة\s*تحدي|شريحة\s*مقارنة|شريحة\s*جديدة/.test(t)) {
      if (!updated.deck) updated.deck = G.generateSlideDeck(updated.ctx, updated.colorOverride);
      const pts = G.parsePoints(updated.ctx.content);
      const p0 = pts[0], p1 = pts[1] || p0;
      let newSlide;
      if (/مقارنة/.test(t)) {
        newSlide = {
          layout: 'comparison', layoutLabel: 'لوحة مقارنة إضافية',
          title: `مقارنة تطبيقية: ${p0.term} مقابل ${p1.term}`,
          rightCol: { title: p0.term, points: [p0.detail, `مثال واقعي من ${updated.ctx.adenContext}`] },
          leftCol: { title: p1.term, points: [p1.detail, `دوره المكمل في درس «${updated.ctx.lesson}»`] },
          footer: `${updated.ctx.subject} · ${updated.ctx.grade}`
        };
      } else {
        newSlide = {
          layout: 'quiz-2x2', layoutLabel: 'شريحة لعبة وتحدي',
          title: 'تحدي سريع ولعبة الصف',
          question: `جولة التحدي: أيّ الخيارات يربط «${p1.term}» بتطبيقه الصحيح في درس «${updated.ctx.lesson}»؟`,
          options: [p1.detail.slice(0, 56), p0.detail.slice(0, 56), 'لا علاقة للدرس بالبيئة المحلية', 'يحدث عشوائياً دون قاعدة'],
          answer: `${p1.detail.slice(0, 75)}`,
          footer: `${updated.ctx.subject} · ${updated.ctx.grade}`
        };
      }
      updated.deck.slides.push(newSlide);
      updated.slidePreviewIdx = updated.deck.slides.length - 1;
      changes.push(`تمت إضافة **${newSlide.layoutLabel}** جديدة إلى العرض (إجمالي الشرائح الآن: **${updated.deck.slides.length} شرائح**).`);
    }

    // 0C. Switch Difficulty ("صعّب الأسئلة قليلاً" / "بسّط الأسئلة")
    if (/صعّب|صعب|أصعب|متقدم/.test(t) && (/سؤال|أسئلة|اسئلة|اختبار/.test(t) || updated.type === 'assessment-and-curriculum')) {
      const hardA = G.generateAssessment(updated.ctx, 'hard');
      updated.type = 'assessment-and-curriculum';
      updated.difficulty = 'hard';
      updated.questions = hardA.allQs;
      changes.push(`تمت ترقية الأسئلة إلى مستوى **التحليل والتقويم والتفكير الناقد** (${updated.questions.length} أسئلة متقدمة مع نموذج الإجابة).`);
    }

    // 0D. Switch Visual SVG Mode ("حوّله إلى خريطة مفاهيم" / "إنفوجرافيك")
    if (updated.type === 'educational-visuals' && /خريطة\s*مفاهيم|خريطة\s*ذهنية|إنفوجرافيك|انفوجرافيك/.test(t)) {
      const nextMode = /خريطة/.test(t) ? 'concept-map' : 'infographic';
      updated.visualMode = nextMode;
      const vis = G.generateVisualSvg(updated.ctx, nextMode, updated.colorOverride);
      updated.svgMarkup = vis.svg;
      updated.palette = vis.palette;
      changes.push(`تم تحويل الرسم البصري إلى **${nextMode === 'concept-map' ? 'خريطة مفاهيم هرمية بمنحنيات Bezier' : 'إنفوجرافيك بطاقات بصري'}**.`);
    }

    // 1. Change Grade / Age Stage
    if (gradeChange) {
      const oldGrade = updated.ctx.grade;
      updated.ctx.grade = gradeChange.grade;
      updated.ctx.stage = gradeChange.stage;
      patchActiveContext({ grade: gradeChange.grade, stage: gradeChange.stage });
      const stageInfo = G.AGE_STAGES[gradeChange.stage] || G.AGE_STAGES.upper;
      if (updated.diff) {
        updated.diff.support = `تبسيط بصري وبطاقات إرشادية مناسبة لـ ${gradeChange.grade} (${stageInfo.label}).`;
        updated.diff.core = `تطبيق مباشر لمفاهيم «${updated.ctx.lesson}» وفق كتاب ${gradeChange.grade} بالمنهج اليمني.`;
        updated.diff.challenge = `سؤال تفكير ناقد وربط تطبيقي ببيئة عدن يلائم المتفوقين في ${gradeChange.grade}.`;
      }
      if (updated.deck) updated.deck = G.generateSlideDeck(updated.ctx);
      changes.push(`تم تحويل المستوى من **${oldGrade}** إلى **${gradeChange.grade}** ومواءمة التمايز والأسلوب العمري.`);
    }

    // 2. Edit / Shorten / Story-ify Intro (التمهيد)
    if (/تمهيد|تهيئة|مقدمة/.test(t)) {
      let newIntro;
      if (/اختصر|قصير|مختصر|سطر/.test(t)) {
        newIntro = `تمهيد سريع (دقيقتان): سؤال مفتوح يثير فضول الطلاب حول «${updated.ctx.lesson}» وربطه بمشهد يومي من ${updated.ctx.adenContext}.`;
        changes.push('تم اختصار التمهيد ليصبح مركزاً ومباشراً في دقيقتين فقط.');
      } else if (/قصة|حكاية/.test(t)) {
        newIntro = `تمهيد قصصي (3 دقائق): خرج الطالب سالم صباحاً قرب ${updated.ctx.adenContext} ولاحظ مشهداً يرتبط بـ «${updated.ctx.lesson}»، فتساءل مع زملائه: كيف ولماذا يحدث هذا؟`;
        changes.push('تم تحويل التمهيد إلى قصة قصيرة مشوّقة من بيئة عدن.');
      } else {
        newIntro = `تمهيد تفاعلي محدّث (3 دقائق): عرض لغز بصري سريع عن «${updated.ctx.lesson}» ومناقشة توقعات الطلاب في ثنائيات قبل عرض المفهوم.`;
        changes.push('تم تحديث التمهيد بأسلوب تفاعلي أكثر تشويقاً.');
      }
      updated.intro = newIntro;
      if (Array.isArray(updated.timeline) && updated.timeline.length) {
        updated.timeline[0][3] = newIntro;
      }
    }

    // 3. Edit / Add / Shorten Objectives (الأهداف)
    if (/الأهداف|الهدف/.test(t)) {
      if (!Array.isArray(updated.objectives)) {
        updated.objectives = G.generateLessonPlan(updated.ctx).objectives;
      }
      if (/أضف|اضف|زد/.test(t)) {
        const addedObj = `أن يربط الطالب بين مفاهيم «${updated.ctx.lesson}» وتطبيقاتها العملية في حياته اليومية في عدن بدقة.`;
        updated.objectives.push(addedObj);
        changes.push(`تمت إضافة هدف سلوكي جديد (أصبح عدد الأهداف ${updated.objectives.length}).`);
      } else if (/اختصر|قلل|بسّط/.test(t)) {
        updated.objectives = updated.objectives.slice(0, 3).map((o) => o.replace(/بدقة ووضوح وفق المنهج اليمني.*/, 'بوضوح.'));
        changes.push(`تم اختصار الأهداف إلى ${updated.objectives.length} أهداف مركّزة وواضحة.`);
      } else {
        updated.objectives = [
          `أن يفسّر الطالب الفكرة الأساسية في «${updated.ctx.lesson}» بأسلوبه الخاص.`,
          `أن يطبّق الطالب ما تعلمه من «${updated.ctx.lesson}» في حل موقف عملي من بيئة ${updated.ctx.adenContext}.`,
          `أن يميّز الطالب بين الأمثلة الصحيحة وغير الصحيحة حول «${updated.ctx.lesson}» في دقيقتين.`
        ];
        changes.push('تمت إعادة صياغة الأهداف السلوكية لتكون أكثر قابلية للقياس وتطبيقاً عملياً.');
      }
    }

    // 4. Add / Remove / Edit Questions (الأسئلة)
    if (/سؤال|أسئلة|اسئلة/.test(t)) {
      if (!Array.isArray(updated.questions)) {
        updated.type = 'assessment-and-curriculum';
        updated.questions = G.generateAssessment(updated.ctx).allQs;
      }
      if (/احذف|شيل|قلل/.test(t) && updated.questions.length > 1) {
        updated.questions.pop();
        changes.push(`تم حذف السؤال الأخير (المتبقي الآن ${updated.questions.length} أسئلة).`);
      } else {
        let count = 1;
        if (/سؤالين|2|اثنين/.test(t)) count = 2;
        else if (/3|ثلاث|ثلاثة/.test(t)) count = 3;
        const pool = [
          {
            q: `كيف يمكن تطبيق مفهوم «${updated.ctx.lesson}» لحل مشكلة واقعية نراها في ${updated.ctx.adenContext}؟`,
            options: ['من خلال الربط العملي والملاحظة المنظمة', 'بتجاهل الأسباب والنتائج', 'بالحفظ دون فهم'],
            correct: 0,
            bloom: 'تطبيق وتحليل',
            pts: 2
          },
          {
            q: `اكتشف الخطأ العلمي أو المفهومي المرتبط بـ «${updated.ctx.lesson}» واختر التصويب الأدق:`,
            options: ['الاعتماد على الدليل والمثال الصحيح للدرس', 'تعميم معلومة غير مرتبطة بالموضوع', 'الخلط بين السبب والنتيجة'],
            correct: 0,
            bloom: 'تقويم وتفكير ناقد',
            pts: 2
          },
          {
            q: `أي العبارات التالية تلخّص القيمة الأهم المستفادة من درس «${updated.ctx.lesson}»؟`,
            options: ['توظيف المعرفة بوعي ومسؤولية في حياتنا اليومية', 'الاكتفاء بقراءة العنوان فقط', 'لا علاقة للدرس بواقعنا'],
            correct: 0,
            bloom: 'استنتاج',
            pts: 2
          }
        ];
        for (let i = 0; i < count; i++) {
          updated.questions.push(pool[(updated.questions.length + i) % pool.length]);
        }
        changes.push(`تمت إضافة ${count === 2 ? 'سؤالين جديدين' : count === 1 ? 'سؤال جديد' : `${count} أسئلة جديدة`} إلى الاختبار (الإجمالي الآن: **${updated.questions.length} أسئلة**).`);
      }
    }

    // 5. Change Activity / Game Type (6 Studio Mechanics!)
    if (/نشاط|لعبة|عجلة|ذاكرة|بطاقات|سحب|إفلات|تصنيف|سباق|فرق|اكتشف|الخطأ|تحدي\s*2/.test(t) && !/شريحة/.test(t)) {
      let nextGame = updated.gameType || 'wheel';
      let label = 'عجلة الحظ التفاعلية';
      if (/سحب|إفلات|تصنيف/.test(t)) { nextGame = 'dragdrop'; label = 'لعبة السحب والإفلات والتصنيف'; }
      else if (/ذاكرة|بطاقات/.test(t)) { nextGame = 'memory'; label = 'تحدي البطاقات والذاكرة'; }
      else if (/اكتشف|خطأ|الخطأ/.test(t)) { nextGame = 'spoterror'; label = 'تحدي اكتشاف الخطأ وتصويبه'; }
      else if (/سباق|فرق/.test(t)) { nextGame = 'race'; label = 'مسابقة سباق الفرق'; }
      else if (/تحدي|اختيار/.test(t)) { nextGame = 'quiz'; label = 'مسابقة الاختيار المتعدد 2×2'; }
      else if (/عجلة/.test(t)) { nextGame = 'wheel'; label = 'عجلة الحظ التفاعلية'; }
      updated.gameType = nextGame;
      if (Array.isArray(updated.timeline) && updated.timeline.length >= 3) {
        updated.timeline[2][3] = `تطبيق عملي عبر ${label} لدرس «${updated.ctx.lesson}» بمشاركة جميع المجموعات.`;
      }
      changes.push(`تم تحديث ميكانيكية اللعبة والنشاط إلى **${label}** مع المؤثرات الصوتية وقصاصات الاحتفال.`);
    }

    // 6. General Concise / Aden Enrichment edit
    if (!changes.length) {
      if (/اختصر|بسّط/.test(t)) {
        if (updated.intro) updated.intro = `مدخل مختصر ومباشر لدرس «${updated.ctx.lesson}» خلال دقيقتين.`;
        if (Array.isArray(updated.objectives)) updated.objectives = updated.objectives.slice(0, 3);
        changes.push('تم اختصار وتبسيط محتوى العمل الحالي ليصبح أسرع وأوضح داخل الحصة.');
      } else if (/عدن|مثال|أمثلة/.test(t)) {
        const adenEx = `مثال تطبيقي من واقع ${updated.ctx.adenContext} يربط الطالب مباشرة بمفهوم «${updated.ctx.lesson}».`;
        if (Array.isArray(updated.timeline) && updated.timeline.length >= 2) {
          updated.timeline[1][3] = updated.timeline[1][3] + '\n' + adenEx;
        }
        changes.push(`تمت إضافة ربط وأمثلة إضافية من واقع **${updated.ctx.adenContext}**.`);
      } else {
        return null;
      }
    }

    // Persist mutated activeArtifact onto the conversation!
    chat.activeArtifact = updated;

    // Build crisp human summary of the exact edit
    let previewSnippet = '';
    if (/الأهداف|الهدف/.test(t) && updated.objectives) {
      previewSnippet = '\n\n**الأهداف بعد التعديل:**\n' + updated.objectives.map((o, i) => `${i + 1}. ${o}`).join('\n');
    } else if (/تمهيد|تهيئة|مقدمة/.test(t) && updated.intro) {
      previewSnippet = `\n\n**التمهيد المحدّث:**\n${updated.intro}`;
    } else if (/سؤال|أسئلة|اسئلة/.test(t) && updated.questions) {
      const latest = updated.questions.slice(-2);
      previewSnippet = '\n\n**أحدث الأسئلة المضافة:**\n' + latest.map((q, i) => `• ${q.q}`).join('\n');
    }

    return {
      text: `تم التعديل على **${artifactMeta(updated.type).title} — «${updated.title}»** (الإصدار ${updated.version}):\n\n${changes.map((c) => `• ${c}`).join('\n')}${previewSnippet}`,
      artifacts: [updated],
      wasIterativeEdit: true,
      suggestedSkill: detectPreferenceSuggestion(text, chat)
    };
  }

  // ==================== SMART ARABIC INTENT PARSER (OFFLINE ENGINE) ====================
  function parseTeacherPrompt(text) {
    const t = text.trim();
    const ctxPatch = {};
    let mentionedLesson = false;

    const sampleHit = G.SAMPLE_LESSONS.find((s) =>
      t.includes(s.lesson) ||
      (s.id === 'water-cycle' && /دورة\s*الماء/.test(t)) ||
      (s.id === 'arabic-nominal' && /الجملة\s*الاسمية|المبتدأ\s*والخبر/.test(t)) ||
      (s.id === 'islamic-honesty' && /الصدق|الأمانة/.test(t)) ||
      (s.id === 'math-fractions' && /النسبة|التناسب/.test(t)) ||
      (s.id === 'physics-ohm' && /أوم|المقاومة\s*الكهربائية/.test(t))
    );
    if (sampleHit) {
      mentionedLesson = true;
      Object.assign(ctxPatch, {
        stage: sampleHit.stage, grade: sampleHit.grade, subject: sampleHit.subject,
        unit: sampleHit.unit, lesson: sampleHit.lesson, duration: sampleHit.duration,
        adenContext: sampleHit.adenContext, content: sampleHit.content
      });
    } else {
      const gPatch = extractGradeChange(t);
      if (gPatch) Object.assign(ctxPatch, gPatch);

      const subjMap = [
        [/علوم|فيزياء|كيمياء|أحياء/, 'العلوم'],
        [/عربي|نحو|إملاء|قراءة|بلاغة|لغتي/, 'اللغة العربية'],
        [/إسلامية|قرآن|حديث|فقه|توحيد/, 'التربية الإسلامية'],
        [/رياضيات|حساب|هندسة|جبر|كسور/, 'الرياضيات'],
        [/اجتماعيات|تاريخ|جغرافيا|وطنية/, 'الدراسات الاجتماعية'],
        [/إنجليزي|انجليزي|english/i, 'اللغة الإنجليزية'],
        [/حاسوب|برمجة|تقنية/, 'الحاسوب والتقنية']
      ];
      for (const [rx, name] of subjMap) {
        if (rx.test(t)) { ctxPatch.subject = name; break; }
      }

      const lessonMatch = t.match(/(?:لدرس|درس|بعنوان|موضوع|عن|حول)\s*[«"']?([^،.\n؟?]+?)(?:[»"']|\s+(?:للصف|الصف|في\s+مادة|مع|وأنشئ|وصمم|وحضّر|بسرعة|للطلاب|$))/);
      if (lessonMatch && lessonMatch[1] && lessonMatch[1].trim().length >= 3 && !/^(هذا|الدرس|نفس|فوق|الماضي|الفروق|الطلاب|سريع|جديد|اليوم)/.test(lessonMatch[1].trim())) {
        const title = lessonMatch[1].trim();
        mentionedLesson = true;
        ctxPatch.lesson = title;
        ctxPatch.content = `المفهوم الأول في ${title}: الفكرة الأساسية وأهميتها وفق المنهج اليمني (عدن).\nالمفهوم الثاني في ${title}: أمثلة عملية من حياة الطالب اليومية.\nالمفهوم الثالث في ${title}: الربط ببيئة عدن واليمن.\nالخلاصة والتطبيق في ${title}.`;
      }
    }

    if (Object.keys(ctxPatch).length) patchActiveContext(ctxPatch);

    let tools = [];
    if (/حزمة|متكاملة|كل\s*الأدوات/.test(t)) {
      tools = ['lesson-planner', 'animated-pptx', 'interactive-activities', 'assessment-and-curriculum'];
    } else {
      if (/خطة|تحضير|حضّر|حضر|وورد|word|docx/i.test(t)) tools.push('lesson-planner');
      if (/عرض|بوربوينت|باوربوينت|شرائح|سلايد|pptx|تقديمي/i.test(t)) tools.push('animated-pptx');
      if (/لعبة|عجلة|صناديق|سباق|مطابقة|مسابقة\s*تفاعلية|html5/i.test(t)) tools.push('interactive-activities');
      if (/صورة|إنفوجرافيك|انفوجرافيك|خريطة\s*مفاهيم|خريطة\s*ذهنية|ملصق|بطاقة\s*بصرية/i.test(t)) tools.push('educational-visuals');
      if (/تعليق\s*صوتي|نشيد|أنشودة|أغنية|قصة\s*للدرس|tts/i.test(t)) tools.push('voice-and-songs');
      if (/فيديو|مونتاج|ريلز|شورتس|سبورة\s*بيضاء/i.test(t)) tools.push('video-montage');
      if (/اختبار|ورقة\s*عمل|بنك\s*أسئلة|تقويم|امتحان|مع\s*الحل|نموذج\s*إجابة/i.test(t)) tools.push('assessment-and-curriculum');
    }

    let gameType = 'wheel';
    if (/سحب|إفلات|تصنيف/.test(t)) gameType = 'dragdrop';
    else if (/ذاكرة|بطاقات/.test(t)) gameType = 'memory';
    else if (/اكتشف|خطأ|الخطأ/.test(t)) gameType = 'spoterror';
    else if (/سباق|فرق/.test(t)) gameType = 'race';
    else if (/اختيار|تحدي\s*2/.test(t)) gameType = 'quiz';

    let visualMode = /خريطة\s*مفاهيم|خريطة\s*ذهنية/.test(t) ? 'concept-map' : 'infographic';
    let colorOverride = detectColorOverride(t);
    let difficulty = /صعب|متقدم|تفكير\s*ناقد/.test(t) ? 'hard' : 'standard';

    let audioMode = 'voiceover';
    if (/نشيد|أغنية|أنشودة/.test(t)) audioMode = 'song';
    else if (/قصة|حكاية/.test(t)) audioMode = 'story';

    let intent = 'explicit_tools';
    let ideaKind = null;

    if (tools.length === 0) {
      const normalized = t.replace(/[؟?!.،,\s]+/g, ' ').trim();
      const isPureGreeting = /^(مرحبا|مرحباً|اهلا|أهلا|أهلاً|اهلين|أهلين|هلا|يا هلا|السلام عليكم|سلام عليكم|سلام|صباح الخير|صباح النور|مساء الخير|مساء النور|كيفك|كيف الحال|كيف حالك|اخبارك|أخبارك|هاي|hi|hello|hey)(\s+(يا\s*)?(سما|سماء))?$/i.test(normalized);
      const isThanks = /^(شكرا|شكراً|مشكور|مشكورة|يعطيك العافية|تسلم|تسلمي|يسلمو|جزاك الله خير|بارك الله فيك|رائع|ممتاز|جميل|تمام|أحسنت|احسنت|حلو)(\s+(لك|سما|جدا|جداً))?$/i.test(normalized);
      const isPrefOnly = /(دائماً|دائما|دايماً|دايما|اعتمد|لا\s*تكتب|لا\s*تكتبي|بدون\s*مقدمات|كل\s*مرة)/.test(t) && !mentionedLesson;

      if (isPureGreeting) intent = 'greeting';
      else if (isThanks) intent = 'thanks';
      else if (isPrefOnly) intent = 'preference_only';
      else if (/تمهيد|تهيئة|مقدمة|افتتاحية|بداية\s*الدرس|تشويق/.test(t)) { intent = 'pedagogical_idea'; ideaKind = 'warmup'; }
      else if (/اشرح|شرح|بسّط|بسط|تشبيه|مثال|أمثلة|امثلة|كيف\s*أوصل|كيف\s*أشرح|مفهوم/.test(t)) { intent = 'pedagogical_idea'; ideaKind = 'explain'; }
      else if (/استراتيجية|نشاط|فكرة|أفكار|افكار|تفاعل|تحفيز|مجموعات|واجب|سؤال/.test(t)) { intent = 'pedagogical_idea'; ideaKind = 'strategy'; }
      else if (!mentionedLesson || t.length < 26) intent = 'clarify';
      else { intent = 'pedagogical_idea'; ideaKind = 'general_lesson'; }
    }

    return { tools, gameType, visualMode, colorOverride, difficulty, audioMode, intent, ideaKind, mentionedLesson, ctx: getActiveContext() };
  }

  async function buildOfflineAssistantReply(promptText, chat, variantOffset = 0) {
    const enabledSkills = getEnabledSkills();
    const isConciseSkill = enabledSkills.some((s) => /لا\s*تكتب\s*مقدمات|بدون\s*مقدمات|مباشرة|اختصر/.test(s.name + ' ' + s.rules));
    const isStorySkill = enabledSkills.some((s) => /تمهيد.*قصة|قصة\s*قصيرة/.test(s.name + ' ' + s.rules));
    const pick = (arr) => arr[(offlineReplySeed++ + variantOffset) % arr.length];

    // 1. Direct Skill Creation inside chat!
    const directSkill = detectDirectSkillCreation(promptText, chat);
    if (directSkill) {
      const saved = await addOrUpdateSkill(directSkill);
      return {
        text: `تم! صنعتُ وحفظتُ مهارة جديدة باسم **«${saved.name}»** وفعّلتها تلقائياً في **مهارات سما**.\n\n**القاعدة المحفوظة:** ${saved.rules}\n\nسألتزم بها تلقائياً في جميع محادثاتنا القادمة، ويمكنك تعديلها أو إيقافها في أي وقت من القائمة الجانبية.`,
        artifacts: [],
        createdSkillId: saved.id
      };
    }

    // 2. Stateful Iterative Editing on existing chat.activeArtifact!
    const editResult = tryIterativeEditOffline(promptText, chat);
    if (editResult) return editResult;

    const parsed = parseTeacherPrompt(promptText);
    const ctx = parsed.ctx;
    const prefSuggestion = detectPreferenceSuggestion(promptText, chat);

    // 3. Natural Warm Greeting (1–2 sentences ONLY, zero lists!)
    if (parsed.intent === 'greeting') {
      const greetings = [
        'يا أهلاً بك يا أستاذ! يومك جميل، إيش الدرس أو الفكرة اللي حاب نشتغل عليها اليوم؟',
        'وعليكم السلام ورحمة الله يا أستاذ! منوّر، كيف أقدر أساعدك في حصتك اليوم؟',
        'أهلاً وسهلاً يا أستاذ! جاهزة نبدع معاً، عندك درس تحضّره ولا فكرة حاب نطوّرها؟'
      ];
      return { text: pick(greetings), artifacts: [] };
    }

    // 4. Thanks
    if (parsed.intent === 'thanks') {
      return { text: 'العفو يا أستاذ، يسعدني جداً أساعدك! أي تعديل أو فكرة ثانية أنا حاضرة.', artifacts: [] };
    }

    // 5. Teacher stated a pure stylistic preference (e.g. "دائماً اجعل التمهيد قصة قصيرة" or "لا تكتب مقدمات طويلة")
    if (parsed.intent === 'preference_only') {
      return {
        text: 'ممتاز يا أستاذ، فهمت أسلوبك المفضّل وسألتزم به في ردودنا من الآن.',
        artifacts: [],
        suggestedSkill: prefSuggestion
      };
    }

    // 6. Vague request -> 1 short clarifying question
    if (parsed.intent === 'clarify') {
      return {
        text: 'أبشر يا أستاذ! قلّي بس عنوان الدرس والصف، وهل حاب نبدأ بفكرة تمهيد أو شرح أم نجهّز لك خطة أو اختبار؟',
        artifacts: []
      };
    }

    // 7. Focused Creative Pedagogical Ideas (NO unsolicited files!)
    if (parsed.intent === 'pedagogical_idea') {
      const lesson = ctx.lesson;
      const aden = ctx.adenContext || 'بيئة عدن';

      if (parsed.ideaKind === 'warmup') {
        const lead = isConciseSkill ? '' : `إليك أفكار تمهيد مشوّقة (3 دقائق) لدرس **«${lesson}»**:\n\n`;
        const body = isStorySkill
          ? `1. **قصة قصيرة من عدن (وفق مهارتك المفعّلة):** مرّ الطالب سالم صباحاً قرب ${aden} فلاحظ ظاهرة ترتبط بـ **${lesson}** وتوقف يسأل زملاءه: *«كيف يحدث ذلك برأيكم؟»*\n2. **تكملة القصة:** اطلب من طالبين توقّع نهاية القصة في 30 ثانية قبل كشف مفهوم الدرس.\n3. **سؤال الفضول:** اربط نهاية القصة بعنوان الدرس مباشرة على السبورة.`
          : `1. **لغز الدقيقة الواحدة:** اطرح سؤالاً مثيراً للفضول عن **${lesson}** مربوطاً بمشهد مألوف في ${aden} واتركهم يتوقعون الإجابة في ثنائيات.\n2. **تحدي الكلمات الثلاث:** اكتب 3 كلمات مفتاحية من الدرس على السبورة واطلب منهم تخمين الرابط بينها خلال 45 ثانية.\n3. **التصويت السريع:** اعرض عبارة مثيرة للجدل عن الدرس واطلب رفع اليد للموافقة أو الرفض مع السبب.`;
        const closing = isConciseSkill ? '' : '\n\nتحب نعدّل على وحدة منها أو نحوّلها لخطة درس كاملة؟';
        return { text: lead + body + closing, artifacts: [], suggestedSkill: prefSuggestion };
      }

      if (parsed.ideaKind === 'explain') {
        const lead = isConciseSkill ? '' : `لتبسيط **«${lesson}»** لطلاب **${ctx.grade}** بسلاسة:\n\n`;
        return {
          text: `${lead}• **التشبيه الواقعي:** اربط الفكرة بمشهد مألوف في ${aden} ليتخيّلها الطالب قبل حفظ المصطلح.\n• **قاعدة الـ 3 محطات:** قسّم الشرح إلى 3 خطوات قصيرة، وبعد كل خطوة يعيد طالب صياغتها بكلماته.\n• **سؤال كشف الفهم:** اطرح مثالاً معاكساً لتمييز من فهم فعلاً ممن حفظ فقط.`,
          artifacts: [],
          suggestedSkill: prefSuggestion
        };
      }

      if (parsed.ideaKind === 'strategy') {
        return {
          text: `3 أفكار صفية عملية لـ **«${lesson}»**:\n\n1. **فكّر – زاوج – شارك (90 ثانية):** سؤال واحد ذكي، تفكير فردي ثم نقاش ثنائي ثم مشاركة عشوائية.\n2. **محقق الخطأ المقصود:** اكتب معلومة فيها خطأ واحد خفي عن **${lesson}** واجعل المجموعات تكتشفه وتصحّحه.\n3. **بطاقة الخروج السريعة:** آخر دقيقتين يكتب كل طالب فكرة واحدة فهمها اليوم.`,
          artifacts: [],
          suggestedSkill: prefSuggestion
        };
      }

      return {
        text: `بخصوص درس **«${lesson}»** (${ctx.grade})، تحب نبدأ بفكرة تمهيد سريعة، أم نجهّز له خطة درس أو عرضاً أو اختباراً؟`,
        artifacts: [],
        suggestedSkill: prefSuggestion
      };
    }

    // 8. Explicit Tool Request -> build stateful artifact & save as chat.activeArtifact!
    const artifacts = parsed.tools.map((type) => buildStatefulArtifact(type, ctx, {
      gameType: parsed.gameType,
      visualMode: parsed.visualMode,
      colorOverride: parsed.colorOverride,
      difficulty: parsed.difficulty,
      audioMode: parsed.audioMode
    }));

    // Keep the primary created artifact alive in conversation memory for future edits!
    chat.activeArtifact = artifacts[0];

    const toolLabels = {
      'lesson-planner': 'خطة الدرس (Word)',
      'animated-pptx': 'العرض المتحرك (PPTX)',
      'interactive-activities': 'اللعبة الصفية (HTML5)',
      'educational-visuals': 'الإنفوجرافيك البصري (PNG)',
      'voice-and-songs': 'التعليق الصوتي / النشيد',
      'video-montage': 'فيديو الدرس التعليمي',
      'assessment-and-curriculum': 'الاختبار ونموذج الإجابة'
    };

    const appliedSkillsNote = enabledSkills.length
      ? `\n\n*تمت مراعاة ${enabledSkills.length === 1 ? `مهارة «${enabledSkills[0].name}»` : `${enabledSkills.length} مهارات مفعّلة`} تلقائياً.*`
      : '';

    const replyText = isConciseSkill
      ? `تم إعداد **${parsed.tools.map((k) => toolLabels[k]).join(' + ')}** لدرس **«${ctx.lesson}»** (${ctx.grade}).${appliedSkillsNote}`
      : `جاهز يا أستاذ! أعددت لك **${parsed.tools.map((k) => toolLabels[k]).join(' و')}** لدرس **«${ctx.lesson}»** (${ctx.grade}). يمكنك معاينته أو تصديره مباشرة، وإذا أردت تعديل الأهداف أو الصف أو التمهيد أو إضافة أسئلة بس قلّي وسأعدّل عليه فوراً.${appliedSkillsNote}`;

    return { text: replyText, artifacts, suggestedSkill: prefSuggestion };
  }

  // ==================== CLOUD AI ROUTER (ONLINE-FIRST DEFAULT + SILENT 11-MODEL FAILOVER) ====================
  function loadAiConfig() {
    const defaultOnline = { provider: 'explabs', apiKey: '', providerKeys: {}, model: 'auto-smart', endpoint: '', forceOffline: false };
    try {
      const rawV2 = localStorage.getItem(STORAGE_AI);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        aiConfig = Object.assign({}, defaultOnline, parsed, {
          providerKeys: Object.assign({}, (parsed && parsed.providerKeys) || {})
        });
        if (aiConfig.apiKey && aiConfig.provider && !aiConfig.providerKeys[aiConfig.provider]) {
          aiConfig.providerKeys[aiConfig.provider] = aiConfig.apiKey;
        }
        if (aiConfig.provider === 'builtin' && !aiConfig.forceOffline) {
          aiConfig.provider = 'explabs';
          aiConfig.model = 'auto-smart';
        }
        return;
      }
      // Migrate from legacy v1: preserve any user API key, but OVERRIDE stale offline/builtin default to Online-First!
      const rawV1 = localStorage.getItem(STORAGE_AI_LEGACY);
      if (rawV1) {
        const legacy = JSON.parse(rawV1);
        if (legacy && legacy.provider && legacy.provider !== 'builtin') {
          aiConfig = Object.assign({}, defaultOnline, legacy, { forceOffline: false });
        } else {
          aiConfig = Object.assign({}, defaultOnline, { apiKey: (legacy && legacy.apiKey) || '' });
        }
      } else {
        aiConfig = Object.assign({}, defaultOnline);
      }
      saveAiConfig();
    } catch (e) {
      aiConfig = Object.assign({}, defaultOnline);
    }
  }

  function saveAiConfig() {
    try { localStorage.setItem(STORAGE_AI, JSON.stringify(aiConfig)); } catch (e) {}
  }

  function getSmartModelOrder(promptText, preferredModel) {
    const t = String(promptText || '');
    let ranked;
    if (preferredModel && preferredModel !== 'auto-smart' && EXPLABS_MODELS.includes(preferredModel)) {
      ranked = [preferredModel, ...EXPLABS_MODELS.filter((m) => m !== preferredModel)];
    } else if (t.length > 260 || /حزمة|شامل|حلل|لخص|وحدة|إبداع|صمّم|خريطة|إنفوجرافيك/.test(t)) {
      ranked = ['gemini-4-neon', 'claude-sonnet-5.5', 'gemini-4-argon', 'kimi-k3.1-pro', 'kimi-k2.6', 'claude-opus-5.5', 'gpt-6.2-sol', 'minimax-m3-batch', 'gpt-6-luna', 'claude-haiku-5.5', 'gemini-3.8-flash'];
    } else if (/رياضيات|فيزياء|كيمياء|معادلة|اختبار|أسئلة/.test(t)) {
      ranked = ['gpt-6.2-sol', 'gemini-4-neon', 'claude-sonnet-5.5', 'gemini-4-argon', 'kimi-k3.1-pro', 'kimi-k2.6', 'claude-opus-5.5', 'gpt-6-luna', 'claude-haiku-5.5', 'gemini-3.8-flash', 'minimax-m3-batch'];
    } else if (/خطة|تحضير|نشيد|قصة|عربي|نحو|إسلامية/.test(t)) {
      ranked = ['claude-sonnet-5.5', 'claude-opus-5.5', 'gemini-4-neon', 'gemini-4-argon', 'kimi-k2.6', 'gpt-6.2-sol', 'gpt-6-luna', 'kimi-k3.1-pro', 'claude-haiku-5.5', 'gemini-3.8-flash', 'minimax-m3-batch'];
    } else {
      ranked = ['claude-haiku-5.5', 'gemini-3.8-flash', 'gemini-4-neon', 'claude-sonnet-5.5', 'kimi-k2.6', 'gemini-4-argon', 'gpt-6-luna', 'gpt-6.2-sol', 'claude-opus-5.5', 'kimi-k3.1-pro', 'minimax-m3-batch'];
    }
    const now = Date.now();
    return [...ranked.filter((m) => (modelCooldownUntil[m] || 0) <= now), ...ranked.filter((m) => (modelCooldownUntil[m] || 0) > now)];
  }

  async function fetchWithTimeout(url, options, timeoutMs = 12000) {
    if (typeof AbortController === 'undefined') return fetch(url, options);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try { return await fetch(url, Object.assign({}, options, { signal: ctrl.signal })); }
    finally { clearTimeout(timer); }
  }

  async function callExternalLlm(promptText, chat, overrideCfg = null, onStatus = null) {
    const cfg = overrideCfg || aiConfig;
    const isDesktopElectron = Boolean(window.SamaElectron && window.SamaElectron.chatProxy);
    if (!cfg || cfg.forceOffline || cfg.provider === 'builtin') return null;
    if (!navigator.onLine && cfg.provider !== 'ollama') return null;

    const canUseProxy = (cfg.provider === 'explabs' || cfg.provider === 'openrouter' || cfg.provider === 'groq');
    if (PROVIDER_DEFAULTS[cfg.provider]?.needsKey && !cfg.apiKey && !canUseProxy) return null;

    const ctx = getActiveContext();
    const skillsBlock = buildSkillsPromptBlock();
    const artifactBlock = summarizeActiveArtifactForLLM(chat ? chat.activeArtifact : null);

    const systemPrompt = `أنتِ «سما»، المساعدة الحوارية الذكية والودودة والمبدعة لمعلم في مدارس سماء عدن الأهلية النموذجية (المنهج اليمني — عدن).

قواعد شخصيتك الصارمة:
1. تحدثي بأسلوب حواري طبيعي، دافئ، وعملي كزميلة تدريس مبدعة، وافهمي الفصحى واللهجة اليمنية اليومية بسلاسة.
2. في التحيات العادية (مرحباً، السلام عليكم، أهلاً...): ردّي بجملة أو جملتين ودودتين فقط دون سرد قوائم وظائف أو تكرار اسم المدرسة.
3. أعطِ المعلم ما طلبه بالضبط فقط (No Unsolicited Output).
4. ذاكرة حقيقية: راجعي كامل سجل المحادثة والعمل النشط (activeArtifact) وعدّلي عليه بدقة كلما طلب المعلم تعديلاً، واذكري باختصار ما تم تعديله.${skillsBlock}${artifactBlock}

السياق النشط للجلسة (إن كان مرتبطاً بطلب المعلم): المادة (${ctx.subject})، الصف (${ctx.grade})، الدرس (${ctx.lesson}).`;

    // Send FULL conversation history (up to last 40 messages) so real memory never drops!
    const allHistory = ((chat && chat.messages) ? chat.messages : []).slice(-40).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: String(m.text || '').slice(0, 1600)
    }));
    const fullMessages = [{ role: 'system', content: systemPrompt }, ...allHistory, { role: 'user', content: promptText }];

    const invokeOpenAiCompat = async (modelToUse) => {
      if (isDesktopElectron && (cfg.provider === 'explabs' || cfg.provider === 'openrouter' || cfg.provider === 'groq')) {
        const eData = await window.SamaElectron.chatProxy({
          provider: cfg.provider,
          endpoint: PROVIDER_DEFAULTS[cfg.provider].endpoint,
          apiKey: cfg.apiKey || '',
          model: modelToUse,
          messages: fullMessages
        });
        if (eData && eData.error) {
          const e = new Error(eData.error);
          if (/missing api key|401/i.test(String(eData.error))) e.noRetry = true;
          throw e;
        }
        return eData?.choices?.[0]?.message?.content || null;
      }

      // Use same-origin /api/chat when hosted on Cloudflare Pages or local server;
      // otherwise (Android APK, iOS Capacitor, Electron, GitHub Pages) use secure HTTPS Cloudflare proxy!
      if ((cfg.provider === 'explabs' || cfg.provider === 'openrouter' || cfg.provider === 'groq') &&
          (serverOnline || !cfg.apiKey)) {
        const proxyUrl = (serverOnline && window.location.hostname !== 'jalsydy214-sys.github.io')
          ? '/api/chat'
          : CLOUD_PROXY_URL;
        const proxyRes = await fetchWithTimeout(proxyUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: cfg.provider,
            endpoint: PROVIDER_DEFAULTS[cfg.provider].endpoint,
            apiKey: cfg.apiKey || '',
            model: modelToUse,
            messages: fullMessages
          })
        }, 14000);
        if (proxyRes.status === 401 || proxyRes.status === 404) {
          const e = new Error(`Proxy HTTP ${proxyRes.status}`);
          e.noRetry = true;
          throw e;
        }
        if (!proxyRes.ok) throw new Error(`Proxy HTTP ${proxyRes.status}`);
        const proxyData = await proxyRes.json();
        if (proxyData.error) {
          const e = new Error(proxyData.error);
          if (/missing api key|unauthorized/i.test(String(proxyData.error))) e.noRetry = true;
          throw e;
        }
        return proxyData?.choices?.[0]?.message?.content || null;
      }

      const endpoint = cfg.provider === 'ollama'
        ? (cfg.endpoint || PROVIDER_DEFAULTS.ollama.endpoint)
        : PROVIDER_DEFAULTS[cfg.provider].endpoint;
      const headers = { 'Content-Type': 'application/json' };
      if (cfg.apiKey) headers['Authorization'] = `Bearer ${cfg.apiKey}`;
      if (cfg.provider === 'openrouter') {
        headers['HTTP-Referer'] = window.location.origin;
        headers['X-Title'] = 'Sama AI - Sama Aden Schools';
      }

      const res = await fetchWithTimeout(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model: modelToUse, messages: fullMessages, temperature: 0.7 })
      }, 12000);
      if (res.status === 401) {
        const e = new Error(`${cfg.provider} HTTP 401`);
        e.noRetry = true;
        throw e;
      }
      if (!res.ok) throw new Error(`${cfg.provider} (${modelToUse}) HTTP ${res.status}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || null;
    };

    if (cfg.provider === 'gemini') {
      const model = cfg.model || 'gemini-2.5-flash';
      if (onStatus) onStatus(`سما تفكّر عبر ${model}...`);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const geminiContents = [...allHistory, { role: 'user', content: promptText }].map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));
      const res = await fetchWithTimeout(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: geminiContents
        })
      }, 12000);
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return txt ? { text: txt, modelUsed: model, switched: false } : null;
    }

    if (cfg.provider === 'explabs') {
      const candidates = getSmartModelOrder(promptText, cfg.model);
      let lastErr = null;
      for (let i = 0; i < candidates.length; i++) {
        const m = candidates[i];
        if (onStatus) onStatus(i === 0 ? `سما تفكّر وتجهّز لك...` : `انتقال تلقائي سريع إلى ${m}...`);
        try {
          const textOut = await invokeOpenAiCompat(m);
          if (textOut) {
            delete modelCooldownUntil[m];
            return { text: textOut, modelUsed: m, switched: i > 0 };
          }
        } catch (err) {
          lastErr = err;
          if (err && err.noRetry) break;
          modelCooldownUntil[m] = Date.now() + MODEL_COOLDOWN_MS;
        }
      }
      throw lastErr || new Error('All models unavailable');
    }

    const fallbackModel = cfg.model || PROVIDER_DEFAULTS[cfg.provider].model;
    if (onStatus) onStatus(`سما تفكّر عبر ${fallbackModel}...`);
    const out = await invokeOpenAiCompat(fallbackModel);
    return out ? { text: out, modelUsed: fallbackModel, switched: false } : null;
  }

  // ==================== CHAT RENDERING (ZERO-CLUTTER WELCOME & BORDERLESS CHAT) ====================
  function artifactMeta(type) {
    const map = {
      'lesson-planner': { icon: SVG.fileText, title: 'خطة تحضير الدرس', badge: 'Word .docx', desc: 'أهداف سلوكية، جدول بالدقائق، وفروق فردية' },
      'animated-pptx': { icon: SVG.presentation, title: 'العرض التقديمي المتحرك', badge: 'PPTX RTL', desc: 'شرائح عربية بحركة دخول عند النقر' },
      'interactive-activities': { icon: SVG.gamepad, title: 'اللعبة الصفية التفاعلية', badge: 'HTML5', desc: '3 مستويات تمايز تعمل أوفلاين' },
      'educational-visuals': { icon: SVG.image, title: 'الإنفوجرافيك البصري', badge: 'PNG عالي الدقة', desc: 'تصميم عربي نقي جاهز للعرض' },
      'voice-and-songs': { icon: SVG.music, title: 'التعليق الصوتي والنشيد', badge: 'TTS مشكّل', desc: 'نص مشكّل مع استماع فوري' },
      'video-montage': { icon: SVG.film, title: 'فيديو الدرس التعليمي', badge: 'WebM', desc: 'معاينة متحركة وتصدير بـ 8 أساليب' },
      'assessment-and-curriculum': { icon: SVG.checkSquare, title: 'الاختبار ونموذج الإجابة', badge: 'Word + HTML5', desc: 'أسئلة متدرجة مع نموذج الحل والتصحيح التلقائي' }
    };
    return map[type] || { icon: SVG.sparkle, title: 'مورد تعليمي', badge: 'سما AI', desc: '' };
  }

  function renderWelcomeHero() {
    document.body.classList.remove('has-chat');
    const container = $('chatContainer');
    container.innerHTML = `
      <div class="welcome-hero">
        <div class="mascot-stage reveal-item" id="mascotStage" style="--delay:0ms;" role="button" tabindex="0" aria-label="شخصية سما التفاعلية">
          <div class="mascot-halo" aria-hidden="true"></div>
          <div class="mascot-ripple r1" aria-hidden="true"></div>
          <div class="mascot-ripple r2" aria-hidden="true"></div>
          <div class="mascot-ripple r3" aria-hidden="true"></div>
          <div class="mascot-energy-ring" aria-hidden="true"></div>
          <div class="mascot-frame">
            <img src="assets/sama-mascot.png" alt="شخصية سما AI" />
          </div>
        </div>

        <h2 class="hero-heading reveal-item" style="--delay:90ms;">
          أهلاً بك يا أستاذ، كيف أساعدك في حصتك اليوم؟
        </h2>
      </div>
    `;

    const mascot = $('mascotStage');
    if (mascot) {
      mascot.addEventListener('click', () => {
        Native.hapticTap('LIGHT');
        $('composerInput').focus();
      });
    }
  }

  function renderStudioArtifactCard(art, mIdx, aIdx) {
    const meta = artifactMeta(art.type);
    const verBadge = art.version && art.version > 1 ? ` · الإصدار ${art.version}` : '';
    const ctx = art.ctx || getActiveContext();
    const pal = G.getSubjectPalette(ctx.subject, art.colorOverride);

    if (art.type === 'animated-pptx') {
      const deck = art.deck || G.generateSlideDeck(ctx, art.colorOverride);
      art.deck = deck;
      const idx = Math.max(0, Math.min(deck.slides.length - 1, Number(art.slidePreviewIdx) || 0));
      const slide = deck.slides[idx];
      return `
        <div class="studio-artifact-card">
          <div class="artifact-head">
            <div class="artifact-title">${meta.icon}<span>${meta.title} (${deck.slides.length} شرائح)</span></div>
            <span class="artifact-badge">${escapeHtml(deck.palette?.name || 'PPTX RTL')}${verBadge}</span>
          </div>
          <div class="inline-slide-viewport" id="inlineSlide_${mIdx}_${aIdx}">
            ${G.renderSlideHtml(slide, idx, deck.slides.length, deck.palette)}
          </div>
          <div class="slide-carousel-nav">
            <button class="btn btn-ghost btn-sm" type="button" data-slide-step="${mIdx}:${aIdx}:-1">السابقة</button>
            <div class="slide-carousel-meta">
              <span dir="ltr">${idx + 1} / ${deck.slides.length}</span>
              <span>·</span>
              <span>${escapeHtml(slide.layoutLabel || '')}</span>
            </div>
            <button class="btn btn-ghost btn-sm" type="button" data-slide-step="${mIdx}:${aIdx}:1">التالية</button>
          </div>
          <div class="artifact-actions">
            <button class="btn btn-primary btn-sm" type="button" data-fs-art="${mIdx}:${aIdx}">${SVG.eye}<span>معاينة ملء الشاشة</span></button>
            <button class="btn btn-ghost btn-sm" type="button" data-export-art="${mIdx}:${aIdx}">${SVG.download}<span>تنزيل PPTX</span></button>
          </div>
        </div>
      `;
    }

    if (art.type === 'educational-visuals') {
      const mode = art.visualMode || 'infographic';
      const vis = G.generateVisualSvg(ctx, mode, art.colorOverride);
      art.svgMarkup = vis.svg;
      return `
        <div class="studio-artifact-card">
          <div class="artifact-head">
            <div class="artifact-title">${meta.icon}<span>${mode === 'concept-map' ? 'خريطة المفاهيم البصرية' : 'الإنفوجرافيك البصري'}</span></div>
            <span class="artifact-badge">SVG + PNG${verBadge}</span>
          </div>
          <div class="game-mechanic-pills">
            <button class="game-mech-pill ${mode === 'infographic' ? 'active' : ''}" type="button" data-vis-mode="${mIdx}:${aIdx}:infographic">إنفوجرافيك بطاقات</button>
            <button class="game-mech-pill ${mode === 'concept-map' ? 'active' : ''}" type="button" data-vis-mode="${mIdx}:${aIdx}:concept-map">خريطة مفاهيم (Bezier)</button>
          </div>
          <div class="inline-svg-viewport">${vis.svg}</div>
          <div class="artifact-actions">
            <button class="btn btn-primary btn-sm" type="button" data-fs-art="${mIdx}:${aIdx}">${SVG.eye}<span>ملء الشاشة</span></button>
            <button class="btn btn-ghost btn-sm" type="button" data-export-art="${mIdx}:${aIdx}">${SVG.download}<span>تنزيل PNG</span></button>
            <button class="btn btn-ghost btn-sm" type="button" data-export-svg="${mIdx}:${aIdx}">${SVG.download}<span>SVG</span></button>
          </div>
        </div>
      `;
    }

    if (art.type === 'interactive-activities') {
      const curMode = art.gameType || 'wheel';
      const mechs = [
        ['wheel', 'عجلة الحظ'], ['quiz', 'تحدي 2×2'], ['memory', 'الذاكرة'],
        ['race', 'سباق الفرق'], ['dragdrop', 'سحب وإفلات'], ['spoterror', 'اكتشف الخطأ']
      ];
      return `
        <div class="studio-artifact-card">
          <div class="artifact-head">
            <div class="artifact-title">${meta.icon}<span>${meta.title}</span></div>
            <span class="artifact-badge">HTML5 · صوت + قصاصات${verBadge}</span>
          </div>
          <p class="artifact-desc">${escapeHtml(art.title || ctx.lesson)} — ${escapeHtml(ctx.grade)} (تعمل 100% أوفلاين على السبورة الذكية والجوال)</p>
          <div class="game-mechanic-pills">
            ${mechs.map(([k, lbl]) => `<button class="game-mech-pill ${curMode === k ? 'active' : ''}" type="button" data-game-mech="${mIdx}:${aIdx}:${k}">${lbl}</button>`).join('')}
          </div>
          <div class="artifact-actions">
            <button class="btn btn-primary btn-sm" type="button" data-fs-art="${mIdx}:${aIdx}">${SVG.play}<span>العب بملء الشاشة</span></button>
            <button class="btn btn-ghost btn-sm" type="button" data-export-art="${mIdx}:${aIdx}">${SVG.download}<span>تنزيل HTML5</span></button>
          </div>
        </div>
      `;
    }

    if (art.type === 'lesson-planner' || art.type === 'assessment-and-curriculum') {
      const isQuiz = art.type === 'assessment-and-curriculum';
      const countInfo = isQuiz
        ? `${(art.questions || []).length} أسئلة + صفحة نموذج الإجابة`
        : `${(art.objectives || []).length} أهداف + جدول بالدقائق + صناديق إبراز`;
      const previewLine = isQuiz
        ? (art.questions && art.questions[0] ? `س1: ${art.questions[0].q}` : '')
        : (art.objectives && art.objectives[0] ? art.objectives[0] : '');
      return `
        <div class="studio-artifact-card">
          <div class="artifact-head">
            <div class="artifact-title">${meta.icon}<span>${meta.title}</span></div>
            <span class="artifact-badge">Word .docx + PDF${verBadge}</span>
          </div>
          <div class="editorial-mini-preview">
            <div class="editorial-mini-banner" style="background:${pal.primary};border-bottom:3px solid ${pal.accent};">
              <strong>${escapeHtml(art.title || ctx.lesson)}</strong>
              <span style="font-size:0.7rem;color:#F8FAFC;">${escapeHtml(ctx.grade)}</span>
            </div>
            <div class="editorial-mini-body">
              <div><strong>${countInfo}</strong></div>
              ${previewLine ? `<div style="color:#475569;">${escapeHtml(previewLine)}</div>` : ''}
            </div>
          </div>
          <div class="artifact-actions">
            <button class="btn btn-primary btn-sm" type="button" data-fs-art="${mIdx}:${aIdx}">${SVG.eye}<span>معاينة وطباعة PDF</span></button>
            <button class="btn btn-ghost btn-sm" type="button" data-export-art="${mIdx}:${aIdx}">${SVG.download}<span>تنزيل Word (.docx)</span></button>
          </div>
        </div>
      `;
    }

    return `
      <div class="studio-artifact-card">
        <div class="artifact-head">
          <div class="artifact-title">${meta.icon}<span>${meta.title}</span></div>
          <span class="artifact-badge">${meta.badge}${verBadge}</span>
        </div>
        <p class="artifact-desc">${escapeHtml(art.title || ctx.lesson)} — ${escapeHtml(ctx.grade)}</p>
        <div class="artifact-actions">
          <button class="btn btn-primary btn-sm" type="button" data-open-art="${mIdx}:${aIdx}">${SVG.eye}<span>معاينة</span></button>
          <button class="btn btn-ghost btn-sm" type="button" data-export-art="${mIdx}:${aIdx}">${SVG.download}<span>تنزيل</span></button>
        </div>
      </div>
    `;
  }

  function renderChatArea() {
    const chat = getActiveChat();
    const container = $('chatContainer');
    if (!chat || !chat.messages.length) {
      renderWelcomeHero();
      return;
    }

    document.body.classList.add('has-chat');

    container.innerHTML = chat.messages.map((m, mIdx) => {
      if (m.role === 'user') {
        return `
          <div class="msg-row user">
            <div class="user-capsule">${formatRichText(m.text)}</div>
            <span class="user-time">${m.time || ''}</span>
          </div>
        `;
      }

      const artifactsHtml = (m.artifacts && m.artifacts.length)
        ? m.artifacts.map((art, aIdx) => renderStudioArtifactCard(art, mIdx, aIdx)).join('')
        : '';

      // Self-Learning Skill Suggestion Card (subtle & non-intrusive)
      let skillSuggestHtml = '';
      if (m.suggestedSkill && m.suggestedSkill.status === 'pending') {
        skillSuggestHtml = `
          <div class="skill-suggest-card">
            <div class="skill-suggest-head">
              <span class="skill-suggest-icon">${SVG.sparkle}</span>
              <span>لاحظت أنك تفضّل هذا الأسلوب، هل أحفظه كمهارة دائمة لدي؟</span>
            </div>
            <div class="skill-suggest-preview">
              <strong>${escapeHtml(m.suggestedSkill.name)}</strong> — ${escapeHtml(m.suggestedSkill.rules)}
            </div>
            <div class="skill-suggest-actions">
              <button class="btn btn-primary btn-sm" type="button" data-accept-skill="${mIdx}">${SVG.check}<span>حفظ كمهارة</span></button>
              <button class="btn btn-ghost btn-sm" type="button" data-dismiss-skill="${mIdx}">تجاهل</button>
            </div>
          </div>
        `;
      } else if (m.suggestedSkill && m.suggestedSkill.status === 'saved') {
        skillSuggestHtml = `
          <div class="active-memory-chip">${SVG.check}<span>تم حفظ «${escapeHtml(m.suggestedSkill.name)}» في مهارات سما</span></div>
        `;
      }

      const createdSkillBtn = m.createdSkillId
        ? `<div style="margin-top:8px;"><button class="btn btn-ghost btn-sm" type="button" data-open-skills="1">${SVG.sparkle}<span>عرض وتعديل مهارات سما</span></button></div>`
        : '';

      return `
        <div class="msg-row sama">
          <div class="sama-editorial-head">
            <div class="sama-mini-avatar-wrap">
              <div class="sama-mini-avatar"><img src="assets/sama-mascot.png" alt="سما AI" /></div>
            </div>
            <div class="sama-glass-badge">
              <strong>سما AI</strong>
              <span>·</span>
              <span>${escapeHtml(m.modelUsed || 'المحرك المدمج')}</span>
              ${m.time ? `<span>· ${m.time}</span>` : ''}
            </div>
          </div>
          <div class="sama-editorial-body">
            <div>${formatRichText(m.text)}</div>
            ${artifactsHtml}
            ${createdSkillBtn}
            ${skillSuggestHtml}
            <div class="msg-floating-actions">
              <button class="msg-mini-btn" type="button" data-copy-msg="${mIdx}">${SVG.copy}<span>نسخ</span></button>
              <button class="msg-mini-btn" type="button" data-edit-msg="${mIdx}">${SVG.edit}<span>تعديل</span></button>
              <button class="msg-mini-btn" type="button" data-share-msg="${mIdx}">${SVG.share}<span>تصدير / مشاركة</span></button>
              <button class="msg-mini-btn" type="button" data-regen-msg="${mIdx}">${SVG.refresh}<span>إعادة توليد</span></button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-open-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [mi, ai] = btn.getAttribute('data-open-art').split(':').map(Number);
        openCanvas(chat.messages[mi].artifacts[ai]);
      });
    });

    container.querySelectorAll('[data-fs-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [mi, ai] = btn.getAttribute('data-fs-art').split(':').map(Number);
        openFullscreenPreview(chat.messages[mi].artifacts[ai]);
      });
    });

    container.querySelectorAll('[data-slide-step]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [mi, ai, delta] = btn.getAttribute('data-slide-step').split(':').map(Number);
        const art = chat.messages[mi].artifacts[ai];
        if (!art || !art.deck) return;
        const total = art.deck.slides.length;
        art.slidePreviewIdx = ((Number(art.slidePreviewIdx) || 0) + delta + total) % total;
        await persistActiveChat();
        renderChatArea();
      });
    });

    container.querySelectorAll('[data-vis-mode]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [mi, ai, mode] = btn.getAttribute('data-vis-mode').split(':');
        const art = chat.messages[Number(mi)].artifacts[Number(ai)];
        if (!art) return;
        art.visualMode = mode;
        const vis = G.generateVisualSvg(art.ctx, mode, art.colorOverride);
        art.svgMarkup = vis.svg;
        await persistActiveChat();
        renderChatArea();
      });
    });

    container.querySelectorAll('[data-game-mech]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [mi, ai, mech] = btn.getAttribute('data-game-mech').split(':');
        const art = chat.messages[Number(mi)].artifacts[Number(ai)];
        if (!art) return;
        art.gameType = mech;
        await persistActiveChat();
        renderChatArea();
      });
    });

    container.querySelectorAll('[data-export-svg]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [mi, ai] = btn.getAttribute('data-export-svg').split(':').map(Number);
        const art = chat.messages[mi].artifacts[ai];
        const ctx = art.ctx || getActiveContext();
        const svg = art.svgMarkup || G.generateVisualSvg(ctx, art.visualMode || 'infographic', art.colorOverride).svg;
        await saveOutputFile('images', `تصميم_${G.safeSlug(art.title || ctx.lesson)}.svg`, svg, 'image/svg+xml', false);
      });
    });

    container.querySelectorAll('[data-export-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [mi, ai] = btn.getAttribute('data-export-art').split(':').map(Number);
        const art = chat.messages[mi].artifacts[ai];
        quickExportArtifact(art);
      });
    });

    container.querySelectorAll('[data-accept-skill]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const msg = chat.messages[Number(btn.getAttribute('data-accept-skill'))];
        if (!msg || !msg.suggestedSkill) return;
        await addOrUpdateSkill({
          name: msg.suggestedSkill.name,
          description: msg.suggestedSkill.description,
          rules: msg.suggestedSkill.rules,
          formatExample: msg.suggestedSkill.formatExample || '',
          enabled: true,
          source: 'auto'
        });
        msg.suggestedSkill.status = 'saved';
        await persistActiveChat();
        renderChatArea();
        Native.hapticTap('MEDIUM');
        toast(`تم حفظ «${msg.suggestedSkill.name}» في مهارات سما`);
      });
    });

    container.querySelectorAll('[data-dismiss-skill]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const msg = chat.messages[Number(btn.getAttribute('data-dismiss-skill'))];
        if (!msg || !msg.suggestedSkill) return;
        msg.suggestedSkill.status = 'dismissed';
        await persistActiveChat();
        renderChatArea();
      });
    });

    container.querySelectorAll('[data-open-skills]').forEach((btn) => {
      btn.addEventListener('click', () => openSkillsManager(false));
    });

    container.querySelectorAll('[data-copy-msg]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const msg = chat.messages[Number(btn.getAttribute('data-copy-msg'))];
        if (navigator.clipboard) navigator.clipboard.writeText(msg.text).catch(() => {});
        else await Native.shareText({ title: '', text: msg.text });
        Native.hapticTap('LIGHT');
        toast('تم نسخ الرد');
      });
    });

    container.querySelectorAll('[data-edit-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = chat.messages[Number(btn.getAttribute('data-edit-msg'))];
        const art = msg && msg.artifacts && msg.artifacts[0];
        const input = $('composerInput');
        input.value = art ? `عدّل على ${artifactMeta(art.type).title}: ` : 'عدّل الرد السابق ليكون: ';
        input.focus();
        updateSendBtnState();
      });
    });

    container.querySelectorAll('[data-share-msg]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const msg = chat.messages[Number(btn.getAttribute('data-share-msg'))];
        if (msg && msg.artifacts && msg.artifacts[0]) {
          quickExportArtifact(msg.artifacts[0]);
          return;
        }
        const r = await Native.shareText({ title: `سما AI — ${chat.title}`, text: msg.text });
        toast(r.method === 'clipboard' || r.method === 'execCommand' ? 'تم نسخ النص للمشاركة' : 'تمت المشاركة');
      });
    });

    container.querySelectorAll('[data-regen-msg]').forEach((btn) => {
      btn.addEventListener('click', () => regenerateReply(Number(btn.getAttribute('data-regen-msg'))));
    });

    $('chatScroll').scrollTop = $('chatScroll').scrollHeight;
  }

  async function regenerateReply(samaMsgIdx) {
    const chat = getActiveChat();
    if (!chat || !chat.messages[samaMsgIdx]) return;
    let promptText = '';
    for (let i = samaMsgIdx - 1; i >= 0; i--) {
      if (chat.messages[i].role === 'user') { promptText = chat.messages[i].text; break; }
    }
    if (!promptText) return;
    Native.hapticTap('LIGHT');
    chat.messages.splice(samaMsgIdx, 1);
    await persistActiveChat();
    renderChatArea();
    runAssistantTurn(chat, promptText, 1);
  }

  function runAssistantTurn(chat, text, variantOffset = 0) {
    document.body.classList.add('mascot-thinking');
    const container = $('chatContainer');
    const typingEl = document.createElement('div');
    typingEl.className = 'msg-row sama';
    typingEl.id = 'samaTyping';
    typingEl.innerHTML = `
      <div class="sama-editorial-head">
        <div class="sama-mini-avatar-wrap">
          <div class="mascot-energy-ring thinking-avatar-ring" aria-hidden="true"></div>
          <div class="sama-mini-avatar"><img src="assets/sama-mascot.png" alt="سما AI" /></div>
        </div>
        <div class="sama-glass-badge">
          <strong>سما AI</strong>
          <span>·</span>
          <span class="thinking-shimmer-text" id="samaTypingLabel">سما تفكّر وتجهّز لك...</span>
        </div>
      </div>
    `;
    container.appendChild(typingEl);
    $('chatScroll').scrollTop = $('chatScroll').scrollHeight;

    setTimeout(async () => {
      try {
        // Always run offline stateful analysis so activeArtifact & self-learning skills stay synchronized!
        const offlineReply = await buildOfflineAssistantReply(text, chat, variantOffset);
        let finalText = offlineReply.text;
        let modelUsed = 'المحرك المدمج';

        if (!aiConfig.forceOffline && aiConfig.provider !== 'builtin' && !offlineReply.createdSkillId) {
          const updateTyping = (statusMsg) => {
            const lbl = $('samaTypingLabel');
            if (lbl) lbl.textContent = statusMsg;
          };
          const chatForLlm = Object.assign({}, chat, { messages: chat.messages.slice(0, -1) });

          // Multi-Provider Automatic Cascade:
          // 1) Primary selected provider (Experiential Labs 11 models w/ dual Cloudflare server keys)
          // 2) OpenRouter Cloud Fallback (encrypted OPENROUTER_API_KEY on Cloudflare server -> 6 open-source models!)
          // 3) Saved secondary browser keys (Gemini -> Groq)
          // 4) Keyless Local Ollama (on localhost / Electron desktop)
          // 5) Built-in Stateful Offline Engine
          const pKeys = aiConfig.providerKeys || {};
          const chain = [aiConfig];
          if (aiConfig.provider !== 'openrouter') {
            chain.push({
              provider: 'openrouter',
              apiKey: pKeys.openrouter || '',
              model: PROVIDER_DEFAULTS.openrouter.model,
              endpoint: PROVIDER_DEFAULTS.openrouter.endpoint,
              forceOffline: false
            });
          }
          ['gemini', 'groq'].forEach((prov) => {
            if (prov !== aiConfig.provider && pKeys[prov]) {
              chain.push({ provider: prov, apiKey: pKeys[prov], model: PROVIDER_DEFAULTS[prov].model, endpoint: PROVIDER_DEFAULTS[prov].endpoint, forceOffline: false });
            }
          });
          const isLocalEnv = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || Boolean(window.SamaElectron);
          if (isLocalEnv && aiConfig.provider !== 'ollama') {
            chain.push({ provider: 'ollama', apiKey: '', model: PROVIDER_DEFAULTS.ollama.model, endpoint: PROVIDER_DEFAULTS.ollama.endpoint, forceOffline: false });
          }

          let succeeded = false;
          for (const candidateCfg of chain) {
            if (!navigator.onLine && candidateCfg.provider !== 'ollama') continue;
            try {
              const llmRes = await callExternalLlm(text, chatForLlm, candidateCfg, updateTyping);
              if (llmRes && llmRes.text && llmRes.text.trim()) {
                modelUsed = llmRes.modelUsed || candidateCfg.model || candidateCfg.provider;
                finalText = llmRes.text.trim();
                succeeded = true;
                break;
              }
            } catch (err) {}
          }
          if (!succeeded) {
            modelUsed = 'المحرك المدمج (بديل تلقائي)';
            finalText = offlineReply.text;
          }
        }

        chat.messages.push({
          role: 'sama',
          text: finalText,
          artifacts: offlineReply.artifacts || [],
          suggestedSkill: offlineReply.suggestedSkill || null,
          createdSkillId: offlineReply.createdSkillId || null,
          modelUsed,
          time: new Date().toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' })
        });

        await persistActiveChat();
        conversations = await DB.listChats();
      } finally {
        document.body.classList.remove('mascot-thinking');
        renderSidebarChats();
        renderChatArea();
      }
    }, 300);
  }

  function updateSendBtnState() {
    const input = $('composerInput');
    const hasVal = input.value.trim().length > 0;
    $('sendBtn').classList.toggle('ready', hasVal);
    input.style.overflowY = input.scrollHeight > 112 ? 'auto' : 'hidden';
  }

  async function sendMessage(rawText) {
    const text = (rawText != null ? rawText : $('composerInput').value).trim();
    if (!text) return;
    Native.hapticTap('LIGHT');

    const sendBtn = $('sendBtn');
    if (sendBtn) {
      sendBtn.classList.remove('launching');
      void sendBtn.offsetWidth;
      sendBtn.classList.add('launching');
      setTimeout(() => sendBtn.classList.remove('launching'), 360);
    }

    $('composerInput').value = '';
    $('composerInput').style.height = 'auto';
    updateSendBtnState();

    const chat = getActiveChat();
    const nowTime = new Date().toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' });
    if (!chat.messages.length) {
      chat.title = text.slice(0, 42) + (text.length > 42 ? '...' : '');
    }
    chat.messages.push({ role: 'user', text, time: nowTime });
    await persistActiveChat();
    renderSidebarChats();
    renderChatArea();

    runAssistantTurn(chat, text, 0);
  }

  // ==================== EXPORT & CANVAS PREVIEW (USES LIVE EDITED ARTIFACT!) ====================
  async function quickExportArtifact(art) {
    const ctx = art.ctx || getActiveContext();
    const slug = G.safeSlug(art.title || ctx.lesson);
    if (art.type === 'lesson-planner') {
      const spec = artifactToDocxSpec(art);
      await saveOutputFile('lessons', `خطة_${slug}.docx`, XML.buildDocxBytes(spec), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', true);
    } else if (art.type === 'animated-pptx') {
      const deck = art.deck || G.generateSlideDeck(ctx);
      await saveOutputFile('presentations', `عرض_${slug}.pptx`, XML.buildPptxBytes(deck), 'application/vnd.openxmlformats-officedocument.presentationml.presentation', true);
    } else if (art.type === 'interactive-activities') {
      const html = G.generateStandaloneGameHtml(ctx, art.gameType || 'wheel', art.colorOverride);
      await saveOutputFile('activities', `لعبة_${slug}.html`, html, 'text/html', false);
    } else if (art.type === 'educational-visuals') {
      const svg = art.svgMarkup || G.generateVisualSvg(ctx, art.visualMode || 'infographic', art.colorOverride).svg;
      try {
        const pngBytes = await G.svgToPngBytes(svg, 1920, 1080);
        await saveOutputFile('images', `إنفوجرافيك_${slug}.png`, pngBytes, 'image/png', true);
      } catch (e) {
        await saveOutputFile('images', `إنفوجرافيك_${slug}.svg`, svg, 'image/svg+xml', false);
      }
    } else if (art.type === 'voice-and-songs') {
      const res = G.generateAudioScripts(ctx, art.audioMode || 'voiceover');
      await saveOutputFile('audio', `صوت_${slug}.md`, `# ${ctx.lesson}\n\n${res.directed}\n\n---\n\n${res.clean}`, 'text/markdown', false);
    } else if (art.type === 'video-montage') {
      openCanvas(art);
      toast('اضغط تسجيل وتصدير داخل نافذة المعاينة لتنزيل الفيديو.');
    } else if (art.type === 'assessment-and-curriculum') {
      const spec = artifactToDocxSpec(art);
      await saveOutputFile('assessments', `اختبار_${slug}.docx`, XML.buildDocxBytes(spec), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', true);
    }
  }

  // ==================== FULLSCREEN STUDIO PREVIEW MODAL ====================
  function openFullscreenPreview(art) {
    const modal = $('fullscreenPreviewModal');
    const titleEl = $('fsPreviewTitle');
    const actsEl = $('fsPreviewActions');
    const bodyEl = $('fsPreviewBody');
    const ctx = art.ctx || getActiveContext();
    const pal = G.getSubjectPalette(ctx.subject, art.colorOverride);

    modal.classList.add('open');
    Native.hapticTap('LIGHT');

    if (art.type === 'animated-pptx') {
      const deck = art.deck || G.generateSlideDeck(ctx, art.colorOverride);
      let sIdx = Number(art.slidePreviewIdx) || 0;
      titleEl.textContent = `العرض التقديمي — ${art.title || ctx.lesson}`;
      actsEl.innerHTML = `<button class="btn btn-primary btn-sm" id="fsDlPptx" type="button">${SVG.download}<span>تنزيل PPTX</span></button>`;
      $('fsDlPptx').onclick = () => quickExportArtifact(art);

      const renderFsSlide = () => {
        const s = deck.slides[sIdx];
        bodyEl.innerHTML = `
          <div class="fs-slide-frame">${G.renderSlideHtml(s, sIdx, deck.slides.length, deck.palette)}</div>
          <div style="display:flex;align-items:center;gap:14px;">
            <button class="btn btn-ghost" id="fsSlidePrev" type="button">الشريحة السابقة</button>
            <span dir="ltr" style="font-weight:700;color:#F8FAFC;">${sIdx + 1} / ${deck.slides.length} · ${escapeHtml(s.layoutLabel || '')}</span>
            <button class="btn btn-primary" id="fsSlideNext" type="button">الشريحة التالية</button>
          </div>
        `;
        $('fsSlidePrev').onclick = () => { sIdx = (sIdx - 1 + deck.slides.length) % deck.slides.length; renderFsSlide(); };
        $('fsSlideNext').onclick = () => { sIdx = (sIdx + 1) % deck.slides.length; renderFsSlide(); };
      };
      renderFsSlide();
    } else if (art.type === 'interactive-activities') {
      titleEl.textContent = `لعبة تفاعلية — ${art.title || ctx.lesson}`;
      actsEl.innerHTML = `<button class="btn btn-primary btn-sm" id="fsDlGame" type="button">${SVG.download}<span>تنزيل HTML5</span></button>`;
      $('fsDlGame').onclick = () => quickExportArtifact(art);
      const html = G.generateStandaloneGameHtml(ctx, art.gameType || 'wheel', art.colorOverride);
      bodyEl.innerHTML = `<iframe class="fs-game-iframe" id="fsGameFrame" title="لعبة تفاعلية"></iframe>`;
      $('fsGameFrame').srcdoc = html;
    } else if (art.type === 'educational-visuals') {
      const mode = art.visualMode || 'infographic';
      const vis = G.generateVisualSvg(ctx, mode, art.colorOverride);
      titleEl.textContent = `${mode === 'concept-map' ? 'خريطة المفاهيم' : 'الإنفوجرافيك'} — ${art.title || ctx.lesson}`;
      actsEl.innerHTML = `
        <button class="btn btn-primary btn-sm" id="fsDlPng" type="button">${SVG.download}<span>PNG</span></button>
        <button class="btn btn-ghost btn-sm" id="fsDlSvg" type="button">${SVG.download}<span>SVG</span></button>
        <button class="btn btn-ghost btn-sm" onclick="window.print()" type="button">${SVG.printer}<span>PDF</span></button>
      `;
      $('fsDlPng').onclick = () => quickExportArtifact(art);
      $('fsDlSvg').onclick = () => saveOutputFile('images', `تصميم_${G.safeSlug(art.title || ctx.lesson)}.svg`, vis.svg, 'image/svg+xml', false);
      bodyEl.innerHTML = `<div class="fs-svg-frame">${vis.svg}</div>`;
    } else if (art.type === 'lesson-planner' || art.type === 'assessment-and-curriculum') {
      const isQuiz = art.type === 'assessment-and-curriculum';
      titleEl.textContent = `${isQuiz ? 'الاختبار التقويمي' : 'خطة تحضير الدرس'} — ${art.title || ctx.lesson}`;
      actsEl.innerHTML = `
        <button class="btn btn-primary btn-sm" id="fsDlDocx" type="button">${SVG.download}<span>Word (.docx)</span></button>
        <button class="btn btn-ghost btn-sm" onclick="window.print()" type="button">${SVG.printer}<span>طباعة / PDF</span></button>
      `;
      $('fsDlDocx').onclick = () => quickExportArtifact(art);

      if (isQuiz) {
        const qs = art.questions || G.generateAssessment(ctx).allQs;
        const totalPts = qs.reduce((s, q) => s + (Number(q.pts) || 2), 0);
        bodyEl.innerHTML = `
          <div class="fs-doc-wrap doc-paper">
            <div class="doc-banner" style="background:${pal.primary};border-bottom:4px solid ${pal.accent};">
              <div style="font-size:0.78rem;color:#F5D07E;font-weight:700;">مدارس سماء عدن الأهلية النموذجية · المنهج اليمني (عدن)</div>
              <h3 style="margin:4px 0;">ورقة عمل واختبار: ${escapeHtml(art.title || ctx.lesson)}</h3>
              <small>${escapeHtml(ctx.subject)} · ${escapeHtml(ctx.grade)} · الدرجة الكلية: ${totalPts} درجات (الإصدار ${art.version || 1})</small>
            </div>
            <table class="styled-table">
              <thead><tr><th>#</th><th>السؤال والخيارات</th><th>المستوى</th><th>الدرجة</th></tr></thead>
              <tbody>${qs.map((q, i) => `<tr><td><strong>${i + 1}</strong></td><td><strong>${escapeHtml(q.q)}</strong><br>${q.options.map((o, oi) => `◯ (${['أ', 'ب', 'ج', 'د'][oi] || oi + 1}) ${escapeHtml(o)}`).join(' &nbsp;|&nbsp; ')}</td><td>${escapeHtml(q.bloom)}</td><td>${q.pts}</td></tr>`).join('')}</tbody>
            </table>
            <div style="background:#F0FDF4;border-right:4px solid #15803D;padding:12px 14px;border-radius:10px;margin-top:14px;">
              <h4 style="color:#15803D;margin:0 0 6px;">نموذج الإجابة المعتمد للمعلم (صفحة مستقلة عند التصدير)</h4>
              <ul style="margin:0;padding-right:18px;">${qs.map((q, i) => `<li><strong>س${i + 1}:</strong> ${escapeHtml(q.options[q.correct])} (${q.pts} درجات)</li>`).join('')}</ul>
            </div>
          </div>
        `;
      } else {
        const objectives = art.objectives || G.generateLessonPlan(ctx).objectives;
        const timeline = art.timeline || G.generateLessonPlan(ctx).timeline;
        const diff = art.diff || G.generateLessonPlan(ctx).diff;
        bodyEl.innerHTML = `
          <div class="fs-doc-wrap doc-paper">
            <div class="doc-banner" style="background:${pal.primary};border-bottom:4px solid ${pal.accent};">
              <div style="font-size:0.78rem;color:#F5D07E;font-weight:700;">مدارس سماء عدن الأهلية النموذجية · المنهج اليمني (عدن)</div>
              <h3 style="margin:4px 0;">خطة تحضير درس: ${escapeHtml(art.title || ctx.lesson)}</h3>
              <small>${escapeHtml(ctx.subject)} · ${escapeHtml(ctx.grade)} · ${ctx.duration} دقيقة (الإصدار ${art.version || 1})</small>
            </div>
            <div style="background:#FDF8EE;border-right:4px solid ${pal.accent};padding:10px 14px;border-radius:10px;margin-bottom:12px;">
              <strong style="color:${pal.accent};">التمهيد التشويقي:</strong>
              <p style="margin:4px 0 0;">${escapeHtml(art.intro || timeline[0][3])}</p>
            </div>
            <h4 style="color:${pal.primary};margin:0 0 6px;">الأهداف السلوكية القابلة للقياس</h4>
            <ul style="margin-top:0;">${objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>
            <h4 style="color:${pal.primary};margin:12px 0 6px;">سير الدرس بالدقائق</h4>
            <table class="styled-table">
              <thead><tr><th>المرحلة</th><th>دور المعلم</th><th>دور الطالب</th><th>المحتوى</th></tr></thead>
              <tbody>${timeline.map((r) => `<tr><td><strong>${escapeHtml(r[0])}</strong></td><td>${escapeHtml(r[1])}</td><td>${escapeHtml(r[2])}</td><td style="white-space:pre-line;">${escapeHtml(r[3])}</td></tr>`).join('')}</tbody>
            </table>
            <div style="background:#F0F9FF;border-right:4px solid ${pal.secondary};padding:10px 14px;border-radius:10px;margin-top:12px;">
              <strong style="color:${pal.primary};">مسارات الفروق الفردية:</strong>
              <p style="margin:4px 0;"><strong>البداية:</strong> ${escapeHtml(diff.support)}</p>
              <p style="margin:4px 0;"><strong>الإتقان:</strong> ${escapeHtml(diff.core)}</p>
              <p style="margin:4px 0;"><strong>التحدي:</strong> ${escapeHtml(diff.challenge)}</p>
            </div>
          </div>
        `;
      }
    }
  }

  function openCanvas(art) {
    closeMobileSidebarIfNeeded();
    $('samaShell').classList.add('canvas-open');
    const ctx = art.ctx || getActiveContext();
    const body = $('canvasBody');
    const titleEl = $('canvasTitle');
    if (videoAnimHandle) { cancelAnimationFrame(videoAnimHandle); videoAnimHandle = null; }

    if (art.type === 'lesson-planner') {
      const objectives = art.objectives || G.generateLessonPlan(ctx).objectives;
      const timeline = art.timeline || G.generateLessonPlan(ctx).timeline;
      const diff = art.diff || G.generateLessonPlan(ctx).diff;
      titleEl.innerHTML = `${SVG.fileText}<span>خطة الدرس — ${escapeHtml(art.title || ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="cvExportDocx">${SVG.download}<span>تصدير Word (.docx)</span></button>
          <button class="btn btn-ghost btn-sm" onclick="window.print()">${SVG.printer}<span>طباعة / PDF</span></button>
        </div>
        <div class="doc-paper">
          <div class="doc-banner">
            <h3 style="margin:0 0 4px;font-size:1.05rem;">خطة تحضير درس: ${escapeHtml(art.title || ctx.lesson)}</h3>
            <small>${escapeHtml(ctx.school)} · ${escapeHtml(ctx.subject)} · ${escapeHtml(ctx.grade)} · ${ctx.duration} دقيقة (الإصدار ${art.version || 1})</small>
          </div>
          <h4 style="color:#163A5F;margin:0 0 6px;">الأهداف السلوكية القابلة للقياس</h4>
          <ul style="margin-top:0;">${objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>
          <h4 style="color:#163A5F;margin:10px 0 6px;">سير الدرس بالدقائق</h4>
          <table class="styled-table">
            <thead><tr><th>المرحلة</th><th>دور المعلم</th><th>دور الطالب</th><th>المحتوى</th></tr></thead>
            <tbody>${timeline.map((r) => `<tr><td><strong>${escapeHtml(r[0])}</strong></td><td>${escapeHtml(r[1])}</td><td>${escapeHtml(r[2])}</td><td style="white-space:pre-line;">${escapeHtml(r[3])}</td></tr>`).join('')}</tbody>
          </table>
          <h4 style="color:#163A5F;margin:10px 0 6px;">الفروق الفردية</h4>
          <p style="margin:4px 0;"><strong>مسار البداية:</strong> ${escapeHtml(diff.support)}</p>
          <p style="margin:4px 0;"><strong>مسار الإتقان:</strong> ${escapeHtml(diff.core)}</p>
          <p style="margin:4px 0;"><strong>مسار التحدي:</strong> ${escapeHtml(diff.challenge)}</p>
        </div>
      `;
      $('cvExportDocx').onclick = () => quickExportArtifact(art);
    } else if (art.type === 'assessment-and-curriculum') {
      const qs = art.questions || G.generateAssessment(ctx).allQs;
      const totalPts = qs.reduce((s, q) => s + (Number(q.pts) || 2), 0);
      titleEl.innerHTML = `${SVG.checkSquare}<span>الاختبار — ${escapeHtml(art.title || ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="cvAssDocx">${SVG.download}<span>تصدير Word (.docx)</span></button>
          <button class="btn btn-ghost btn-sm" onclick="window.print()">${SVG.printer}<span>طباعة</span></button>
        </div>
        <div class="doc-paper">
          <div class="doc-banner">
            <h3 style="margin:0;">الاختبار التقويمي: ${escapeHtml(art.title || ctx.lesson)}</h3>
            <small>${escapeHtml(ctx.subject)} · ${escapeHtml(ctx.grade)} · ${qs.length} أسئلة (${totalPts} درجات · الإصدار ${art.version || 1})</small>
          </div>
          <table class="styled-table">
            <thead><tr><th>#</th><th>السؤال</th><th>المستوى</th><th>الدرجة</th></tr></thead>
            <tbody>${qs.map((q, i) => `<tr><td>${i + 1}</td><td><strong>${escapeHtml(q.q)}</strong><br>${q.options.map((o, oi) => `(${['أ', 'ب', 'ج'][oi] || oi + 1}) ${escapeHtml(o)}`).join(' | ')}</td><td>${escapeHtml(q.bloom)}</td><td>${q.pts}</td></tr>`).join('')}</tbody>
          </table>
          <h4 style="color:#15803D;margin-bottom:4px;">نموذج الإجابة</h4>
          <ul style="margin-top:0;">${qs.map((q, i) => `<li><strong>س${i + 1}:</strong> ${escapeHtml(q.options[q.correct])} (${q.pts} درجات)</li>`).join('')}</ul>
        </div>
      `;
      $('cvAssDocx').onclick = () => quickExportArtifact(art);
    } else if (art.type === 'animated-pptx') {
      currentDeck = art.deck || G.generateSlideDeck(ctx);
      currentSlideIdx = 0;
      revealedCount = 1;
      titleEl.innerHTML = `${SVG.presentation}<span>العرض المتحرك — ${escapeHtml(art.title || ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="cvExportPptx">${SVG.download}<span>تصدير PowerPoint (.pptx)</span></button>
          <button class="btn btn-ghost btn-sm" id="cvNextClick"><span>النقرة التالية</span></button>
          <button class="btn btn-ghost btn-sm" id="cvRevealAll"><span>إظهار الكل</span></button>
        </div>
        <div class="slide-stage" id="cvSlideStage"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <button class="btn btn-ghost btn-sm" id="cvSlidePrev">السابقة</button>
          <span id="cvSlideCounter" dir="ltr" style="font-weight:700;color:var(--accent-sky);">1 / ${currentDeck.slides.length}</span>
          <button class="btn btn-ghost btn-sm" id="cvSlideNext">التالية</button>
        </div>
      `;
      const drawSlide = () => {
        const s = currentDeck.slides[currentSlideIdx];
        const pal = currentDeck.palette;
        const st = $('cvSlideStage');
        const isCover = s.layout === 'cover';
        st.style.background = isCover ? `linear-gradient(135deg,${pal.primary},${pal.primaryLight})` : pal.bg;
        st.style.color = isCover ? '#fff' : '#0F172A';
        if (isCover) {
          st.innerHTML = `
            <div style="text-align:center;margin:auto 0;">
              <span style="display:inline-block;background:${pal.accent};color:#fff;padding:4px 12px;border-radius:999px;font-weight:600;font-size:0.78rem;margin-bottom:10px;">${escapeHtml(s.tag)}</span>
              <h3 style="margin:0 0 8px;font-size:1.35rem;color:#fff;">${escapeHtml(s.title)}</h3>
              <p class="slide-reveal-item ${revealedCount >= 1 ? 'shown' : ''}" style="font-size:0.88rem;white-space:pre-line;color:#E2E8F0;margin:0;">${escapeHtml(s.subtitle)}</p>
            </div>
            <div style="text-align:center;color:#F8FAFC;font-size:0.75rem;opacity:0.85;">${escapeHtml(s.footer)}</div>
          `;
        } else {
          const itemsHtml = s.items.map((it, i) => `
            <div class="slide-reveal-item ${i < revealedCount ? 'shown' : ''}" style="background:${i === 2 && s.layout === 'qa' ? '#15803D' : '#fff'};color:${i === 2 && s.layout === 'qa' ? '#fff' : '#0F172A'};border-right:3px solid ${pal.accent};padding:7px 11px;border-radius:8px;font-size:0.82rem;font-weight:600;white-space:pre-line;">
              ${escapeHtml(it)}
            </div>
          `).join('');
          st.innerHTML = `
            <div style="background:${pal.primary};color:#fff;margin:-16px -20px 10px;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:0.9rem;">${escapeHtml(s.title)}</strong>
              <span dir="ltr" style="background:rgba(255,255,255,0.18);color:#fff;padding:2px 9px;border-radius:999px;font-size:0.72rem;font-weight:700;">${currentSlideIdx + 1} / ${currentDeck.slides.length}</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">${itemsHtml}</div>
            <div style="font-size:0.72rem;color:#475569;display:flex;justify-content:space-between;margin-top:6px;">
              <span>${escapeHtml(s.footer)}</span>
              <span dir="ltr">${Math.min(revealedCount, s.items.length)} / ${s.items.length}</span>
            </div>
          `;
        }
        $('cvSlideCounter').textContent = `${currentSlideIdx + 1} / ${currentDeck.slides.length}`;
      };
      drawSlide();
      $('cvNextClick').onclick = () => {
        const max = currentDeck.slides[currentSlideIdx].items.length;
        if (revealedCount < max) { revealedCount++; drawSlide(); }
        else if (currentSlideIdx < currentDeck.slides.length - 1) { currentSlideIdx++; revealedCount = 1; drawSlide(); }
      };
      $('cvRevealAll').onclick = () => { revealedCount = currentDeck.slides[currentSlideIdx].items.length; drawSlide(); };
      $('cvSlidePrev').onclick = () => { if (currentSlideIdx > 0) { currentSlideIdx--; revealedCount = 1; drawSlide(); } };
      $('cvSlideNext').onclick = () => { if (currentSlideIdx < currentDeck.slides.length - 1) { currentSlideIdx++; revealedCount = 1; drawSlide(); } };
      $('cvExportPptx').onclick = () => quickExportArtifact(art);
    } else if (art.type === 'interactive-activities') {
      const gType = art.gameType || 'wheel';
      titleEl.innerHTML = `${SVG.gamepad}<span>اللعبة الصفية — ${escapeHtml(art.title || ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="cvGameType" class="icon-btn">
            <option value="wheel" ${gType === 'wheel' ? 'selected' : ''}>عجلة الحظ</option>
            <option value="boxes" ${gType === 'boxes' ? 'selected' : ''}>صناديق المفاجآت</option>
            <option value="race" ${gType === 'race' ? 'selected' : ''}>سباق الفرق</option>
            <option value="match" ${gType === 'match' ? 'selected' : ''}>المطابقة والتصنيف</option>
          </select>
          <button class="btn btn-primary btn-sm" id="cvExportGame">${SVG.download}<span>تصدير HTML5</span></button>
        </div>
        <iframe class="canvas-preview-frame" id="cvGameFrame" title="معاينة اللعبة"></iframe>
      `;
      const loadG = () => {
        const html = G.generateStandaloneGameHtml(ctx, $('cvGameType').value);
        $('cvGameFrame').srcdoc = html;
        return html;
      };
      loadG();
      $('cvGameType').onchange = loadG;
      $('cvExportGame').onclick = () => saveOutputFile('activities', `لعبة_${$('cvGameType').value}_${G.safeSlug(ctx.lesson)}.html`, loadG(), 'text/html', false);
    } else if (art.type === 'educational-visuals') {
      titleEl.innerHTML = `${SVG.image}<span>الإنفوجرافيك — ${escapeHtml(art.title || ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="cvVisType" class="icon-btn">
            <option value="infographic">إنفوجرافيك الدرس</option>
            <option value="concept-map">خريطة مفاهيم</option>
            <option value="poster">ملصق صفي</option>
            <option value="flashcard">بطاقة بصرية</option>
          </select>
          <button class="btn btn-primary btn-sm" id="cvExportPng">${SVG.download}<span>تحميل PNG</span></button>
        </div>
        <div class="canvas-media-box"><canvas id="cvVisCanvas" width="1280" height="720"></canvas></div>
      `;
      const drawV = () => G.renderVisualToCanvas($('cvVisCanvas'), ctx, $('cvVisType').value);
      drawV();
      $('cvVisType').onchange = drawV;
      $('cvExportPng').onclick = () => {
        const bin = atob($('cvVisCanvas').toDataURL('image/png').split(',')[1]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        saveOutputFile('images', `إنفوجرافيك_${G.safeSlug(ctx.lesson)}.png`, bytes, 'image/png', true);
      };
    } else if (art.type === 'voice-and-songs') {
      const aMode = art.audioMode || 'voiceover';
      titleEl.innerHTML = `${SVG.music}<span>الصوتيات والأناشيد — ${escapeHtml(art.title || ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="cvAudioMode" class="icon-btn">
            <option value="voiceover" ${aMode === 'voiceover' ? 'selected' : ''}>تعليق صوتي مشكّل</option>
            <option value="song" ${aMode === 'song' ? 'selected' : ''}>نشيد تعليمي موزون</option>
            <option value="story" ${aMode === 'story' ? 'selected' : ''}>قصة من بيئة عدن</option>
          </select>
          <button class="btn btn-primary btn-sm" id="cvSpeakBtn">${SVG.play}<span>استماع</span></button>
          <button class="btn btn-ghost btn-sm" id="cvStopSpeakBtn">${SVG.stop}<span>إيقاف</span></button>
        </div>
        <div class="prompt-code" id="cvAudioDirected"></div>
      `;
      const drawA = () => {
        const res = G.generateAudioScripts(ctx, $('cvAudioMode').value);
        $('cvAudioDirected').textContent = res.directed;
        return res;
      };
      drawA();
      $('cvAudioMode').onchange = drawA;
      $('cvSpeakBtn').onclick = () => {
        if (!('speechSynthesis' in window)) return toast('المتصفح لا يدعم النطق الصوتي');
        window.speechSynthesis.cancel();
        const res = drawA();
        const u = new SpeechSynthesisUtterance(res.clean);
        u.lang = 'ar-SA'; u.rate = res.rate || 1;
        window.speechSynthesis.speak(u);
      };
      $('cvStopSpeakBtn').onclick = () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };
    } else if (art.type === 'video-montage') {
      titleEl.innerHTML = `${SVG.film}<span>فيديو الدرس — ${escapeHtml(art.title || ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="cvPlayVid">${SVG.play}<span>معاينة</span></button>
          <button class="btn btn-ghost btn-sm" id="cvRecVid">${SVG.download}<span>تسجيل WebM</span></button>
        </div>
        <div class="canvas-media-box"><canvas id="cvVidCanvas" width="960" height="540"></canvas></div>
        <div class="styles-mini-grid" id="cvVidStyles"></div>
      `;
      const renderGrid = () => {
        $('cvVidStyles').innerHTML = G.VIDEO_STYLES.map((st) => `
          <div class="style-chip ${selectedVideoStyle.id === st.id ? 'active' : ''}" data-vs="${st.id}">
            <strong>${st.name}</strong>
          </div>
        `).join('');
        document.querySelectorAll('.style-chip[data-vs]').forEach((el) => {
          el.onclick = () => {
            selectedVideoStyle = G.VIDEO_STYLES.find((s) => s.id === el.getAttribute('data-vs')) || G.VIDEO_STYLES[0];
            renderGrid();
            G.renderVideoFrame($('cvVidCanvas'), ctx, selectedVideoStyle, 0.25);
          };
        });
      };
      renderGrid();
      G.renderVideoFrame($('cvVidCanvas'), ctx, selectedVideoStyle, 0.25);
      const animateVid = (ms = 7500, done = null) => {
        if (videoAnimHandle) cancelAnimationFrame(videoAnimHandle);
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / ms);
          G.renderVideoFrame($('cvVidCanvas'), ctx, selectedVideoStyle, p);
          if (p < 1) videoAnimHandle = requestAnimationFrame(tick);
          else { videoAnimHandle = null; if (done) done(); }
        };
        videoAnimHandle = requestAnimationFrame(tick);
      };
      $('cvPlayVid').onclick = () => animateVid(7500);
      $('cvRecVid').onclick = () => {
        const c = $('cvVidCanvas');
        if (!c.captureStream || typeof MediaRecorder === 'undefined') return toast('المتصفح لا يدعم تسجيل WebM');
        const rec = new MediaRecorder(c.captureStream(30), { mimeType: 'video/webm' });
        const chunks = [];
        rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = async () => {
          const buf = new Uint8Array(await new Blob(chunks, { type: 'video/webm' }).arrayBuffer());
          await saveOutputFile('videos', `${G.safeSlug(ctx.lesson)}.webm`, buf, 'video/webm', true);
        };
        rec.start();
        animateVid(7500, () => rec.stop());
      };
    }
  }

  // ==================== VOICE, FILE ATTACH, DRAG-AND-DROP ====================
  function setListeningState(active) {
    const btn = $('voiceInputBtn');
    document.body.classList.toggle('mascot-listening', active);
    if (btn) btn.classList.toggle('recording', active);
  }

  function toggleVoiceDictation() {
    if (activeRecognition) {
      try { activeRecognition.stop(); } catch (e) {}
      activeRecognition = null;
      setListeningState(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setListeningState(true);
      toast('المتصفح لا يدعم الإملاء الصوتي — يمكنك الكتابة مباشرة');
      setTimeout(() => setListeningState(false), 1800);
      return;
    }
    const rec = new SR();
    activeRecognition = rec;
    rec.lang = 'ar-SA';
    rec.onstart = () => setListeningState(true);
    rec.onresult = (e) => {
      const txt = e.results[0][0].transcript;
      $('composerInput').value = ($('composerInput').value + ' ' + txt).trim();
      updateSendBtnState();
    };
    rec.onend = () => { activeRecognition = null; setListeningState(false); };
    rec.onerror = () => { activeRecognition = null; setListeningState(false); };
    rec.start();
  }

  async function handleAttachedFile(file) {
    if (!file) return;
    const baseName = file.name.replace(/\.[^.]+$/, '');
    if (file.type && file.type.startsWith('image/')) {
      patchActiveContext({ lesson: baseName });
      sendMessage(`أرفقتُ صورة بعنوان «${baseName}»، ساعديني في شرحها وتجهيز أسئلة سريعة للطلاب`);
      return;
    }
    if (file.name.toLowerCase().endsWith('.pdf')) {
      patchActiveContext({ lesson: baseName });
      sendMessage(`أرفقتُ ملف PDF لدرس «${baseName}»، حضّري لي خطة درس مناسبة له`);
      return;
    }
    try {
      const text = await file.text();
      patchActiveContext({ lesson: baseName, content: text.trim().slice(0, 1800) });
      sendMessage(`أرفقتُ نص درس «${baseName}»، حضّري لي خطة درس مناسبة له`);
    } catch (e) {
      toast('تعذر قراءة الملف المرفق');
    }
  }

  function initDragAndDrop() {
    const overlay = $('dropOverlay');
    if (!overlay) return;
    let dragCounter = 0;
    window.addEventListener('dragenter', (e) => { e.preventDefault(); dragCounter++; overlay.classList.add('active'); });
    window.addEventListener('dragleave', (e) => { e.preventDefault(); dragCounter = Math.max(0, dragCounter - 1); if (dragCounter === 0) overlay.classList.remove('active'); });
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => {
      e.preventDefault();
      dragCounter = 0;
      overlay.classList.remove('active');
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleAttachedFile(f);
    });
  }

  // ==================== ENGINE & COMPACT SETTINGS SHEETS ====================
  function updateEngineStatusPill() {
    const summary = $('settingsEngineSummary');
    const forceToggle = $('forceOfflineToggle');
    if (forceToggle) forceToggle.checked = Boolean(aiConfig.forceOffline);
    document.querySelectorAll('.engine-quick-item').forEach((b) => b.classList.remove('active'));

    if (aiConfig.forceOffline || aiConfig.provider === 'builtin') {
      if (summary) summary.textContent = aiConfig.forceOffline ? 'الوضع الأوفلاين اليدوي (مفعّل)' : 'المحرك المدمج الدائم (أوفلاين)';
      document.querySelector('[data-quick-engine="builtin"]')?.classList.add('active');
    } else if (aiConfig.provider === 'explabs') {
      const isAuto = !aiConfig.model || aiConfig.model === 'auto-smart';
      if (summary) summary.textContent = isAuto ? 'Experiential Labs · التوجيه السحابي التلقائي (11 نموذجاً)' : `Experiential Labs · ${aiConfig.model}`;
      if (isAuto) document.querySelector('[data-quick-engine="auto-smart"]')?.classList.add('active');
    } else {
      if (summary) summary.textContent = `${aiConfig.provider} · ${aiConfig.model || ''}`;
    }
    updateLiveStatusDot();
  }

  function initEngineAndSettingsSheets() {
    loadAiConfig();
    updateEngineStatusPill();

    const aiModal = $('aiSettingsModal');
    const provSel = $('aiProviderSelect');
    const keyInput = $('aiApiKeyInput');
    const modelInput = $('aiModelInput');
    const epInput = $('aiEndpointInput');
    const helpBox = $('aiProviderHelp');
    const explabsPreset = $('explabsModelPreset');
    const testRes = $('aiTestResult');

    const syncUi = (resetDefaults = false) => {
      const p = provSel.value;
      const def = PROVIDER_DEFAULTS[p] || PROVIDER_DEFAULTS.builtin;
      const pKeys = aiConfig.providerKeys || {};
      $('aiKeyWrap').style.display = def.needsKey ? 'flex' : 'none';
      const keyLbl = $('aiKeyLabel');
      if (keyLbl) {
        keyLbl.textContent = (p === 'explabs' || p === 'openrouter')
          ? 'مفتاح مخصّص (اختياري — مفتاح السحابة مفعّل مسبقاً)'
          : 'مفتاح API (يُحفظ في جهازك فقط كبديل إضافي)';
      }
      keyInput.placeholder = (p === 'explabs' || p === 'openrouter')
        ? 'اتركه فارغاً لاستخدام المفتاح المشفّر على السحابة...'
        : 'أدخل المفتاح هنا...';
      if (resetDefaults) {
        keyInput.value = pKeys[p] || '';
      }
      const freeLink = $('getFreeKeyLink');
      if (freeLink) {
        if (def.keyUrl) {
          freeLink.href = def.keyUrl;
          freeLink.textContent = p === 'ollama' ? 'تحميل برنامج Ollama المجاني ↗' : 'احصل على مفتاح مجاني رسمي ↗';
          freeLink.style.display = 'inline';
          if (p === 'ollama') $('aiKeyWrap').style.display = 'none';
        } else {
          freeLink.style.display = 'none';
        }
      }
      $('explabsPresetWrap').style.display = p === 'explabs' ? 'flex' : 'none';
      $('aiModelWrap').style.display = (p === 'builtin' || p === 'explabs') ? 'none' : 'flex';
      $('aiEndpointWrap').style.display = p === 'ollama' ? 'flex' : 'none';
      if (resetDefaults) { modelInput.value = def.model; epInput.value = def.endpoint; }
      if (p === 'explabs' && explabsPreset) {
        explabsPreset.value = (modelInput.value === 'auto-smart' || EXPLABS_MODELS.includes(modelInput.value)) ? modelInput.value : 'auto-smart';
      }
      helpBox.textContent = def.help;
    };

    if (explabsPreset) explabsPreset.onchange = () => { modelInput.value = explabsPreset.value; };

    document.querySelectorAll('.engine-quick-item[data-quick-engine]').forEach((btn) => {
      btn.onclick = () => {
        const mode = btn.getAttribute('data-quick-engine');
        if (mode === 'builtin') { provSel.value = 'builtin'; syncUi(true); }
        else { provSel.value = 'explabs'; modelInput.value = 'auto-smart'; syncUi(false); if (explabsPreset) explabsPreset.value = 'auto-smart'; }
        document.querySelectorAll('.engine-quick-item').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      };
    });

    const openAiSheet = () => {
      provSel.value = aiConfig.provider || 'explabs';
      keyInput.value = aiConfig.apiKey || '';
      modelInput.value = aiConfig.model || (PROVIDER_DEFAULTS[provSel.value]?.model || '');
      epInput.value = aiConfig.endpoint || (PROVIDER_DEFAULTS[provSel.value]?.endpoint || '');
      testRes.style.display = 'none';
      syncUi(false);
      updateEngineStatusPill();
      openSheet('aiSettingsModal');
    };

    if ($('openAiSettingsBtn')) $('openAiSettingsBtn').onclick = openAiSheet;
    $('openEngineFromSettingsBtn').onclick = () => { closeSheet('settingsModal'); openAiSheet(); };
    provSel.onchange = () => syncUi(true);
    $('closeAiSettingsBtn').onclick = () => closeSheet('aiSettingsModal');
    aiModal.addEventListener('click', (e) => { if (e.target === aiModal) closeSheet('aiSettingsModal'); });

    $('resetAiSettingsBtn').onclick = () => {
      aiConfig = { provider: 'builtin', apiKey: '', model: '', endpoint: '', forceOffline: true };
      saveAiConfig();
      updateEngineStatusPill();
      closeSheet('aiSettingsModal');
      toast('تم التفعيل على الوضع الأوفلاين اليدوي');
    };

    const forceToggle = $('forceOfflineToggle');
    if (forceToggle) {
      forceToggle.onchange = () => {
        aiConfig.forceOffline = forceToggle.checked;
        if (!aiConfig.forceOffline && aiConfig.provider === 'builtin') {
          aiConfig.provider = 'explabs';
          aiConfig.model = 'auto-smart';
        }
        saveAiConfig();
        updateEngineStatusPill();
        toast(aiConfig.forceOffline ? 'تم تفعيل الوضع الأوفلاين اليدوي' : 'تم استئناف التوجيه السحابي التلقائي');
      };
    }

    const testAllBtn = $('testAllModelsBtn');
    if (testAllBtn) {
      testAllBtn.onclick = async () => {
        testRes.style.display = 'block';
        testRes.style.background = 'var(--bg-glass-subtle)';
        testRes.style.color = 'var(--text-primary)';
        testRes.innerHTML = 'جاري فحص جميع النماذج السحابية (11 نموذج Experiential Labs + openrouter/free)...';
        const proxyUrl = (serverOnline && window.location.hostname !== 'jalsydy214-sys.github.io') ? '/api/chat' : CLOUD_PROXY_URL;
        const targets = [
          ...EXPLABS_MODELS.map((m) => ({ provider: 'explabs', endpoint: PROVIDER_DEFAULTS.explabs.endpoint, model: m, label: m })),
          { provider: 'openrouter', endpoint: PROVIDER_DEFAULTS.openrouter.endpoint, model: 'openrouter/free', label: 'openrouter/free' }
        ];
        const results = await Promise.all(targets.map(async (item) => {
          const t0 = performance.now();
          try {
            const resp = await fetchWithTimeout(proxyUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                provider: item.provider,
                endpoint: item.endpoint,
                apiKey: provSel.value === item.provider ? keyInput.value.trim() : '',
                model: item.model,
                messages: [{ role: 'user', content: 'قل أهلاً في كلمتين فقط' }]
              })
            }, 15000);
            const ms = Math.round(performance.now() - t0);
            if (!resp.ok) return { model: item.label, ok: false, ms, snippet: `HTTP ${resp.status}` };
            const data = await resp.json();
            const txt = data?.choices?.[0]?.message?.content;
            if (txt) return { model: item.label, ok: true, ms, snippet: txt.trim().slice(0, 34) };
            return { model: item.label, ok: false, ms, snippet: data?.error || 'رد فارغ' };
          } catch (err) {
            return { model: item.label, ok: false, ms: Math.round(performance.now() - t0), snippet: String(err.message || 'خطأ').slice(0, 34) };
          }
        }));
        const okCount = results.filter((x) => x.ok).length;
        testRes.innerHTML = `<div style="font-weight:700;margin-bottom:6px;color:${okCount > 0 ? 'var(--accent-emerald)' : 'var(--accent-crimson)'};">النتيجة: ${okCount} من ${results.length} نموذج يعمل بنجاح</div>` +
          results.map((r) => `<div style="font-size:0.75rem;display:flex;justify-content:space-between;gap:8px;padding:2px 0;border-bottom:1px solid rgba(255,255,255,0.06);"><span dir="ltr">${r.ok ? '✔' : '✖'} ${r.model}</span><span style="color:${r.ok ? 'var(--accent-emerald)' : 'var(--accent-crimson)'};">${r.ok ? (r.ms + 'ms · ' + escapeHtml(r.snippet)) : escapeHtml(r.snippet)}</span></div>`).join('');
      };
    }

    $('testAiConnBtn').onclick = async () => {
      const tmpCfg = {
        provider: provSel.value,
        apiKey: keyInput.value.trim(),
        model: modelInput.value.trim() || (PROVIDER_DEFAULTS[provSel.value]?.model || ''),
        endpoint: epInput.value.trim() || (PROVIDER_DEFAULTS[provSel.value]?.endpoint || '')
      };
      testRes.style.display = 'block';
      if (tmpCfg.provider === 'builtin') {
        testRes.style.background = 'rgba(34,197,94,0.14)';
        testRes.style.color = 'var(--accent-emerald)';
        testRes.textContent = 'المحرك المدمج الدائم جاهز ويعمل أوفلاين دون مفتاح.';
        return;
      }
      testRes.style.background = 'var(--bg-glass-subtle)';
      testRes.style.color = 'var(--text-secondary)';
      testRes.textContent = 'جاري اختبار الاتصال...';
      try {
        const resObj = await callExternalLlm('قل مرحباً باختصار.', { messages: [], activeArtifact: null }, tmpCfg);
        if (resObj && resObj.text) {
          testRes.style.background = 'rgba(34,197,94,0.14)';
          testRes.style.color = 'var(--accent-emerald)';
          testRes.textContent = `تم الاتصال بنجاح عبر (${resObj.modelUsed}): ` + resObj.text.slice(0, 80);
        } else {
          testRes.style.background = 'var(--accent-gold-soft)';
          testRes.style.color = 'var(--accent-gold)';
          testRes.textContent = 'يرجى إدخال مفتاح API أولاً.';
        }
      } catch (err) {
        testRes.style.background = 'rgba(248,113,113,0.12)';
        testRes.style.color = 'var(--accent-crimson)';
        testRes.textContent = 'تعذّر الاتصال: ' + (err.message || 'تحقق من المفتاح أو الشبكة');
      }
    };

    $('saveAiSettingsBtn').onclick = () => {
      const p = provSel.value;
      const trimmedKey = keyInput.value.trim();
      const nextKeys = Object.assign({}, aiConfig.providerKeys || {});
      if (p && p !== 'builtin' && p !== 'ollama') nextKeys[p] = trimmedKey;
      aiConfig = {
        provider: p,
        apiKey: trimmedKey,
        providerKeys: nextKeys,
        model: modelInput.value.trim() || (PROVIDER_DEFAULTS[p]?.model || ''),
        endpoint: epInput.value.trim() || (PROVIDER_DEFAULTS[p]?.endpoint || ''),
        forceOffline: p === 'builtin'
      };
      saveAiConfig();
      updateEngineStatusPill();
      closeSheet('aiSettingsModal');
      toast('تم حفظ إعدادات المحرك وخزنة المفاتيح');
    };

    // Compact Settings Sheet (bottom of sidebar drawer)
    $('openSettingsSheetBtn').onclick = () => { closeMobileSidebarIfNeeded(); syncSettingsControls(); updateEngineStatusPill(); openSheet('settingsModal'); };
    $('closeSettingsModalBtn').onclick = () => closeSheet('settingsModal');
    $('settingsModal').addEventListener('click', (e) => { if (e.target === $('settingsModal')) closeSheet('settingsModal'); });

    document.querySelectorAll('#themeSegmented .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        const mode = btn.getAttribute('data-set-theme');
        if (mode === 'smartboard') {
          document.body.classList.toggle('smartboard-mode');
          syncSettingsControls();
          toast('تم تبديل وضع السبورة الذكية');
        } else {
          document.body.classList.remove('smartboard-mode');
          applyTheme(mode === 'dark');
        }
      };
    });

    document.querySelectorAll('#fontSizeSegmented .seg-btn').forEach((btn) => {
      btn.onclick = () => applyFontSize(btn.getAttribute('data-font-size'));
    });

    // Full JSON Backup & Restore (Conversations + Skills)
    $('exportBackupJsonBtn').onclick = async () => {
      const backupObj = {
        app: 'Sama AI - Sama Aden Schools',
        version: '3.0.0',
        exportedAt: new Date().toISOString(),
        conversations,
        skills
      };
      await saveOutputFile('lessons', `sama-ai-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(backupObj, null, 2), 'application/json', false);
    };

    $('importBackupJsonInput').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        if (Array.isArray(parsed.conversations) && parsed.conversations.length) {
          await DB.replaceAllChats(parsed.conversations);
          conversations = await DB.listChats();
          activeChatId = conversations[0].id;
          renderSidebarChats();
          renderChatArea();
        }
        if (Array.isArray(parsed.skills)) {
          await DB.replaceAllSkills(parsed.skills);
          skills = await DB.listSkills();
          updateSkillsBadge();
          renderSkillsList();
        }
        toast('تمت استعادة المحادثات ومهارات سما بنجاح');
      } catch (err) {
        toast('تعذّر قراءة ملف النسخة الاحتياطية');
      }
      e.target.value = '';
    };

    // PWA Install Prompt
    let deferredPrompt = null;
    const pwaBtn = $('installPwaBtn');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (pwaBtn) pwaBtn.style.display = 'inline-flex';
    });
    if (pwaBtn) {
      pwaBtn.onclick = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        pwaBtn.style.display = 'none';
      };
    }

    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      let swRefreshing = false;
      const showPwaUpdateToast = (worker) => {
        const c = $('toastContainer');
        if (!c || $('pwaUpdateToast')) return;
        const el = document.createElement('div');
        el.id = 'pwaUpdateToast';
        el.className = 'toast toast-update';
        el.innerHTML = `<span>يتوفر تحديث جديد لـ سما AI</span><button type="button" class="toast-action-btn" id="pwaReloadNowBtn">تحديث الآن</button>`;
        c.appendChild(el);
        $('pwaReloadNowBtn').onclick = () => {
          if (worker) worker.postMessage({ type: 'SKIP_WAITING' });
          setTimeout(() => window.location.reload(), 250);
        };
      };

      navigator.serviceWorker.register('./sw.js').then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) {
          showPwaUpdateToast(reg.waiting);
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              showPwaUpdateToast(nw);
            }
          });
        });
        window.addEventListener('focus', () => reg.update().catch(() => {}));
      }).catch(() => {});

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (swRefreshing) return;
        swRefreshing = true;
        window.location.reload();
      });
    }
  }

  // ==================== KEYBOARD SHORTCUTS & NATIVE HOOKS ====================
  function initShortcutsAndNativeHooks() {
    window.addEventListener('keydown', (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        createNewChat(true);
      } else if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        $('samaShell').classList.remove('sidebar-collapsed');
        if (window.innerWidth < 1024) $('sidebarBackdrop').classList.add('visible');
        $('chatSearchInput').focus();
      } else if (e.key === 'Escape') {
        closeAllOverlays();
      }
    });

    Native.initKeyboardAndViewport();
    Native.initBackButton(() => closeAllOverlays());

    if (window.SamaElectron && typeof window.SamaElectron.onMenuAction === 'function') {
      window.SamaElectron.onMenuAction((action) => {
        if (action === 'new-chat') createNewChat(true);
        if (action === 'quick-search') { $('samaShell').classList.remove('sidebar-collapsed'); $('chatSearchInput').focus(); }
        if (action === 'open-settings') openSheet('settingsModal');
        if (action === 'toggle-theme') applyTheme(document.body.classList.contains('light-theme'));
      });
    }

    window.addEventListener('online', () => {
      // Clear model cooldowns and automatically resume Online-First AI!
      Object.keys(modelCooldownUntil).forEach((k) => delete modelCooldownUntil[k]);
      checkServerHealth();
      updateLiveStatusDot();
    });
    window.addEventListener('offline', () => {
      checkServerHealth();
      updateLiveStatusDot();
    });
  }

  // ==================== INIT ====================
  async function init() {
    initThemeAndFont();
    initEngineAndSettingsSheets();
    initSkillsManagerUI();
    initDragAndDrop();
    initShortcutsAndNativeHooks();

    await loadAllData();

    if (window.innerWidth < 1024) $('samaShell').classList.add('sidebar-collapsed');

    renderSidebarChats();
    renderChatArea();

    $('chatSearchInput').addEventListener('input', (e) => {
      chatSearchQuery = e.target.value || '';
      renderSidebarChats();
    });

    $('toggleSidebarBtn').onclick = () => {
      const collapsed = $('samaShell').classList.toggle('sidebar-collapsed');
      if (window.innerWidth < 1024) $('sidebarBackdrop').classList.toggle('visible', !collapsed);
    };
    $('collapseSidebarBtn').onclick = () => {
      $('samaShell').classList.add('sidebar-collapsed');
      $('sidebarBackdrop').classList.remove('visible');
    };
    $('sidebarBackdrop').onclick = () => {
      $('samaShell').classList.add('sidebar-collapsed');
      $('sidebarBackdrop').classList.remove('visible');
    };

    $('closeCanvasBtn').onclick = () => $('samaShell').classList.remove('canvas-open');
    $('closeFsPreviewBtn').onclick = () => { $('fullscreenPreviewModal').classList.remove('open'); $('fsPreviewBody').innerHTML = ''; };
    $('newChatBtn').onclick = () => createNewChat(true);
    $('topbarNewChatBtn').onclick = () => createNewChat(true);

    const input = $('composerInput');
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(112, input.scrollHeight) + 'px';
      updateSendBtnState();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    $('sendBtn').onclick = () => sendMessage();

    $('attachLessonFile').onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) handleAttachedFile(f);
      e.target.value = '';
    };
    $('voiceInputBtn').onclick = toggleVoiceDictation;

    checkServerHealth();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
