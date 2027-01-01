/**
 * سما AI (Sama AI) — Universal Omni-Platform Controller
 * Runs seamlessly on Web/PWA, Capacitor (Android & iOS), and Electron (Windows/macOS/Linux).
 * Includes: 4-Tab Architecture, Smart 7-Model Auto-Router, Offline IndexedDB Library,
 * Studio Hub, JSON Backup/Restore, Drag & Drop, Keyboard Shortcuts, and Native Bridges.
 */
(function () {
  const G = window.TeacherGenerators;
  const XML = window.OpenXmlBuilder;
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
  const LibDB = window.SamaLibraryDB;

  const STORAGE_CHATS = 'sama_ai_conversations_v1';
  const STORAGE_CTX = 'sama_ai_ctx_v1';
  const STORAGE_AI = 'sama_ai_provider_v1';
  const STORAGE_THEME = 'sama_ai_theme_v3';
  const STORAGE_FONT = 'sama_ai_fontsize_v1';

  const EXPLABS_MODELS = [
    'gemini-4-argon',
    'gpt-6.2-sol',
    'gemini-3.8-flash',
    'gpt-6-luna',
    'claude-opus-5.5',
    'kimi-k3.1-pro',
    'minimax-m3-batch'
  ];
  const MODEL_COOLDOWN_MS = 180000;
  const modelCooldownUntil = {};

  const PROVIDER_DEFAULTS = {
    builtin: {
      model: '',
      endpoint: '',
      needsKey: false,
      help: 'يعمل المحرك المدمج محلياً ودون إنترنت أو مفتاح API ولا يتوقف أبداً — مثالي للاستخدام اليومي داخل الصف.'
    },
    explabs: {
      model: 'auto-smart',
      endpoint: 'https://api.experientiallabs.ai/v1/chat/completions',
      needsKey: true,
      help: 'الوضع الذكي التلقائي عبر Experiential Labs: تختار سما AI أفضل نموذج من بين الـ 7 نماذج حسب نوع طلبك، وتنتقل خلال ثوانٍ للنموذج التالي عند توقف أي نموذج.'
    },
    openrouter: {
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      needsKey: true,
      help: 'احصل على مفتاح مجاني من openrouter.ai/keys لتشغيل نماذج مفتوحة المصدر مثل Llama 3.3 وGemma 3 وQwen.'
    },
    gemini: {
      model: 'gemini-2.5-flash',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/',
      needsKey: true,
      help: 'احصل على مفتاح Google Gemini المجاني من aistudio.google.com/apikey — يعمل مباشرة من متصفحك.'
    },
    groq: {
      model: 'llama-3.3-70b-versatile',
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      needsKey: true,
      help: 'احصل على مفتاح Groq المجاني من console.groq.com/keys لتشغيل نماذج Llama بسرعة فائقة.'
    },
    ollama: {
      model: 'qwen2.5:7b',
      endpoint: 'http://localhost:11434/v1/chat/completions',
      needsKey: false,
      help: 'اتصل بخادم Ollama أو LM Studio المحلي على جهاز المدرسة — مفتوح المصدر ومجاني دون مفتاح.'
    }
  };

  // Unified Lucide-style 1.5px Stroke SVG Icons
  const SVG_ICONS = {
    layers: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>',
    fileText: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h8"/><path d="M8 17h6"/></svg>',
    presentation: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/></svg>',
    gamepad: '<svg class="icon-svg sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4V8Z"/></svg>',
    image: '<svg class="icon-svg sm" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    music: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    film: '<svg class="icon-svg sm" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M17 3v18"/><path d="M3 12h18"/></svg>',
    checkSquare: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    sliders: '<svg class="icon-svg sm" viewBox="0 0 24 24"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/></svg>',
    folder: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>',
    chat: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    trash: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    eye: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>',
    download: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    share: '<svg class="icon-svg sm" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>',
    bookmark: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>',
    edit: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/></svg>',
    arrowUpLeft: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M17 17 7 7"/><path d="M7 17V7h10"/></svg>',
    play: '<svg class="icon-svg sm" viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    stop: '<svg class="icon-svg sm" viewBox="0 0 24 24"><rect width="14" height="14" x="5" y="5" rx="2"/></svg>',
    refresh: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    printer: '<svg class="icon-svg sm" viewBox="0 0 24 24"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>',
    copy: '<svg class="icon-svg sm" viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'
  };

  let aiConfig = { provider: 'builtin', apiKey: '', model: '', endpoint: '' };
  let serverOnline = false;
  let conversations = [];
  let activeChatId = null;
  let activeMode = 'auto';
  let activeTab = 'chat';
  let chatSearchQuery = '';
  let activeRecognition = null;
  let activeStudioTemplate = 'lesson-planner';
  let editingLibItem = null;

  // Canvas state
  let currentDeck = null;
  let currentSlideIdx = 0;
  let revealedCount = 1;
  let selectedVideoStyle = G.VIDEO_STYLES[0];
  let videoAnimHandle = null;
  let lastCustomStyleReport = null;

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

  // ==================== THEME & FONT SIZE ====================
  function applyTheme(isDark) {
    document.body.classList.toggle('light-theme', !isDark);
    Native.setStatusBarTheme(isDark);
    const metaTheme = $('metaThemeColor');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#060913' : '#F8F7F3');
    const svg = $('themeIconSvg');
    if (svg) svg.innerHTML = isDark ? SVG_ICONS.sun : SVG_ICONS.moon;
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

  // ==================== 4-TAB NAVIGATION ====================
  function switchAppTab(tabName) {
    activeTab = tabName;
    Native.hapticTap('LIGHT');
    document.querySelectorAll('.app-tab-view').forEach((v) => v.classList.remove('active'));
    const target = $('tab-' + tabName);
    if (target) target.classList.add('active');

    document.querySelectorAll('[data-app-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-app-tab') === tabName);
    });

    if (tabName === 'chat') requestAnimationFrame(updateSlidingIndicator);
    if (tabName === 'library') renderOfflineLibrary();
    if (tabName === 'settings') {
      updateEngineStatusPill();
      syncSettingsControls();
    }
    closeMobileSidebarIfNeeded();
  }

  // ==================== BOTTOM SHEET HELPERS ====================
  function openSheet(sheetId) {
    Native.hapticTap('LIGHT');
    const el = $(sheetId);
    if (el) el.classList.add('open');
  }
  function closeSheet(sheetId) {
    const el = $(sheetId);
    if (el) el.classList.remove('open');
  }
  function closeAllOverlays() {
    let closed = false;
    document.querySelectorAll('.sheet-backdrop.open').forEach((s) => { s.classList.remove('open'); closed = true; });
    if ($('samaShell').classList.contains('canvas-open')) {
      $('samaShell').classList.remove('canvas-open');
      closed = true;
    }
    if ($('contextDrawer').classList.contains('open')) {
      $('contextDrawer').classList.remove('open');
      closed = true;
    }
    if (window.innerWidth < 1024 && !$('samaShell').classList.contains('sidebar-collapsed')) {
      $('samaShell').classList.add('sidebar-collapsed');
      $('sidebarBackdrop').classList.remove('visible');
      closed = true;
    }
    return closed;
  }

  // ==================== AI CONFIG & SMART 7-MODEL ROUTER ====================
  function loadAiConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_AI);
      if (raw) aiConfig = Object.assign({ provider: 'builtin', apiKey: '', model: '', endpoint: '' }, JSON.parse(raw));
    } catch (e) {}
  }

  function saveAiConfig() {
    try { localStorage.setItem(STORAGE_AI, JSON.stringify(aiConfig)); } catch (e) {}
  }

  function getSmartModelOrder(promptText, parsed, preferredModel) {
    const t = String(promptText || '');
    const tools = parsed?.tools || [];
    let ranked;

    if (preferredModel && preferredModel !== 'auto-smart' && EXPLABS_MODELS.includes(preferredModel)) {
      ranked = [preferredModel, ...EXPLABS_MODELS.filter((m) => m !== preferredModel)];
    } else if (tools.length >= 3 || t.length > 260 || /حزمة|متكامل|شامل|حلل|لخص|كتاب|وحدة/.test(t)) {
      ranked = ['gemini-4-argon', 'kimi-k3.1-pro', 'minimax-m3-batch', 'claude-opus-5.5', 'gpt-6.2-sol', 'gpt-6-luna', 'gemini-3.8-flash'];
    } else if (tools.includes('assessment-and-curriculum') || /رياضيات|فيزياء|كيمياء|معادلة|قانون|مسألة|نسبة|كسور|اختبار|امتحان|أسئلة|حساب/.test(t)) {
      ranked = ['gpt-6.2-sol', 'gemini-4-argon', 'kimi-k3.1-pro', 'claude-opus-5.5', 'gpt-6-luna', 'gemini-3.8-flash', 'minimax-m3-batch'];
    } else if (tools.includes('lesson-planner') || tools.includes('voice-and-songs') || /خطة|تحضير|نشيد|أنشودة|قصة|عربي|نحو|إملاء|بلاغة|إسلامية|تعبير/.test(t)) {
      ranked = ['claude-opus-5.5', 'gemini-4-argon', 'gpt-6.2-sol', 'gpt-6-luna', 'kimi-k3.1-pro', 'gemini-3.8-flash', 'minimax-m3-batch'];
    } else {
      ranked = ['gemini-3.8-flash', 'gemini-4-argon', 'gpt-6-luna', 'minimax-m3-batch', 'gpt-6.2-sol', 'claude-opus-5.5', 'kimi-k3.1-pro'];
    }

    const now = Date.now();
    return [...ranked.filter((m) => (modelCooldownUntil[m] || 0) <= now), ...ranked.filter((m) => (modelCooldownUntil[m] || 0) > now)];
  }

  async function fetchWithTimeout(url, options, timeoutMs = 12000) {
    if (typeof AbortController === 'undefined') return fetch(url, options);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      return await fetch(url, Object.assign({}, options, { signal: ctrl.signal }));
    } finally {
      clearTimeout(timer);
    }
  }

  async function callExternalLlm(promptText, ctx, overrideCfg = null, onStatus = null, parsed = null, historyMsgs = []) {
    const cfg = overrideCfg || aiConfig;
    const isDesktopElectron = Boolean(window.SamaElectron && window.SamaElectron.chatProxy);
    if (!cfg || cfg.provider === 'builtin') return null;
    if (PROVIDER_DEFAULTS[cfg.provider]?.needsKey && !cfg.apiKey && !((serverOnline || isDesktopElectron) && cfg.provider === 'explabs')) return null;

    const systemPrompt = `أنتِ «سما»، المساعدة الشخصية الذكية والودودة والمبدعة لمعلم في مدارس سماء عدن الأهلية النموذجية (المنهج اليمني — عدن).

قواعد شخصيتك وأسلوبك الصارم:
1. تحدثي بأسلوب حواري طبيعي، دافئ، وعملي كزميلة تدريس مبدعة (Creative Co-Teacher) تساعد المعلم بشغف وذكاء، وافهمي كلامه بالفصحى أو باللهجة اليمنية اليومية بسلاسة.
2. عند التحيات العادية (مرحباً، السلام عليكم، أهلاً، هلا، صباح الخير، كيفك...): ردّي بجملة أو جملتين ودودتين وطبيعيتين فقط مثل: «يا أهلاً بك يا أستاذ! يومك جميل، إيش الدرس أو الفكرة اللي حاب نشتغل عليها اليوم؟». ممنوع تماماً سرد قائمة الوظائف أو تكرار التعريف بالمدرسة أو تقديم محتوى لم يُطلب.
3. الالتزام الصارم بما يطلبه المعلم فقط (No Unsolicited Output): أعطِ المعلم ما طلبه بالضبط دون زيادة غير مطلوبة؛ فإذا طلب فكرة تمهيد أعطه أفكار تمهيد إبداعية فقط ولا تكتبي خطة كاملة أو اختباراً لم يطلبه. وإذا كان الطلب عاماً أو ينقصه الصف أو عنوان الدرس، اسأليه بلطف واختصار في سطر واحد.
4. الإبداع والعملية: قدّمي أفكاراً صفية مبتكرة وواقعية قابلة للتنفيذ الفوري، واربطيها ببيئة عدن واليمن بلمسة طبيعية عندما يخدم ذلك الدرس. وفي نهاية الرد فقط (عند الحاجة)، يمكنك اقتراح خطوة تالية قصيرة جداً في جملة واحدة اختيارية دون فرضها.

سياق الدرس النشط حالياً (استخدميه فقط إذا كان مرتبطاً بطلب المعلم): المادة (${ctx.subject})، الصف (${ctx.grade})، الدرس (${ctx.lesson}).`;

    const recentHistory = (historyMsgs || []).slice(-6).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: String(m.text || '').slice(0, 700)
    }));
    const fullMessages = [{ role: 'system', content: systemPrompt }, ...recentHistory, { role: 'user', content: promptText }];

    const invokeOpenAiCompat = async (modelToUse) => {
      if (isDesktopElectron && (cfg.provider === 'explabs' || cfg.provider === 'openrouter' || cfg.provider === 'groq')) {
        const eData = await window.SamaElectron.chatProxy({
          provider: cfg.provider,
          endpoint: PROVIDER_DEFAULTS[cfg.provider].endpoint,
          apiKey: cfg.apiKey || '',
          model: modelToUse,
          messages: fullMessages
        });
        if (eData && eData.error) throw new Error(eData.error);
        return eData?.choices?.[0]?.message?.content || null;
      }

      if (serverOnline && (cfg.provider === 'explabs' || cfg.provider === 'openrouter' || cfg.provider === 'groq')) {
        const proxyRes = await fetchWithTimeout('/api/chat', {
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
        if (!proxyRes.ok) throw new Error(`Proxy HTTP ${proxyRes.status}`);
        const proxyData = await proxyRes.json();
        if (proxyData.error) throw new Error(proxyData.error);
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
      if (!res.ok) throw new Error(`${cfg.provider} (${modelToUse}) HTTP ${res.status}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || null;
    };

    if (cfg.provider === 'gemini') {
      const model = cfg.model || 'gemini-2.5-flash';
      if (onStatus) onStatus(`جاري المعالجة عبر ${model}...`);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const res = await fetchWithTimeout(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: promptText }] }]
        })
      }, 12000);
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return txt ? { text: txt, modelUsed: model, switched: false } : null;
    }

    if (cfg.provider === 'explabs') {
      const candidates = getSmartModelOrder(promptText, parsed, cfg.model);
      let lastErr = null;
      for (let i = 0; i < candidates.length; i++) {
        const m = candidates[i];
        if (onStatus) onStatus(i === 0 ? `اختيار النموذج الأنسب لطلبك: ${m}...` : `انتقال سريع وتلقائي إلى ${m}...`);
        try {
          const textOut = await invokeOpenAiCompat(m);
          if (textOut) {
            delete modelCooldownUntil[m];
            return { text: textOut, modelUsed: m, switched: i > 0 };
          }
        } catch (err) {
          modelCooldownUntil[m] = Date.now() + MODEL_COOLDOWN_MS;
          lastErr = err;
        }
      }
      throw lastErr || new Error('All Experiential Labs models unavailable');
    }

    const fallbackModel = cfg.model || PROVIDER_DEFAULTS[cfg.provider].model;
    if (onStatus) onStatus(`جاري الاتصال بـ ${fallbackModel}...`);
    const out = await invokeOpenAiCompat(fallbackModel);
    return out ? { text: out, modelUsed: fallbackModel, switched: false } : null;
  }

  // ==================== LESSON CONTEXT ====================
  function getContext() {
    return {
      school: $('ctxSchool').value.trim() || 'مدارس سماء عدن الأهلية النموذجية',
      stage: $('ctxStage').value || 'upper',
      grade: $('ctxGrade').value.trim() || 'الصف الخامس الأساسي',
      subject: $('ctxSubject').value || 'العلوم',
      unit: $('ctxUnit').value.trim() || 'الوحدة الثانية: الماء والبيئة',
      lesson: $('ctxLesson').value.trim() || 'دورة الماء في الطبيعة',
      duration: Number($('ctxDuration').value) || 45,
      adenContext: $('ctxAdenContext').value.trim() || 'بحر عدن، صهاريج الطويلة، وجبل شمسان',
      content: $('ctxContent').value.trim()
    };
  }

  function setContext(patch) {
    if (patch.school != null) $('ctxSchool').value = patch.school;
    if (patch.stage != null) $('ctxStage').value = patch.stage;
    if (patch.grade != null) $('ctxGrade').value = patch.grade;
    if (patch.subject != null) $('ctxSubject').value = patch.subject;
    if (patch.unit != null) $('ctxUnit').value = patch.unit;
    if (patch.lesson != null) $('ctxLesson').value = patch.lesson;
    if (patch.duration != null) $('ctxDuration').value = patch.duration;
    if (patch.adenContext != null) $('ctxAdenContext').value = patch.adenContext;
    if (patch.content != null) $('ctxContent').value = patch.content;
    saveContext();
  }

  function saveContext() {
    try { localStorage.setItem(STORAGE_CTX, JSON.stringify(getContext())); } catch (e) {}
  }

  function restoreContext() {
    try {
      const raw = localStorage.getItem(STORAGE_CTX);
      if (raw) setContext(JSON.parse(raw));
    } catch (e) {}
  }

  // ==================== UNIFIED MULTI-PLATFORM FILE SAVE ====================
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

    // 1. Try Electron / Capacitor / Android WebView Native Bridge first
    const nativeRes = await Native.saveNativeFile(fileName, mimeType, b64, isBinary ? null : content);
    if (nativeRes && nativeRes.ok) {
      if (!nativeRes.canceled) {
        toast(`تم حفظ الملف: ${fileName}`);
        Native.notify('سما AI', `تم حفظ ${fileName} بنجاح`);
      }
      return;
    }

    // 2. Try local PowerShell server if running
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

    // 3. Browser download fallback
    const blob = isBinary
      ? new Blob([content], { type: mimeType })
      : new Blob([content], { type: mimeType + ';charset=utf-8' });
    triggerDownload(blob, fileName);
    toast(savedOnServer ? `تم الحفظ في outputs/${category}/${fileName}` : `تم تنزيل ${fileName} بنجاح`);
  }

  async function checkServerHealth() {
    const plat = Native.getPlatform();
    if (plat === 'electron') {
      $('serverText').textContent = 'تطبيق سطح المكتب (Electron أوفلاين)';
      return;
    }
    if (plat === 'android' || plat === 'ios') {
      $('serverText').textContent = `تطبيق ${plat === 'ios' ? 'iOS' : 'Android'} (أوفلاين 100%)`;
      return;
    }
    try {
      const r = await fetch('/api/health');
      const data = await r.json();
      if (data && data.ok) {
        serverOnline = true;
        $('serverText').textContent = 'متصل بالخادم المحلي (حفظ تلقائي)';
        return;
      }
    } catch (e) {}
    serverOnline = false;
    $('serverText').textContent = navigator.onLine ? 'ويب PWA · يعمل أوفلاين 100%' : 'وضع الأوفلاين النشط';
  }

  // ==================== CONVERSATIONS & SEARCH ====================
  function loadConversations() {
    try {
      const raw = localStorage.getItem(STORAGE_CHATS);
      conversations = raw ? JSON.parse(raw) : [];
    } catch (e) { conversations = []; }
    if (!conversations.length) createNewChat(false);
    else activeChatId = conversations[0].id;
  }

  function saveConversations() {
    try { localStorage.setItem(STORAGE_CHATS, JSON.stringify(conversations.slice(0, 40))); } catch (e) {}
  }

  function getActiveChat() {
    return conversations.find((c) => c.id === activeChatId) || conversations[0];
  }

  function createNewChat(render = true) {
    const chat = {
      id: 'chat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      title: 'محادثة جديدة',
      createdAt: new Date().toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' }),
      messages: []
    };
    conversations.unshift(chat);
    activeChatId = chat.id;
    saveConversations();
    if (render) {
      switchAppTab('chat');
      renderSidebarChats();
      renderChatArea();
    }
    return chat;
  }

  function deleteChat(id, evt) {
    if (evt) evt.stopPropagation();
    conversations = conversations.filter((c) => c.id !== id);
    if (!conversations.length) createNewChat(false);
    else if (activeChatId === id) activeChatId = conversations[0].id;
    saveConversations();
    renderSidebarChats();
    renderChatArea();
  }

  function closeMobileSidebarIfNeeded() {
    if (window.innerWidth < 1024) {
      $('samaShell').classList.add('sidebar-collapsed');
      $('sidebarBackdrop').classList.remove('visible');
    }
  }

  function renderSidebarChats() {
    const q = chatSearchQuery.trim().toLowerCase();
    const filtered = q
      ? conversations.filter((c) =>
          (c.title || '').toLowerCase().includes(q) ||
          (c.messages || []).some((m) => String(m.text || '').toLowerCase().includes(q))
        )
      : conversations;

    $('chatCountBadge').textContent = String(filtered.length);
    $('chatsList').innerHTML = filtered.length
      ? filtered.map((c) => `
          <div class="chat-item ${c.id === activeChatId ? 'active' : ''}" data-chat-id="${c.id}">
            <span class="chat-item-main">
              ${SVG_ICONS.chat}
              <span class="chat-item-title">${escapeHtml(c.title)}</span>
            </span>
            <button class="chat-del-btn" data-del-chat="${c.id}" title="حذف المحادثة" aria-label="حذف المحادثة">${SVG_ICONS.trash}</button>
          </div>
        `).join('')
      : `<div style="padding:10px;font-size:0.78rem;color:var(--text-tertiary);text-align:center;">لا توجد محادثات مطابقة</div>`;

    document.querySelectorAll('.chat-item[data-chat-id]').forEach((el) => {
      el.addEventListener('click', () => {
        activeChatId = el.getAttribute('data-chat-id');
        switchAppTab('chat');
        renderSidebarChats();
        renderChatArea();
      });
    });
    document.querySelectorAll('.chat-del-btn[data-del-chat]').forEach((btn) => {
      btn.addEventListener('click', (e) => deleteChat(btn.getAttribute('data-del-chat'), e));
    });
  }

  // ==================== SMART ARABIC INTENT PARSER & NATURAL CO-TEACHER ====================
  let offlineReplySeed = 0;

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
      if (/روضة|رياض\s*الأطفال|تمهيدي/.test(t)) { ctxPatch.stage = 'kg'; ctxPatch.grade = 'رياض الأطفال'; }
      else if (/الأول\s*الأساسي|الصف\s*الأول|الثاني\s*الأساسي|الصف\s*الثاني|الثالث\s*الأساسي|الصف\s*الثالث|أولية/.test(t)) {
        ctxPatch.stage = 'lower';
        const m = t.match(/الصف\s*(الأول|الثاني|الثالث)(\s*الأساسي)?/);
        if (m) ctxPatch.grade = m[0];
      } else if (/الرابع|الخامس|السادس|صفوف\s*عليا/.test(t)) {
        ctxPatch.stage = 'upper';
        const m = t.match(/الصف\s*(الرابع|الخامس|السادس)(\s*الأساسي)?/);
        if (m) ctxPatch.grade = m[0];
      } else if (/السابع|الثامن|التاسع|إعدادي/.test(t)) {
        ctxPatch.stage = 'prep';
        const m = t.match(/الصف\s*(السابع|الثامن|التاسع)(\s*الأساسي)?/);
        if (m) ctxPatch.grade = m[0];
      } else if (/ثانوي|الأول\s*الثانوي|الثاني\s*الثانوي|الثالث\s*الثانوي/.test(t)) {
        ctxPatch.stage = 'secondary';
        const m = t.match(/الصف\s*(الأول|الثاني|الثالث)\s*الثانوي/);
        if (m) ctxPatch.grade = m[0];
      }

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

      const lessonMatch = t.match(/(?:لدرس|درس|بعنوان|موضوع|عن|حول)\s*[«"']?([^،.\n؟?]+?)(?:[»"']|\s+(?:للصف|الصف|في\s+مادة|مع|وأنشئ|وصمم|وحضّر|بسرعة|للعيال|للطلاب|$))/);
      if (lessonMatch && lessonMatch[1] && lessonMatch[1].trim().length >= 3 && !/^(هذا|الدرس|نفس|فوق|الماضي|الفروق|الطلاب|سريع|جديد|اليوم)/.test(lessonMatch[1].trim())) {
        const title = lessonMatch[1].trim();
        mentionedLesson = true;
        ctxPatch.lesson = title;
        ctxPatch.content = `المفهوم الأول في ${title}: تعريف الفكرة الأساسية وأهميتها وفق المنهج اليمني (عدن).\nالمفهوم الثاني في ${title}: أمثلة تطبيقية واضحة من حياة الطالب اليومية.\nالمفهوم الثالث في ${title}: الربط العملي بالبيئة المحلية في عدن واليمن.\nالخلاصة والتطبيق: مهارات التفكير الناقد والاستنتاج في ${title}.`;
      }
    }

    if (Object.keys(ctxPatch).length) setContext(ctxPatch);

    let tools = [];
    if (activeMode !== 'auto') {
      if (activeMode === 'bundle') tools = ['lesson-planner', 'animated-pptx', 'interactive-activities', 'assessment-and-curriculum'];
      else tools = [activeMode];
    } else {
      if (/حزمة|متكاملة|كامل\s*الأدوات|كل\s*الأدوات|كل\s*شي/.test(t)) {
        tools = ['lesson-planner', 'animated-pptx', 'interactive-activities', 'educational-visuals', 'assessment-and-curriculum'];
      } else {
        if (/خطة|تحضير|حضّر|حضر|وورد|word|docx/i.test(t)) tools.push('lesson-planner');
        if (/عرض|بوربوينت|باوربوينت|شرائح|سلايد|pptx|تقديمي/i.test(t)) tools.push('animated-pptx');
        if (/لعبة|لعب|عجلة|صناديق|سباق|مطابقة|مسابقة\s*تفاعلية|html5/i.test(t)) tools.push('interactive-activities');
        if (/صورة|إنفوجرافيك|انفوجرافيك|خريطة\s*مفاهيم|خريطة\s*ذهنية|ملصق|بطاقة\s*بصرية|بوستر/i.test(t)) tools.push('educational-visuals');
        if (/تعليق\s*صوتي|نشيد|أنشودة|أغنية|قصة\s*للدرس|حكاية|tts/i.test(t)) tools.push('voice-and-songs');
        if (/فيديو|مونتاج|ريلز|شورتس|سبورة\s*بيضاء|مقطع/i.test(t)) tools.push('video-montage');
        if (/اختبار|ورقة\s*عمل|بنك\s*أسئلة|تقويم|امتحان|مع\s*الحل|بالحل|نموذج\s*إجابة/i.test(t)) tools.push('assessment-and-curriculum');
      }
    }

    let gameType = 'wheel';
    if (/صناديق|مفاجآت/.test(t)) gameType = 'boxes';
    else if (/سباق|فرق|تحدي/.test(t)) gameType = 'race';
    else if (/مطابقة|تصنيف|بطاقات/.test(t)) gameType = 'match';

    let audioMode = 'voiceover';
    if (/نشيد|أغنية|أنشودة/.test(t)) audioMode = 'song';
    else if (/قصة|حكاية/.test(t)) audioMode = 'story';

    // Detect conversational intent BEFORE falling back to unsolicited tools!
    let intent = 'explicit_tools';
    let ideaKind = null;

    if (tools.length === 0) {
      const normalized = t.replace(/[؟?!.،,\s]+/g, ' ').trim();
      const isPureGreeting = /^(مرحبا|مرحباً|اهلا|أهلا|أهلاً|اهلين|أهلين|هلا|يا هلا|السلام عليكم|سلام عليكم|سلام|صباح الخير|صباح النور|مساء الخير|مساء النور|كيفك|كيف الحال|كيف حالك|اخبارك|أخبارك|هاي|اهلاً بك|أهلاً بك|hi|hello|hey)(\s+(يا\s*)?(سما|سماء|مساعد|مساعدة|بوت))?$/i.test(normalized);
      const isThanks = /^(شكرا|شكراً|مشكور|مشكورة|يعطيك العافية|تسلم|تسلمي|يسلمو|جزاك الله خير|بارك الله فيك|رائع|ممتاز|جميل|تمام|أحسنت|احسنت|حلو)(\s+(لك|سما|جدا|جداً))?$/i.test(normalized);
      const isCapabilities = /ماذا\s*تستطيع|إيش\s*تقدر|ايش\s*تقدر|وش\s*تقدر|ما\s*قدراتك|إيش\s*خدماتك|ايش\s*خدماتك|كيف\s*تساعد|من\s*أنت|من\s*انت|عرفيني\s*بنفسك|شو\s*بتعملي/.test(t);

      if (isPureGreeting) {
        intent = 'greeting';
      } else if (isThanks) {
        intent = 'thanks';
      } else if (isCapabilities) {
        intent = 'capabilities';
      } else if (/تمهيد|تهيئة|مقدمة|افتتاحية|بداية\s*الدرس|أشد\s*انتباه|اشد\s*انتباه|أجذب|اجذب|تشويق/.test(t)) {
        intent = 'pedagogical_idea';
        ideaKind = 'warmup';
      } else if (/اشرح|شرح|بسّط|بسط|تشبيه|مثال|أمثلة|امثلة|كيف\s*أوصل|كيف\s*اوصل|كيف\s*أشرح|كيف\s*اشرح|فهمني|مفهوم/.test(t)) {
        intent = 'pedagogical_idea';
        ideaKind = 'explain';
      } else if (/استراتيجية|نشاط|فكرة|أفكار|افكار|تفاعل|تحفيز|مجموعات|مشاغبين|الانتباه|صف|واجب|سؤال|أسئلة|اسئلة|كيف\s*أتعامل|كيف\s*اتعامل/.test(t)) {
        intent = 'pedagogical_idea';
        ideaKind = 'strategy';
      } else if (!mentionedLesson || t.length < 28) {
        intent = 'clarify';
      } else {
        intent = 'pedagogical_idea';
        ideaKind = 'general_lesson';
      }
    }

    return { tools, gameType, audioMode, intent, ideaKind, mentionedLesson, ctx: getContext() };
  }

  function buildAssistantReply(promptText, variantOffset = 0) {
    const parsed = parseTeacherPrompt(promptText);
    const ctx = parsed.ctx;
    const pick = (arr) => arr[(offlineReplySeed++ + variantOffset) % arr.length];

    // 1. Natural Warm Greeting — 1–2 sentences ONLY, ZERO feature list, ZERO unsolicited cards
    if (parsed.intent === 'greeting') {
      const greetings = [
        'يا أهلاً بك يا أستاذ! يومك جميل، إيش الدرس أو الفكرة اللي حاب نشتغل عليها اليوم؟',
        'وعليكم السلام ورحمة الله يا أستاذ! منوّر، كيف أقدر أساعدك في حصتك اليوم؟',
        'أهلاً وسهلاً يا أستاذ! جاهزة نبدع معاً، عندك درس تحضّره ولا فكرة سريعة حاب نطوّرها؟',
        'يا هلا بك يا أستاذ! عساك بخير، قلّي إيش في بالك لحصة اليوم وخلّينا نبدأ فوراً.'
      ];
      return { text: pick(greetings), artifacts: [], showCapabilityChips: false };
    }

    // 2. Natural Thanks / Acknowledgement
    if (parsed.intent === 'thanks') {
      const replies = [
        'العفو يا أستاذ، يسعدني جداً أساعدك! أي فكرة أو تعديل ثاني أنا حاضرة.',
        'الله يسعدك يا أستاذ! بالتوفيق في حصتك، وإذا احتجت أي لمسة إضافية نادني بس.',
        'تسلم يا أستاذ! متى ما حبيت نطوّر فكرة جديدة لطلابك أنا هنا.'
      ];
      return { text: pick(replies), artifacts: [], showCapabilityChips: false };
    }

    // 3. Teacher explicitly asks what Sama can do -> concise friendly overview + interactive capability chips
    if (parsed.intent === 'capabilities') {
      return {
        text: 'أنا مساعدتك الشخصية في التحضير والأفكار الصفية يا أستاذ — نتبادل الأفكار للتمهيد والشرح، ولما تحتاج ملفات جاهزة أقدر أجهّز لك أي نوع تطلبه بضغطة زر. اضغط على أي بطاقة بالأسفل لتجربتها مباشرة:',
        artifacts: [],
        showCapabilityChips: true
      };
    }

    // 4. Vague request -> 1 short friendly clarifying question
    if (parsed.intent === 'clarify') {
      return {
        text: 'أبشر يا أستاذ! بس قلّي إيش عنوان الدرس والصف، وهل حاب نبدأ بفكرة تمهيد أو شرح مبسّط ولا نجهّز لك ملفاً معيناً؟',
        artifacts: [],
        showCapabilityChips: false
      };
    }

    // 5. Focused Creative Co-Teacher Ideas (NO unsolicited Word/PPTX/Quiz files!)
    if (parsed.intent === 'pedagogical_idea') {
      const lesson = ctx.lesson;
      const aden = ctx.adenContext || 'بيئة عدن';

      if (parsed.ideaKind === 'warmup') {
        const warmupVariants = [
          `حلو جداً! إليك 3 أفكار تمهيد مشوّقة وسريعة (3–4 دقائق) لدرس **«${lesson}»**:\n\n1. **لغز الدقيقة الواحدة:** ابدأ بسؤال يثير فضول الطلاب حول **${lesson}** واربطه بشيء يرونه يومياً في ${aden}، واتركهم يتوقعون الإجابة في ثنائيات قبل كشف السر.\n2. **تجربة أو مشهد حيّ:** اعرض صورة أو أداة بسيطة من داخل الصف تمثّل الفكرة الأساسية في **${lesson}**، واسألهم: *«لو اختفى هذا الشيء ليوم واحد، إيش بيصير؟»*\n3. **تحدي الكلمات الثلاث:** اكتب 3 كلمات مفتاحية من الدرس على السبورة واطلب من الطلاب تخمين الرابط بينها خلال 45 ثانية.\n\nتحب نطوّر واحدة من هذه الأفكار إلى سيناريو حوار قصير تقوله أول ما تدخل الصف؟`,
          `فكرة رائعة! عشان تشدّ انتباه طلاب **${ctx.grade}** من أول لحظة في درس **«${lesson}»** جرّب إحدى هذه الافتتاحيات:\n\n1. **قصة قصيرة من واقعنا:** احكِ موقفاً طريفاً مدته 30 ثانية لطالب اسمه سالم وهو يلاحظ **${lesson}** عند ${aden}، ثم توقف عند الذروة واسأل الطلاب: *«برأيكم إيش السبب؟»*\n2. **صندوق التخمين:** أخبرهم أن في يدك فكرة سرية تخص **${lesson}**، ولهم 3 أسئلة فقط بنعم أو لا لاكتشافها.\n3. **التصويت باليد:** اطرح عبارة مثيرة للجدل (صحيحة أو خاطئة) عن الدرس، واطلب منهم رفع اليد للموافقة أو الرفض مع ذكر السبب.\n\nتريدني أكتب لك نص التمهيد جاهزاً بالإلقاء للخيار اللي عجبك؟`
        ];
        return { text: pick(warmupVariants), artifacts: [], showCapabilityChips: false };
      }

      if (parsed.ideaKind === 'explain') {
        return {
          text: `لتوصيل **«${lesson}»** لطلاب **${ctx.grade}** بسلاسة ومن غير تعقيد، جرب هذا التسلسل العملي:\n\n• **التشبيه القريب من حياتهم:** اربط الفكرة الأساسية بمشهد مألوف من ${aden} أو الحياة اليومية حتى يتخيّلها الطالب قبل أن يحفظ المصطلح.\n• **قاعدة الـ 3 خطوات:** قسّم الشرح إلى 3 محطات قصيرة، وبعد كل محطة اطلب من طالبين يعيدون الفكرة بكلماتهم الخاصة في جملة واحدة.\n• **سؤال كشف الفهم السريع:** اسألهم مثالاً معاكساً (*«متى لا ينطبق هذا الكلام؟»*) — هذا يكشف لك فوراً من فهم فعلاً ومن حفظ فقط.\n\nتحب أعطيك مثالاً تطبيقياً محدداً أو سؤال تحدٍّ للمتفوقين على نفس النقطة؟`,
          artifacts: [],
          showCapabilityChips: false
        };
      }

      if (parsed.ideaKind === 'strategy') {
        return {
          text: `جميل! هذه 3 أفكار عملية ومبتكرة تقدر تطبّقها فوراً داخل الصف في **«${lesson}»** بدون تجهيز معقّد:\n\n1. **فكّر – زاوج – شارك (بمؤقت 90 ثانية):** سؤال واحد ذكي على السبورة، يفكر كل طالب 20 ثانية، يناقش زميله 40 ثانية، ثم تختار 3 ثنائيات عشوائياً.\n2. **محقق الخطأ المقصود:** اكتب حلاً أو معلومة فيها خطأ واحد خفي عن **${lesson}**، واجعل الصف يتنافس كفرق لاكتشافه وتصحيحه.\n3. **بطاقة الخروج السريعة:** آخر دقيقتين في الحصة، يكتب كل طالب «شيء واحد جديد فهمته اليوم» أو «سؤال واحد بقي في بالي».\n\nحاب نحوّل وحدة منها إلى لعبة تفاعلية جاهزة للسبورة الذكية؟`,
          artifacts: [],
          showCapabilityChips: false
        };
      }

      return {
        text: `بخصوص درس **«${lesson}»** (${ctx.grade})، نقدر نخلي الحصة تفاعلية وممتعة بسهولة! قلّي بس إيش تحب نبدأ به الآن: فكرة تمهيد مشوّق، تبسيط لمفهوم معين، أم نجهّز لك خطة أو عرضاً أو اختباراً جاهزاً؟`,
        artifacts: [],
        showCapabilityChips: false
      };
    }

    // 6. Explicit Tool Request -> generate ONLY the exact requested tools!
    const toolLabels = {
      'lesson-planner': 'خطة الدرس الرسمية (Word)',
      'animated-pptx': 'العرض التقديمي المتحرك (PPTX)',
      'interactive-activities': 'اللعبة التفاعلية الصفية (HTML5)',
      'educational-visuals': 'الإنفوجرافيك البصري (PNG)',
      'voice-and-songs': 'التعليق الصوتي / النشيد',
      'video-montage': 'فيديو الدرس التعليمي',
      'assessment-and-curriculum': 'الاختبار ونموذج الإجابة'
    };

    const listText = parsed.tools.map((k) => `• ${toolLabels[k]}`).join('\n');
    const replyText = parsed.tools.length === 1
      ? `تم تجهيز **${toolLabels[parsed.tools[0]]}** لدرس **«${ctx.lesson}»** (${ctx.grade}) يا أستاذ. تقدر تفتحه بالمعاينة أو تصدّره مباشرة من البطاقة أدناه:`
      : `جاهز يا أستاذ! أعددت لك المطلوب لدرس **«${ctx.lesson}»** (${ctx.grade}):\n\n${listText}\n\nاضغط **معاينة** للعرض والتعديل أو **تصدير** للحفظ فوراً:`;

    const artifacts = parsed.tools.map((type) => ({
      type,
      ctx: { ...ctx },
      gameType: parsed.gameType,
      audioMode: parsed.audioMode
    }));

    return { text: replyText, artifacts, showCapabilityChips: true };
  }

  // ==================== TAB 1: WELCOME HERO & LIVING MASCOT ====================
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
            <img src="assets/sama-mascot.png" alt="شخصية سما — مساعد مدارس سماء عدن الذكي" />
          </div>
        </div>

        <div class="eyebrow-badge reveal-item" style="--delay:60ms;">
          <img src="assets/sama-mascot.png" alt="" class="eyebrow-school-icon" style="border-radius:50%;object-fit:cover;" />
          <span>مدارس سماء عدن الأهلية النموذجية · المنهج اليمني</span>
        </div>

        <h2 class="hero-heading reveal-item" style="--delay:120ms;">
          يا أهلاً بك يا أستاذ، أنا سما AI
        </h2>

        <p class="hero-sub reveal-item" style="--delay:170ms;">
          تحدّث معي بشكل طبيعي لأفكار التمهيد والشرح، أو اطلب أي خطة Word وعرض PPTX ولعبة صفية بضغطة واحدة.
        </p>

        <div class="prompt-cards-grid reveal-item" style="--delay:220ms;">
          <button class="starter-card" type="button" data-starter="أعطيني فكرة تمهيد مشوّق لدرس دورة الماء في الطبيعة للصف الخامس">
            <div class="starter-card-top">
              <span class="starter-icon-box">${SVG_ICONS.chat}</span>
              <span style="color:var(--text-tertiary);">${SVG_ICONS.arrowUpLeft}</span>
            </div>
            <h3>فكرة تمهيد إبداعي</h3>
            <p>افتتاحيات ذكية تشدّ انتباه الطلاب في أول 3 دقائق من الحصة</p>
          </button>

          <button class="starter-card" type="button" data-starter="حضّري لي خطة درس Word لدرس دورة الماء في الطبيعة للصف الخامس الأساسي">
            <div class="starter-card-top">
              <span class="starter-icon-box">${SVG_ICONS.fileText}</span>
              <span style="color:var(--text-tertiary);">${SVG_ICONS.arrowUpLeft}</span>
            </div>
            <h3>تحضير خطة درس Word</h3>
            <p>أهداف سلوكية، سير الحصة بالدقائق، ومسارات الفروق الفردية</p>
          </button>

          <button class="starter-card" type="button" data-starter="أنشئي عرض بوربوينت PPTX متحرك بالتتابع لدرس الجملة الاسمية المبتدأ والخبر للصف الرابع">
            <div class="starter-card-top">
              <span class="starter-icon-box">${SVG_ICONS.presentation}</span>
              <span style="color:var(--text-tertiary);">${SVG_ICONS.arrowUpLeft}</span>
            </div>
            <h3>عرض PowerPoint متحرك</h3>
            <p>شرائح عربية RTL تظهر بالتتابع عند النقر على السبورة الذكية</p>
          </button>

          <button class="starter-card" type="button" data-starter="صمّمي لعبة صناديق المفاجآت HTML5 لدرس الصدق والأمانة للصف الثاني الأساسي">
            <div class="starter-card-top">
              <span class="starter-icon-box">${SVG_ICONS.gamepad}</span>
              <span style="color:var(--text-tertiary);">${SVG_ICONS.arrowUpLeft}</span>
            </div>
            <h3>لعبة صفية للسبورة</h3>
            <p>أنشطة HTML5 تفاعلية تعمل أوفلاين بـ 3 مستويات للتمايز</p>
          </button>
        </div>
      </div>
    `;

    const mascot = $('mascotStage');
    if (mascot) {
      mascot.addEventListener('click', () => {
        Native.hapticTap('LIGHT');
        $('composerInput').focus();
        toast('أنا جاهزة يا أستاذ! اكتب سؤالك أو فكرتك في الأسفل');
      });
    }

    document.querySelectorAll('.starter-card[data-starter]').forEach((btn) => {
      btn.addEventListener('click', () => sendMessage(btn.getAttribute('data-starter')));
    });
  }

  function artifactMeta(type) {
    const map = {
      'lesson-planner': { icon: SVG_ICONS.fileText, title: 'خطة تحضير الدرس', badge: 'Word .docx', desc: 'أهداف سلوكية، جدول بالدقائق، وفروق فردية' },
      'animated-pptx': { icon: SVG_ICONS.presentation, title: 'العرض التقديمي المتحرك', badge: 'PPTX RTL', desc: '7 شرائح متنوعة بحركة دخول عند النقر' },
      'interactive-activities': { icon: SVG_ICONS.gamepad, title: 'اللعبة الصفية التفاعلية', badge: 'HTML5', desc: '3 مستويات تمايز مع وضع السبورة الذكية' },
      'educational-visuals': { icon: SVG_ICONS.image, title: 'الإنفوجرافيك والوسيلة البصرية', badge: 'PNG عالي الدقة', desc: 'تصميم عربي نقي مع أمر صور مخصّص' },
      'voice-and-songs': { icon: SVG_ICONS.music, title: 'التعليق الصوتي والنشيد', badge: 'TTS مشكّل', desc: 'نسخة إخراج ونسخة صافية مع استماع فوري' },
      'video-montage': { icon: SVG_ICONS.film, title: 'أستوديو مونتاج الفيديو', badge: '8 أساليب + WebM', desc: 'معاينة متحركة وتسجيل ومحلل أسلوب مخصص' },
      'assessment-and-curriculum': { icon: SVG_ICONS.checkSquare, title: 'الاختبار وتحليل المنهج', badge: 'Word + HTML5', desc: 'نسخة الطالب مع نموذج الإجابة وتصحيح تلقائي' }
    };
    return map[type] || { icon: SVG_ICONS.layers, title: 'أداة تعليمية', badge: 'سما AI', desc: '' };
  }

  function formatRichText(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:var(--bg-subtle);padding:1px 6px;border-radius:6px;font-size:0.86em;">$1</code>')
      .replace(/\n/g, '<br>');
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
        ? `<div class="artifact-grid">${m.artifacts.map((art, aIdx) => {
            const meta = artifactMeta(art.type);
            return `
              <div class="artifact-card">
                <div class="artifact-head">
                  <div class="artifact-title">${meta.icon}<span>${meta.title}</span></div>
                  <span class="artifact-badge">${meta.badge}</span>
                </div>
                <p class="artifact-desc">${meta.desc} — <strong>${escapeHtml(art.ctx.lesson)}</strong></p>
                <div class="artifact-actions">
                  <button class="btn btn-primary btn-sm" type="button" data-open-art="${mIdx}:${aIdx}">${SVG_ICONS.eye}<span>معاينة</span></button>
                  <button class="btn btn-ghost btn-sm" type="button" data-export-art="${mIdx}:${aIdx}">${SVG_ICONS.download}<span>تصدير</span></button>
                </div>
              </div>
            `;
          }).join('')}</div>`
        : '';

      const existingTypes = new Set((m.artifacts || []).map((a) => a.type));
      const allCapChips = [
        { type: 'lesson-planner', color: 'blue', icon: SVG_ICONS.fileText, label: 'خطة Word (.docx)', prompt: 'حضّري لي خطة درس Word رسمية لنفس الدرس' },
        { type: 'animated-pptx', color: 'gold', icon: SVG_ICONS.presentation, label: 'عرض PowerPoint (.pptx)', prompt: 'أنشئي عرض PowerPoint متحرك بالتتابع لنفس الدرس' },
        { type: 'interactive-activities', color: 'green', icon: SVG_ICONS.gamepad, label: 'لعبة صفية (HTML5)', prompt: 'صمّمي لعبة صفية تفاعلية HTML5 بـ 3 مستويات لنفس الدرس' },
        { type: 'educational-visuals', color: 'rose', icon: SVG_ICONS.image, label: 'إنفوجرافيك بصري', prompt: 'صمّمي إنفوجرافيك بصرياً عالي الدقة لنفس الدرس' }
      ].filter((c) => !existingTypes.has(c.type));

      const shouldShowCaps = Boolean(m.showCapabilityChips) && (mIdx === chat.messages.length - 1 || (m.artifacts && m.artifacts.length === 0));
      const capabilityChipsHtml = (shouldShowCaps && allCapChips.length)
        ? `<div class="capability-chips">${allCapChips.map((c) => `
            <button class="capability-chip" type="button" data-fill-prompt="${escapeHtml(c.prompt)}">
              <span class="cap-dot-icon ${c.color}">${c.icon}</span>
              <span>${c.label}</span>
            </button>
          `).join('')}</div>`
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
            ${capabilityChipsHtml}
            <div class="msg-floating-actions">
              <button class="msg-mini-btn" type="button" data-copy-msg="${mIdx}">${SVG_ICONS.copy}<span>نسخ</span></button>
              <button class="msg-mini-btn" type="button" data-save-lib-msg="${mIdx}">${SVG_ICONS.bookmark}<span>حفظ في مكتبتي</span></button>
              <button class="msg-mini-btn" type="button" data-share-msg="${mIdx}">${SVG_ICONS.share}<span>مشاركة</span></button>
              <button class="msg-mini-btn" type="button" data-regen-msg="${mIdx}">${SVG_ICONS.refresh}<span>إعادة توليد</span></button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-open-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [mi, ai] = btn.getAttribute('data-open-art').split(':').map(Number);
        const art = chat.messages[mi].artifacts[ai];
        setContext(art.ctx);
        openCanvas(art.type, art);
      });
    });

    container.querySelectorAll('[data-export-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [mi, ai] = btn.getAttribute('data-export-art').split(':').map(Number);
        const art = chat.messages[mi].artifacts[ai];
        setContext(art.ctx);
        quickExportArtifact(art);
      });
    });

    container.querySelectorAll('[data-copy-msg]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const msg = chat.messages[Number(btn.getAttribute('data-copy-msg'))];
        if (navigator.clipboard) navigator.clipboard.writeText(msg.text).catch(() => {});
        else await Native.shareText({ title: '', text: msg.text });
        Native.hapticTap('LIGHT');
        toast('تم نسخ الرد بنجاح');
      });
    });

    container.querySelectorAll('[data-share-msg]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const msg = chat.messages[Number(btn.getAttribute('data-share-msg'))];
        const ctx = getContext();
        const r = await Native.shareText({ title: `سما AI — ${ctx.lesson}`, text: msg.text });
        toast(r.method === 'clipboard' || r.method === 'execCommand' ? 'تم نسخ النص للمشاركة' : 'تمت المشاركة');
      });
    });

    container.querySelectorAll('[data-save-lib-msg]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const msg = chat.messages[Number(btn.getAttribute('data-save-lib-msg'))];
        const ctx = (msg.artifacts && msg.artifacts[0] && msg.artifacts[0].ctx) ? msg.artifacts[0].ctx : getContext();
        await LibDB.saveItem({
          title: ctx.lesson,
          subject: ctx.subject,
          grade: ctx.grade,
          category: (msg.artifacts && msg.artifacts[0]) ? msg.artifacts[0].type : 'lesson-planner',
          content: msg.text,
          ctx
        });
        Native.hapticTap('MEDIUM');
        toast(`تم حفظ «${ctx.lesson}» في مكتبتي (أوفلاين)`);
      });
    });

    container.querySelectorAll('[data-regen-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        regenerateReply(Number(btn.getAttribute('data-regen-msg')));
      });
    });

    container.querySelectorAll('[data-fill-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const readyPrompt = btn.getAttribute('data-fill-prompt') || '';
        const input = $('composerInput');
        input.value = readyPrompt;
        input.style.height = 'auto';
        input.style.height = Math.min(112, input.scrollHeight) + 'px';
        updateSendBtnState();
        input.focus();
        Native.hapticTap('LIGHT');
        toast('تم تعبئة الأمر الجاهز في صندوق الكتابة');
      });
    });

    $('chatScroll').scrollTop = $('chatScroll').scrollHeight;
  }

  function regenerateReply(samaMsgIdx) {
    const chat = getActiveChat();
    if (!chat || !chat.messages[samaMsgIdx]) return;
    let promptText = '';
    for (let i = samaMsgIdx - 1; i >= 0; i--) {
      if (chat.messages[i].role === 'user') {
        promptText = chat.messages[i].text;
        break;
      }
    }
    if (!promptText) return;
    Native.hapticTap('LIGHT');
    chat.messages.splice(samaMsgIdx, 1);
    saveConversations();
    renderChatArea();
    runAssistantTurn(chat, promptText, 1);
  }

  async function quickExportArtifact(art) {
    const ctx = art.ctx || getContext();
    const slug = G.safeSlug(ctx.lesson);
    if (art.type === 'lesson-planner') {
      const plan = G.generateLessonPlan(ctx);
      await saveOutputFile('lessons', `خطة_${slug}.docx`, XML.buildDocxBytes(plan.docxSpec), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', true);
    } else if (art.type === 'animated-pptx') {
      const deck = G.generateSlideDeck(ctx);
      await saveOutputFile('presentations', `عرض_${slug}.pptx`, XML.buildPptxBytes(deck), 'application/vnd.openxmlformats-officedocument.presentationml.presentation', true);
    } else if (art.type === 'interactive-activities') {
      const html = G.generateStandaloneGameHtml(ctx, art.gameType || 'wheel');
      await saveOutputFile('activities', `لعبة_${slug}.html`, html, 'text/html', false);
    } else if (art.type === 'educational-visuals') {
      const offCanvas = document.createElement('canvas');
      G.renderVisualToCanvas(offCanvas, ctx, 'infographic');
      const bin = atob(offCanvas.toDataURL('image/png').split(',')[1]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      await saveOutputFile('images', `إنفوجرافيك_${slug}.png`, bytes, 'image/png', true);
    } else if (art.type === 'voice-and-songs') {
      const res = G.generateAudioScripts(ctx, art.audioMode || 'voiceover');
      await saveOutputFile('audio', `صوت_${slug}.md`, `# ${ctx.lesson}\n\n## نسخة الإخراج\n${res.directed}\n\n## نسخة TTS\n${res.clean}`, 'text/markdown', false);
    } else if (art.type === 'video-montage') {
      openCanvas('video-montage', art);
      toast('اضغط تسجيل وتصدير داخل مساحة العرض لتنزيل الفيديو.');
    } else if (art.type === 'assessment-and-curriculum') {
      const a = G.generateAssessment(ctx);
      await saveOutputFile('assessments', `اختبار_${slug}.docx`, XML.buildDocxBytes(a.docxSpec), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', true);
      await saveOutputFile('assessments', `اختبار_إلكتروني_${slug}.html`, a.quizHtml, 'text/html', false);
    }
  }

  function updateSendBtnState() {
    const input = $('composerInput');
    const hasVal = input.value.trim().length > 0;
    $('sendBtn').classList.toggle('ready', hasVal);
    document.body.classList.toggle('is-composing', hasVal);
    input.style.overflowY = input.scrollHeight > 112 ? 'auto' : 'hidden';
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

    const historyBefore = chat.messages.slice(0, -1);

    setTimeout(async () => {
      try {
        const parsed = parseTeacherPrompt(text);
        const reply = buildAssistantReply(text, variantOffset);
        let finalText = reply.text;
        let modelUsed = 'المحرك المدمج';
        let switched = false;

        if (aiConfig.provider !== 'builtin') {
          const updateTyping = (statusMsg) => {
            const lbl = $('samaTypingLabel');
            if (lbl) lbl.textContent = statusMsg;
          };
          try {
            const llmRes = await callExternalLlm(text, getContext(), null, updateTyping, parsed, historyBefore);
            if (llmRes && llmRes.text && llmRes.text.trim()) {
              modelUsed = llmRes.modelUsed || aiConfig.model;
              switched = Boolean(llmRes.switched);
              finalText = llmRes.text.trim();
            }
          } catch (err) {
            modelUsed = 'المحرك المدمج (بديل تلقائي)';
            switched = true;
            finalText = reply.text;
          }
        }

        chat.messages.push({
          role: 'sama',
          text: finalText,
          artifacts: reply.artifacts,
          showCapabilityChips: Boolean(reply.showCapabilityChips),
          modelUsed,
          switched,
          time: new Date().toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' })
        });
        saveConversations();
      } finally {
        document.body.classList.remove('mascot-thinking');
        renderChatArea();
      }
    }, 320);
  }

  function sendMessage(rawText) {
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

    if (activeTab !== 'chat') switchAppTab('chat');
    $('composerInput').value = '';
    $('composerInput').style.height = 'auto';
    updateSendBtnState();

    const chat = getActiveChat();
    const nowTime = new Date().toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' });
    if (!chat.messages.length) {
      chat.title = text.slice(0, 38) + (text.length > 38 ? '...' : '');
    }
    chat.messages.push({ role: 'user', text, time: nowTime });
    saveConversations();
    renderSidebarChats();
    renderChatArea();

    runAssistantTurn(chat, text, 0);
  }

  // ==================== TAB 2: STUDIO HUB (أدوات المعلم السريعة) ====================
  const STUDIO_TEMPLATES = [
    { id: 'lesson-planner', icon: SVG_ICONS.fileText, badge: 'Word .docx', title: 'تحضير درس يومي', desc: 'خطة رسمية معتمدة بالأهداف السلوكية وسير الحصة بالدقائق والفروق الفردية.' },
    { id: 'bundle', icon: SVG_ICONS.layers, badge: 'حزمة شاملة', title: 'حزمة درس متكاملة', desc: 'خطة Word + عرض PPTX متحرك + لعبة صفية + اختبار في خطوة واحدة.' },
    { id: 'assessment-and-curriculum', icon: SVG_ICONS.checkSquare, badge: 'Word + HTML5', title: 'بنك أسئلة واختبار', desc: 'اختبار متدرج وفق هرم بلوم مع نموذج الإجابة وتصحيح إلكتروني فوري.' },
    { id: 'animated-pptx', icon: SVG_ICONS.presentation, badge: 'PPTX RTL', title: 'عرض تقديمي متحرك', desc: '7 شرائح عربية احترافية تظهر بالتتابع عند النقر على السبورة الذكية.' },
    { id: 'interactive-activities', icon: SVG_ICONS.gamepad, badge: 'HTML5 أوفلاين', title: 'لعبة صفية تفاعلية', desc: 'عجلة الحظ، صناديق المفاجآت، سباق الفرق، والمطابقة للسبورات الذكية.' },
    { id: 'differentiation', icon: SVG_ICONS.sliders, badge: '3 مسارات', title: 'نشاط فروق فردية', desc: 'ورقة عمل وأنشطة مخصّصة لمسار البداية، الإتقان، ومسار التحدي للمتفوقين.' },
    { id: 'educational-visuals', icon: SVG_ICONS.image, badge: 'PNG عالي الدقة', title: 'إنفوجرافيك وخرائط مفاهيم', desc: 'ملصقات وبطاقات تعليمية عربية نقية جاهزة للطباعة أو العرض.' },
    { id: 'voice-and-songs', icon: SVG_ICONS.music, badge: 'مشكّل + TTS', title: 'نشيد وتعليق صوتي', desc: 'أناشيد تعليمية موزونة وقصص عدنية وتعليق صوتي مشكّل مع استماع فوري.' },
    { id: 'video-montage', icon: SVG_ICONS.film, badge: '8 أساليب + WebM', title: 'مونتاج فيديو تعليمي', desc: 'توليد معاينة وتسجيل فيديو تعليمي بـ 8 أساليب احترافية جاهزة.' }
  ];

  function initStudioHub() {
    const grid = $('studioHubGrid');
    if (!grid) return;
    grid.innerHTML = STUDIO_TEMPLATES.map((t) => `
      <button class="studio-hub-card" type="button" data-studio-tpl="${t.id}">
        <div class="starter-card-top">
          <span class="starter-icon-box">${t.icon}</span>
          <span class="artifact-badge">${t.badge}</span>
        </div>
        <h3>${t.title}</h3>
        <p>${t.desc}</p>
      </button>
    `).join('');

    grid.querySelectorAll('[data-studio-tpl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStudioTemplate = btn.getAttribute('data-studio-tpl');
        const tpl = STUDIO_TEMPLATES.find((x) => x.id === activeStudioTemplate) || STUDIO_TEMPLATES[0];
        const ctx = getContext();
        $('studioSheetTitle').textContent = tpl.title;
        $('qsSubject').value = ctx.subject;
        $('qsGrade').value = ctx.grade;
        $('qsLesson').value = ctx.lesson;
        $('qsNotes').value = ctx.content;
        openSheet('studioQuickSheet');
      });
    });

    $('closeStudioSheetBtn').onclick = () => closeSheet('studioQuickSheet');
    $('cancelStudioSheetBtn').onclick = () => closeSheet('studioQuickSheet');
    $('studioQuickSheet').addEventListener('click', (e) => { if (e.target === $('studioQuickSheet')) closeSheet('studioQuickSheet'); });

    $('runStudioSheetBtn').onclick = async () => {
      const subject = $('qsSubject').value;
      const grade = $('qsGrade').value.trim() || 'الصف الخامس الأساسي';
      const lesson = $('qsLesson').value.trim() || 'درس نموذجي';
      const notes = $('qsNotes').value.trim();
      setContext({
        subject,
        grade,
        lesson,
        content: notes || `المفهوم الأول في ${lesson}: التعريف الأساسي وفق المنهج اليمني (عدن).\nالمفهوم الثاني في ${lesson}: أمثلة تطبيقية من بيئة عدن.\nالمفهوم الثالث في ${lesson}: الاستنتاج والمهارات العملية.`
      });
      const ctx = getContext();
      closeSheet('studioQuickSheet');

      // Save straight to offline IndexedDB Library
      const plan = G.generateLessonPlan(ctx);
      await LibDB.saveItem({
        title: `${lesson} (${(STUDIO_TEMPLATES.find((x) => x.id === activeStudioTemplate) || {}).title || 'درس'})`,
        subject: ctx.subject,
        grade: ctx.grade,
        category: activeStudioTemplate === 'bundle' || activeStudioTemplate === 'differentiation' ? 'lesson-planner' : activeStudioTemplate,
        content: plan.markdown,
        ctx
      });

      if (activeStudioTemplate === 'bundle') {
        switchAppTab('chat');
        sendMessage(`حضّري حزمة درس متكاملة لدرس ${lesson} لمادة ${subject} (${grade})`);
      } else if (activeStudioTemplate === 'differentiation') {
        openCanvas('lesson-planner');
        toast('تم توليد نشاط الفروق الفردية وحفظه في مكتبتي');
      } else {
        openCanvas(activeStudioTemplate);
        toast('تم التوليد والحفظ التلقائي في مكتبتي (أوفلاين)');
      }
    };
  }

  // ==================== TAB 3: OFFLINE LIBRARY (مكتبتي — IndexedDB) ====================
  async function renderOfflineLibrary() {
    const grid = $('offlineLibraryGrid');
    if (!grid) return;
    const all = await LibDB.listItems();

    // Sync grade filter options dynamically
    const gradeSel = $('libGradeFilter');
    const prevGrade = gradeSel.value;
    const uniqueGrades = [...new Set(all.map((x) => x.grade).filter(Boolean))];
    gradeSel.innerHTML = `<option value="">جميع الصفوف</option>` + uniqueGrades.map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('');
    if (uniqueGrades.includes(prevGrade)) gradeSel.value = prevGrade;

    const q = ($('libSearchInput').value || '').trim().toLowerCase();
    const subj = $('libSubjectFilter').value;
    const grd = gradeSel.value;

    const filtered = all.filter((it) => {
      if (subj && it.subject !== subj) return false;
      if (grd && it.grade !== grd) return false;
      if (q && !(String(it.title || '').toLowerCase().includes(q) || String(it.content || '').toLowerCase().includes(q))) return false;
      return true;
    });

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="settings-card" style="grid-column:1/-1;text-align:center;padding:28px 18px;">
          <p style="margin:0;color:var(--text-secondary);">لا توجد دروس محفوظة مطابقة بعد. اضغط <strong>حفظ في مكتبتي</strong> على أي رد أو استخدم <strong>أدوات المعلم السريعة</strong> لحفظ دروسك أوفلاين هنا.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map((it) => `
      <div class="artifact-card">
        <div class="artifact-head">
          <div class="artifact-title">${SVG_ICONS.fileText}<span>${escapeHtml(it.title)}</span></div>
          <span class="artifact-badge">${escapeHtml(it.subject)}</span>
        </div>
        <p class="artifact-desc">${escapeHtml(it.grade)} · ${new Date(it.updatedAt || Date.now()).toLocaleDateString('ar-YE')}</p>
        <div class="artifact-actions">
          <button class="btn btn-primary btn-sm" type="button" data-lib-edit="${it.id}">${SVG_ICONS.edit}<span>معاينة / تعديل</span></button>
          <button class="btn btn-ghost btn-sm" type="button" data-lib-share="${it.id}">${SVG_ICONS.share}<span>مشاركة</span></button>
          <button class="btn btn-ghost btn-sm" type="button" data-lib-del="${it.id}" aria-label="حذف">${SVG_ICONS.trash}</button>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-lib-edit]').forEach((btn) => {
      btn.onclick = () => {
        const found = all.find((x) => x.id === btn.getAttribute('data-lib-edit'));
        if (!found) return;
        editingLibItem = found;
        $('libEditTitleInput').value = found.title || '';
        $('libEditContentInput').value = found.content || '';
        openSheet('libEditSheet');
      };
    });

    grid.querySelectorAll('[data-lib-share]').forEach((btn) => {
      btn.onclick = async () => {
        const found = all.find((x) => x.id === btn.getAttribute('data-lib-share'));
        if (!found) return;
        await Native.shareText({ title: found.title, text: found.content });
        toast('تمت مشاركة المورد التعليمي');
      };
    });

    grid.querySelectorAll('[data-lib-del]').forEach((btn) => {
      btn.onclick = async () => {
        await LibDB.deleteItem(btn.getAttribute('data-lib-del'));
        renderOfflineLibrary();
        toast('تم حذف المورد من المكتبة');
      };
    });
  }

  function initLibraryModule() {
    $('libSearchInput').oninput = renderOfflineLibrary;
    $('libSubjectFilter').onchange = renderOfflineLibrary;
    $('libGradeFilter').onchange = renderOfflineLibrary;

    $('addManualLibBtn').onclick = async () => {
      const ctx = getContext();
      const plan = G.generateLessonPlan(ctx);
      await LibDB.saveItem({
        title: `خطة درس: ${ctx.lesson}`,
        subject: ctx.subject,
        grade: ctx.grade,
        category: 'lesson-planner',
        content: plan.markdown,
        ctx
      });
      renderOfflineLibrary();
      toast(`تم حفظ «${ctx.lesson}» في مكتبتي`);
    };

    $('closeLibEditBtn').onclick = () => closeSheet('libEditSheet');
    $('libEditSheet').addEventListener('click', (e) => { if (e.target === $('libEditSheet')) closeSheet('libEditSheet'); });

    $('libEditSaveBtn').onclick = async () => {
      if (!editingLibItem) return;
      editingLibItem.title = $('libEditTitleInput').value.trim() || editingLibItem.title;
      editingLibItem.content = $('libEditContentInput').value;
      await LibDB.saveItem(editingLibItem);
      closeSheet('libEditSheet');
      renderOfflineLibrary();
      toast('تم حفظ التعديلات محلياً');
    };

    $('libEditShareBtn').onclick = async () => {
      if (!editingLibItem) return;
      await Native.shareText({ title: $('libEditTitleInput').value, text: $('libEditContentInput').value });
      toast('تمت المشاركة');
    };

    $('libEditDocxBtn').onclick = async () => {
      const title = $('libEditTitleInput').value.trim() || 'درس';
      const lines = $('libEditContentInput').value.split(/\r?\n/).filter(Boolean);
      const docxBytes = XML.buildDocxBytes({
        title,
        subtitle: 'مدارس سماء عدن الأهلية النموذجية · المنهج اليمني (عدن)',
        sections: [{ heading: 'المحتوى التعليمي', paragraphs: lines }]
      });
      await saveOutputFile('lessons', `${G.safeSlug(title)}.docx`, docxBytes, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', true);
    };
  }

  // ==================== TAB 4: SETTINGS & JSON BACKUP ====================
  function initSettingsModule() {
    $('openEngineFromSettingsBtn').onclick = () => $('openAiSettingsBtn').click();
    $('quickOfflineSwitchBtn').onclick = () => {
      aiConfig = { provider: 'builtin', apiKey: '', model: '', endpoint: '' };
      saveAiConfig();
      updateEngineStatusPill();
      toast('تم التفعيل على المحرك المدمج (أوفلاين)');
    };
    $('openInstallGuideFromSettingsBtn').onclick = () => openSheet('mobileAppModal');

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

    // Export Full JSON Backup (Chats + IndexedDB Library + Context)
    $('exportBackupJsonBtn').onclick = async () => {
      const library = await LibDB.listItems();
      const backupObj = {
        app: 'Sama AI - Sama Aden Schools',
        version: '2.0.0',
        exportedAt: new Date().toISOString(),
        context: getContext(),
        conversations,
        library
      };
      const jsonStr = JSON.stringify(backupObj, null, 2);
      const stamp = new Date().toISOString().slice(0, 10);
      await saveOutputFile('lessons', `sama-ai-backup-${stamp}.json`, jsonStr, 'application/json', false);
    };

    // Import JSON Backup
    $('importBackupJsonInput').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        if (parsed.context) setContext(parsed.context);
        if (Array.isArray(parsed.conversations) && parsed.conversations.length) {
          conversations = parsed.conversations;
          activeChatId = conversations[0].id;
          saveConversations();
          renderSidebarChats();
          renderChatArea();
        }
        if (Array.isArray(parsed.library)) {
          await LibDB.replaceAllItems(parsed.library);
          renderOfflineLibrary();
        }
        toast('تمت استعادة النسخة الاحتياطية بنجاح!');
      } catch (err) {
        toast('تعذّر قراءة ملف النسخة الاحتياطية — تأكد من أنه ملف JSON سليم.');
      }
      e.target.value = '';
    };
  }

  // ==================== FILE ATTACHMENT & DESKTOP DRAG-AND-DROP ====================
  async function handleAttachedFile(file) {
    if (!file) return;
    const baseName = file.name.replace(/\.[^.]+$/, '');
    if (file.type && file.type.startsWith('image/')) {
      setContext({ lesson: baseName });
      toast(`تم إرفاق الصورة «${file.name}»`);
      sendMessage(`تم إرفاق صورة للدرس «${baseName}» — ساعديني في تحضير شرح مبسط وأسئلة تفاعلية للطلاب حوله`);
      return;
    }
    if (file.name.toLowerCase().endsWith('.pdf')) {
      setContext({ lesson: baseName });
      toast(`تم إرفاق ملف PDF «${file.name}»`);
      sendMessage(`حلّلي درس «${baseName}» المرفق بصيغة PDF وأنشئي خطة درس واختباراً مع نموذج الإجابة`);
      return;
    }
    try {
      const text = await file.text();
      setContext({ lesson: baseName, content: text.trim().slice(0, 1800) });
      toast(`تم إرفاق وتحليل «${file.name}»`);
      sendMessage(`حلّلي محتوى الدرس المرفق «${baseName}» وأنشئي خطة درس وعرضاً متحركاً واختباراً`);
    } catch (e) {
      toast('تعذر قراءة الملف المرفق');
    }
  }

  function initDragAndDrop() {
    const overlay = $('dropOverlay');
    if (!overlay) return;
    let dragCounter = 0;
    window.addEventListener('dragenter', (e) => {
      e.preventDefault();
      dragCounter++;
      overlay.classList.add('active');
    });
    window.addEventListener('dragleave', (e) => {
      e.preventDefault();
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) overlay.classList.remove('active');
    });
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => {
      e.preventDefault();
      dragCounter = 0;
      overlay.classList.remove('active');
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleAttachedFile(f);
    });
  }

  // ==================== CANVAS SIDE DRAWER ====================
  function openCanvas(toolId, artOpts = {}) {
    closeMobileSidebarIfNeeded();
    $('samaShell').classList.add('canvas-open');
    const ctx = getContext();
    const body = $('canvasBody');
    const titleEl = $('canvasTitle');
    if (videoAnimHandle) { cancelAnimationFrame(videoAnimHandle); videoAnimHandle = null; }

    if (toolId === 'lesson-planner') {
      const plan = G.generateLessonPlan(ctx);
      titleEl.innerHTML = `${SVG_ICONS.fileText}<span>خطة الدرس — ${escapeHtml(ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="cvExportDocx">${SVG_ICONS.download}<span>تصدير Word (.docx)</span></button>
          <button class="btn btn-ghost btn-sm" id="cvExportMd"><span>تصدير Markdown</span></button>
          <button class="btn btn-ghost btn-sm" onclick="window.print()">${SVG_ICONS.printer}<span>طباعة / PDF</span></button>
        </div>
        <div class="doc-paper">
          <div class="doc-banner">
            <h3 style="margin:0 0 4px;font-size:1.05rem;">خطة تحضير درس: ${escapeHtml(ctx.lesson)}</h3>
            <small>${escapeHtml(ctx.school)} · ${escapeHtml(ctx.subject)} · ${escapeHtml(ctx.grade)} · ${ctx.duration} دقيقة</small>
          </div>
          <h4 style="color:#163A5F;margin:0 0 6px;">الأهداف السلوكية القابلة للقياس</h4>
          <ul style="margin-top:0;">${plan.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>
          <h4 style="color:#163A5F;margin:10px 0 6px;">سير الدرس بالدقائق</h4>
          <table class="styled-table">
            <thead><tr><th>المرحلة</th><th>دور المعلم</th><th>دور الطالب</th><th>المحتوى</th></tr></thead>
            <tbody>${plan.timeline.map((r) => `<tr><td><strong>${escapeHtml(r[0])}</strong></td><td>${escapeHtml(r[1])}</td><td>${escapeHtml(r[2])}</td><td style="white-space:pre-line;">${escapeHtml(r[3])}</td></tr>`).join('')}</tbody>
          </table>
          <h4 style="color:#163A5F;margin:10px 0 6px;">الفروق الفردية</h4>
          <p style="margin:4px 0;"><strong>مسار البداية:</strong> ${escapeHtml(plan.diff.support)}</p>
          <p style="margin:4px 0;"><strong>مسار الإتقان:</strong> ${escapeHtml(plan.diff.core)}</p>
          <p style="margin:4px 0;"><strong>مسار التحدي:</strong> ${escapeHtml(plan.diff.challenge)}</p>
        </div>
      `;
      $('cvExportDocx').onclick = () => saveOutputFile('lessons', `خطة_${G.safeSlug(ctx.lesson)}.docx`, XML.buildDocxBytes(plan.docxSpec), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', true);
      $('cvExportMd').onclick = () => saveOutputFile('lessons', `خطة_${G.safeSlug(ctx.lesson)}.md`, plan.markdown, 'text/markdown', false);
    } else if (toolId === 'animated-pptx') {
      currentDeck = G.generateSlideDeck(ctx);
      currentSlideIdx = 0;
      revealedCount = 1;
      titleEl.innerHTML = `${SVG_ICONS.presentation}<span>العرض المتحرك PPTX — ${escapeHtml(ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="cvExportPptx">${SVG_ICONS.download}<span>تصدير PowerPoint (.pptx)</span></button>
          <button class="btn btn-ghost btn-sm" id="cvNextClick"><span>النقرة التالية</span></button>
          <button class="btn btn-ghost btn-sm" id="cvRevealAll"><span>إظهار الكل</span></button>
          <button class="btn btn-ghost btn-sm" id="cvResetSlide">${SVG_ICONS.refresh}<span>إعادة</span></button>
        </div>
        <div class="slide-stage" id="cvSlideStage"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <button class="btn btn-ghost btn-sm" id="cvSlidePrev">السابقة</button>
          <span id="cvSlideCounter" dir="ltr" style="font-weight:700;color:var(--accent-navy);">1 / ${currentDeck.slides.length}</span>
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
      $('cvResetSlide').onclick = () => { revealedCount = 0; drawSlide(); };
      $('cvSlidePrev').onclick = () => { if (currentSlideIdx > 0) { currentSlideIdx--; revealedCount = 1; drawSlide(); } };
      $('cvSlideNext').onclick = () => { if (currentSlideIdx < currentDeck.slides.length - 1) { currentSlideIdx++; revealedCount = 1; drawSlide(); } };
      $('cvExportPptx').onclick = () => saveOutputFile('presentations', `عرض_${G.safeSlug(ctx.lesson)}.pptx`, XML.buildPptxBytes(currentDeck), 'application/vnd.openxmlformats-officedocument.presentationml.presentation', true);
    } else if (toolId === 'interactive-activities') {
      const gType = artOpts.gameType || 'wheel';
      titleEl.innerHTML = `${SVG_ICONS.gamepad}<span>الألعاب التفاعلية — ${escapeHtml(ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="cvGameType" class="icon-btn">
            <option value="wheel" ${gType === 'wheel' ? 'selected' : ''}>عجلة الحظ</option>
            <option value="boxes" ${gType === 'boxes' ? 'selected' : ''}>صناديق المفاجآت</option>
            <option value="race" ${gType === 'race' ? 'selected' : ''}>سباق الفرق</option>
            <option value="match" ${gType === 'match' ? 'selected' : ''}>المطابقة والتصنيف</option>
          </select>
          <button class="btn btn-primary btn-sm" id="cvExportGame">${SVG_ICONS.download}<span>تصدير HTML5 للسبورة</span></button>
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
    } else if (toolId === 'educational-visuals') {
      titleEl.innerHTML = `${SVG_ICONS.image}<span>الصور والإنفوجرافيك — ${escapeHtml(ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="cvVisType" class="icon-btn">
            <option value="infographic">إنفوجرافيك الدرس</option>
            <option value="concept-map">خريطة مفاهيم</option>
            <option value="poster">ملصق صفي</option>
            <option value="flashcard">بطاقة بصرية</option>
          </select>
          <button class="btn btn-primary btn-sm" id="cvExportPng">${SVG_ICONS.download}<span>تحميل PNG</span></button>
          <button class="btn btn-ghost btn-sm" id="cvCopyVisPrompt">${SVG_ICONS.copy}<span>نسخ أمر الصور</span></button>
        </div>
        <div class="canvas-media-box"><canvas id="cvVisCanvas" width="1280" height="720"></canvas></div>
        <div class="prompt-code" id="cvVisPrompt"></div>
      `;
      const drawV = () => {
        const { aiPrompt } = G.renderVisualToCanvas($('cvVisCanvas'), ctx, $('cvVisType').value);
        $('cvVisPrompt').textContent = aiPrompt;
      };
      drawV();
      $('cvVisType').onchange = drawV;
      $('cvCopyVisPrompt').onclick = () => navigator.clipboard.writeText($('cvVisPrompt').textContent).then(() => toast('تم نسخ أمر توليد الصورة'));
      $('cvExportPng').onclick = () => {
        const bin = atob($('cvVisCanvas').toDataURL('image/png').split(',')[1]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        saveOutputFile('images', `تصميم_${$('cvVisType').value}_${G.safeSlug(ctx.lesson)}.png`, bytes, 'image/png', true);
      };
    } else if (toolId === 'voice-and-songs') {
      const aMode = artOpts.audioMode || 'voiceover';
      titleEl.innerHTML = `${SVG_ICONS.music}<span>الصوتيات والأناشيد — ${escapeHtml(ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="cvAudioMode" class="icon-btn">
            <option value="voiceover" ${aMode === 'voiceover' ? 'selected' : ''}>تعليق صوتي مشكّل</option>
            <option value="song" ${aMode === 'song' ? 'selected' : ''}>نشيد تعليمي موزون</option>
            <option value="story" ${aMode === 'story' ? 'selected' : ''}>قصة من بيئة عدن</option>
          </select>
          <button class="btn btn-primary btn-sm" id="cvSpeakBtn">${SVG_ICONS.play}<span>استماع</span></button>
          <button class="btn btn-ghost btn-sm" id="cvStopSpeakBtn">${SVG_ICONS.stop}<span>إيقاف</span></button>
          <button class="btn btn-ghost btn-sm" id="cvSaveAudioBtn">${SVG_ICONS.download}<span>حفظ النص</span></button>
        </div>
        <h4 style="margin:4px 0 0;font-size:0.85rem;color:var(--text-secondary);">نسخة الإخراج والأداء الصوتي</h4>
        <div class="prompt-code" id="cvAudioDirected"></div>
        <h4 style="margin:4px 0 0;font-size:0.85rem;color:var(--text-secondary);">النسخة الصافية لمحركات TTS</h4>
        <div class="prompt-code" id="cvAudioClean"></div>
      `;
      const drawA = () => {
        const res = G.generateAudioScripts(ctx, $('cvAudioMode').value);
        $('cvAudioDirected').textContent = res.directed;
        $('cvAudioClean').textContent = res.clean;
        return res;
      };
      drawA();
      $('cvAudioMode').onchange = drawA;
      $('cvSpeakBtn').onclick = () => {
        if (!('speechSynthesis' in window)) return toast('المتصفح لا يدعم النطق الصوتي.');
        window.speechSynthesis.cancel();
        const res = drawA();
        const u = new SpeechSynthesisUtterance(res.clean);
        u.lang = 'ar-SA'; u.rate = res.rate || 1;
        window.speechSynthesis.speak(u);
        toast('جاري تشغيل المعاينة الصوتية...');
      };
      $('cvStopSpeakBtn').onclick = () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };
      $('cvSaveAudioBtn').onclick = () => {
        const res = drawA();
        saveOutputFile('audio', `صوت_${$('cvAudioMode').value}_${G.safeSlug(ctx.lesson)}.md`, `# ${ctx.lesson}\n\n${res.directed}\n\n---\n\n${res.clean}`, 'text/markdown', false);
      };
    } else if (toolId === 'video-montage') {
      titleEl.innerHTML = `${SVG_ICONS.film}<span>مونتاج الفيديو — ${escapeHtml(ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="cvPlayVid">${SVG_ICONS.play}<span>معاينة الحركة</span></button>
          <button class="btn btn-ghost btn-sm" id="cvRecVid">${SVG_ICONS.download}<span>تسجيل وتصدير (.webm)</span></button>
        </div>
        <div class="canvas-media-box"><canvas id="cvVidCanvas" width="960" height="540"></canvas></div>
        <div id="cvVidStatus" style="font-size:0.79rem;color:var(--text-secondary);"></div>
        <h4 style="margin:2px 0 0;font-size:0.84rem;">أساليب المونتاج الجاهزة (8 أساليب)</h4>
        <div class="styles-mini-grid" id="cvVidStyles"></div>
        <div style="background:var(--bg-subtle);padding:12px;border-radius:12px;border:1px solid var(--border-hairline);">
          <strong style="font-size:0.83rem;">محلل أسلوب فيديو مخصص</strong>
          <input type="file" id="cvCustomVid" accept="video/*" style="width:100%;margin-top:8px;" />
          <div id="cvCustomOut" style="font-size:0.79rem;margin-top:6px;"></div>
          <button class="btn btn-primary btn-sm" id="cvSaveCustomStyle" style="display:none;margin-top:8px;">حفظ ملف الأسلوب (.md)</button>
        </div>
      `;
      const renderGrid = () => {
        $('cvVidStyles').innerHTML = G.VIDEO_STYLES.map((st) => `
          <div class="style-chip ${selectedVideoStyle.id === st.id ? 'active' : ''}" data-vs="${st.id}">
            <strong>${st.name}</strong> <span style="color:var(--accent-gold);">(${st.ratio})</span>
            <div class="swatch-row">${st.colors.map((c) => `<span class="swatch" style="background:${c};"></span>`).join('')}</div>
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
        if (!c.captureStream || typeof MediaRecorder === 'undefined') return toast('المتصفح لا يدعم تسجيل WebM.');
        $('cvVidStatus').textContent = 'جاري تسجيل الفيديو التعليمي (7.5 ثوانٍ)...';
        const rec = new MediaRecorder(c.captureStream(30), { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm' });
        const chunks = [];
        rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = async () => {
          const buf = new Uint8Array(await new Blob(chunks, { type: 'video/webm' }).arrayBuffer());
          await saveOutputFile('videos', `${G.safeSlug(ctx.lesson)}_${selectedVideoStyle.id}.webm`, buf, 'video/webm', true);
          $('cvVidStatus').textContent = 'اكتمل تسجيل وتصدير الفيديو بنجاح.';
        };
        rec.start();
        animateVid(7500, () => rec.stop());
      };

      $('cvCustomVid').onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const v = document.createElement('video');
        v.muted = true;
        v.src = URL.createObjectURL(f);
        v.onloadedmetadata = () => {
          const orient = v.videoHeight > v.videoWidth ? '9:16 (عمودي)' : '16:9 (أفقي)';
          $('cvCustomOut').innerHTML = `الأبعاد: <strong>${v.videoWidth}×${v.videoHeight}</strong> (${orient}) · المدة: ${v.duration.toFixed(1)} ثانية`;
          lastCustomStyleReport = {
            fileName: `${G.safeSlug(f.name.replace(/\.[^.]+$/, ''))}_style.md`,
            markdown: `# أسلوب مخصص — ${f.name}\n- الأبعاد: ${v.videoWidth}x${v.videoHeight} (${orient})\n- المدة: ${v.duration.toFixed(1)}s\n`
          };
          $('cvSaveCustomStyle').style.display = 'inline-flex';
          URL.revokeObjectURL(v.src);
        };
      };
      $('cvSaveCustomStyle').onclick = () => {
        if (lastCustomStyleReport) saveOutputFile('custom_video_styles', lastCustomStyleReport.fileName, lastCustomStyleReport.markdown, 'text/markdown', false);
      };
    } else if (toolId === 'assessment-and-curriculum') {
      const a = G.generateAssessment(ctx);
      titleEl.innerHTML = `${SVG_ICONS.checkSquare}<span>الاختبار وتحليل المنهج — ${escapeHtml(ctx.lesson)}</span>`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="cvAssDocx">${SVG_ICONS.download}<span>تصدير Word (.docx)</span></button>
          <button class="btn btn-ghost btn-sm" id="cvAssQuiz"><span>اختبار إلكتروني HTML5</span></button>
          <button class="btn btn-ghost btn-sm" onclick="window.print()">${SVG_ICONS.printer}<span>طباعة</span></button>
        </div>
        <div class="doc-paper">
          <div class="doc-banner">
            <h3 style="margin:0;">الاختبار التقويمي: ${escapeHtml(ctx.lesson)}</h3>
            <small>${escapeHtml(ctx.subject)} · ${escapeHtml(ctx.grade)} · 10 درجات</small>
          </div>
          <p><strong>المفاهيم المستخرجة:</strong> ${a.analysis.concepts.join(' ، ')}</p>
          <table class="styled-table">
            <thead><tr><th>#</th><th>السؤال</th><th>بلوم</th><th>الدرجة</th></tr></thead>
            <tbody>${a.allQs.map((q, i) => `<tr><td>${i + 1}</td><td><strong>${escapeHtml(q.q)}</strong><br>${q.options.map((o, oi) => `(${['أ', 'ب', 'ج'][oi] || oi + 1}) ${escapeHtml(o)}`).join(' | ')}</td><td>${escapeHtml(q.bloom)}</td><td>${q.pts}</td></tr>`).join('')}</tbody>
          </table>
          <h4 style="color:#15803D;margin-bottom:4px;">نموذج الإجابة</h4>
          <ul style="margin-top:0;">${a.allQs.map((q, i) => `<li><strong>س${i + 1}:</strong> ${escapeHtml(q.options[q.correct])} (${q.pts} درجات)</li>`).join('')}</ul>
        </div>
      `;
      $('cvAssDocx').onclick = () => saveOutputFile('assessments', `اختبار_${G.safeSlug(ctx.lesson)}.docx`, XML.buildDocxBytes(a.docxSpec), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', true);
      $('cvAssQuiz').onclick = () => saveOutputFile('assessments', `اختبار_إلكتروني_${G.safeSlug(ctx.lesson)}.html`, a.quizHtml, 'text/html', false);
    }
  }

  // ==================== VOICE WAVEFORM, LIVING MASCOT LISTENING, SLIDING PILLS ====================
  function setListeningState(active) {
    const btn = $('voiceInputBtn');
    const lbl = $('voiceBtnLabel');
    document.body.classList.toggle('mascot-listening', active);
    if (btn) btn.classList.toggle('recording', active);
    if (lbl) lbl.textContent = active ? 'جاري الاستماع...' : 'صوت';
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
      toast('المتصفح لا يدعم الإملاء الصوتي المباشر — يمكنك الكتابة مباشرة.');
      setTimeout(() => setListeningState(false), 2000);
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

  function updateSlidingIndicator() {
    const rail = $('modePills');
    const ind = $('modeSlidingIndicator');
    const activePill = rail?.querySelector('.mode-pill.active');
    if (!rail || !ind || !activePill) return;
    ind.style.width = `${activePill.offsetWidth}px`;
    ind.style.transform = `translateX(${activePill.offsetLeft}px)`;
    ind.style.opacity = '1';
  }

  function updateEngineStatusPill() {
    const lbl = $('engineStatusLabel');
    const summary = $('settingsEngineSummary');
    document.querySelectorAll('.engine-quick-item').forEach((b) => b.classList.remove('active'));

    if (aiConfig.provider === 'builtin') {
      if (lbl) lbl.textContent = 'أوفلاين';
      if (summary) summary.textContent = 'المحرك المدمج الدائم (أوفلاين — دون مفتاح)';
      document.querySelector('[data-quick-engine="builtin"]')?.classList.add('active');
    } else if (aiConfig.provider === 'explabs') {
      const isAuto = !aiConfig.model || aiConfig.model === 'auto-smart';
      if (lbl) lbl.textContent = isAuto ? 'ذكي تلقائي' : aiConfig.model;
      if (summary) summary.textContent = isAuto ? 'Experiential Labs · التوجيه الذكي (7 نماذج)' : `Experiential Labs · ${aiConfig.model}`;
      if (isAuto) document.querySelector('[data-quick-engine="auto-smart"]')?.classList.add('active');
    } else {
      if (lbl) lbl.textContent = aiConfig.model || aiConfig.provider;
      if (summary) summary.textContent = `${aiConfig.provider} · ${aiConfig.model || ''}`;
    }

    const hiddenSel = $('topbarModelSelect');
    if (hiddenSel) {
      hiddenSel.value = aiConfig.provider === 'builtin' ? 'builtin' : (aiConfig.provider === 'explabs' ? (aiConfig.model || 'auto-smart') : 'auto-smart');
    }
  }

  function initAiSettingsModal() {
    loadAiConfig();
    updateEngineStatusPill();

    const modal = $('aiSettingsModal');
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
      $('aiKeyWrap').style.display = def.needsKey ? 'flex' : 'none';
      $('explabsPresetWrap').style.display = p === 'explabs' ? 'flex' : 'none';
      $('aiModelWrap').style.display = (p === 'builtin' || p === 'explabs') ? 'none' : 'flex';
      $('aiEndpointWrap').style.display = p === 'ollama' ? 'flex' : 'none';
      if (resetDefaults) {
        modelInput.value = def.model;
        epInput.value = def.endpoint;
      }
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

    $('openAiSettingsBtn').onclick = () => {
      provSel.value = aiConfig.provider || 'builtin';
      keyInput.value = aiConfig.apiKey || '';
      modelInput.value = aiConfig.model || (PROVIDER_DEFAULTS[provSel.value]?.model || '');
      epInput.value = aiConfig.endpoint || (PROVIDER_DEFAULTS[provSel.value]?.endpoint || '');
      testRes.style.display = 'none';
      syncUi(false);
      updateEngineStatusPill();
      openSheet('aiSettingsModal');
    };

    provSel.onchange = () => syncUi(true);
    $('closeAiSettingsBtn').onclick = () => closeSheet('aiSettingsModal');
    modal.addEventListener('click', (e) => { if (e.target === modal) closeSheet('aiSettingsModal'); });

    $('resetAiSettingsBtn').onclick = () => {
      aiConfig = { provider: 'builtin', apiKey: '', model: '', endpoint: '' };
      saveAiConfig();
      updateEngineStatusPill();
      closeSheet('aiSettingsModal');
      toast('تم التفعيل على المحرك المدمج (أوفلاين)');
    };

    $('testAiConnBtn').onclick = async () => {
      const tmpCfg = {
        provider: provSel.value,
        apiKey: keyInput.value.trim(),
        model: modelInput.value.trim() || (PROVIDER_DEFAULTS[provSel.value]?.model || ''),
        endpoint: epInput.value.trim() || (PROVIDER_DEFAULTS[provSel.value]?.endpoint || '')
      };
      testRes.style.display = 'block';
      if (tmpCfg.provider === 'builtin') {
        testRes.style.background = 'rgba(21,128,61,0.12)';
        testRes.style.color = 'var(--accent-emerald)';
        testRes.textContent = 'المحرك المدمج الدائم جاهز ويعمل دون الحاجة لمفتاح API.';
        return;
      }
      testRes.style.background = 'var(--bg-subtle)';
      testRes.style.color = 'var(--text-secondary)';
      testRes.textContent = 'جاري اختبار الاتصال...';
      try {
        const resObj = await callExternalLlm('قل مرحباً باختصار من سما AI.', getContext(), tmpCfg);
        if (resObj && resObj.text) {
          testRes.style.background = 'rgba(21,128,61,0.12)';
          testRes.style.color = 'var(--accent-emerald)';
          testRes.textContent = `تم الاتصال بنجاح عبر (${resObj.modelUsed}): ` + resObj.text.slice(0, 90);
        } else {
          testRes.style.background = 'var(--accent-gold-soft)';
          testRes.style.color = 'var(--accent-gold)';
          testRes.textContent = 'يرجى إدخال مفتاح API أولاً.';
        }
      } catch (err) {
        testRes.style.background = 'rgba(185,28,28,0.10)';
        testRes.style.color = 'var(--accent-crimson)';
        testRes.textContent = 'تعذّر الاتصال: ' + (err.message || 'تحقق من المفتاح أو الشبكة');
      }
    };

    $('saveAiSettingsBtn').onclick = () => {
      aiConfig = {
        provider: provSel.value,
        apiKey: keyInput.value.trim(),
        model: modelInput.value.trim() || (PROVIDER_DEFAULTS[provSel.value]?.model || ''),
        endpoint: epInput.value.trim() || (PROVIDER_DEFAULTS[provSel.value]?.endpoint || '')
      };
      saveAiConfig();
      updateEngineStatusPill();
      closeSheet('aiSettingsModal');
      toast('تم حفظ إعدادات الذكاء الاصطناعي محلياً');
    };
  }

  function initOtherSheets() {
    const agSheet = $('antigravitySheet');
    $('openAntigravityBridgeBtn').onclick = () => {
      $('agPromptPreview').textContent = G.buildAntigravityPrompt(getContext());
      openSheet('antigravitySheet');
    };
    $('closeAgSheetBtn').onclick = () => closeSheet('antigravitySheet');
    agSheet.addEventListener('click', (e) => { if (e.target === agSheet) closeSheet('antigravitySheet'); });
    $('copyAgPromptBtn').onclick = async () => {
      await Native.shareText({ title: '', text: $('agPromptPreview').textContent });
      if (navigator.clipboard) navigator.clipboard.writeText($('agPromptPreview').textContent).catch(() => {});
      closeSheet('antigravitySheet');
      toast('تم نسخ أمر Antigravity بنجاح');
    };
    $('editCtxFromAgBtn').onclick = () => { closeSheet('antigravitySheet'); $('contextDrawer').classList.add('open'); };

    const mobModal = $('mobileAppModal');
    const pwaBtn = $('installPwaBtn');
    $('openMobileAppBtn').onclick = () => { closeMobileSidebarIfNeeded(); openSheet('mobileAppModal'); };
    $('closeMobileAppBtn').onclick = () => closeSheet('mobileAppModal');
    mobModal.addEventListener('click', (e) => { if (e.target === mobModal) closeSheet('mobileAppModal'); });

    let deferredPrompt = null;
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
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  // ==================== KEYBOARD SHORTCUTS & ELECTRON / ANDROID BACK ====================
  function initShortcutsAndNativeHooks() {
    window.addEventListener('keydown', (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        createNewChat(true);
        $('composerInput').focus();
      } else if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (activeTab === 'library') {
          $('libSearchInput').focus();
        } else {
          $('samaShell').classList.remove('sidebar-collapsed');
          if (window.innerWidth < 1024) $('sidebarBackdrop').classList.add('visible');
          $('chatSearchInput').focus();
        }
      } else if (e.key === 'Escape') {
        closeAllOverlays();
      }
    });

    Native.initKeyboardAndViewport();
    Native.initBackButton(() => {
      if (closeAllOverlays()) return true;
      if (activeTab !== 'chat') { switchAppTab('chat'); return true; }
      return false;
    });

    if (window.SamaElectron && typeof window.SamaElectron.onMenuAction === 'function') {
      window.SamaElectron.onMenuAction((action) => {
        if (action === 'new-chat') createNewChat(true);
        if (action === 'quick-search') {
          $('samaShell').classList.remove('sidebar-collapsed');
          $('chatSearchInput').focus();
        }
        if (action === 'open-settings') switchAppTab('settings');
        if (action === 'toggle-theme') applyTheme(document.body.classList.contains('light-theme'));
      });
    }

    window.addEventListener('online', checkServerHealth);
    window.addEventListener('offline', checkServerHealth);
  }

  // ==================== INIT ====================
  function init() {
    initThemeAndFont();
    initAiSettingsModal();
    initOtherSheets();
    initStudioHub();
    initLibraryModule();
    initSettingsModule();
    initDragAndDrop();
    initShortcutsAndNativeHooks();
    restoreContext();
    loadConversations();

    if (window.innerWidth < 1024) $('samaShell').classList.add('sidebar-collapsed');

    renderSidebarChats();
    renderChatArea();

    const sel = $('samplePresetSelect');
    G.SAMPLE_LESSONS.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.label;
      sel.appendChild(opt);
    });
    sel.onchange = () => {
      const hit = G.SAMPLE_LESSONS.find((s) => s.id === sel.value);
      if (hit) { setContext(hit); toast(`تم ضبط بطاقة الدرس: ${hit.lesson}`); }
    };

    ['ctxSchool', 'ctxStage', 'ctxGrade', 'ctxSubject', 'ctxUnit', 'ctxLesson', 'ctxDuration', 'ctxAdenContext', 'ctxContent'].forEach((id) => {
      $(id).addEventListener('input', saveContext);
      $(id).addEventListener('change', saveContext);
    });

    document.querySelectorAll('[data-app-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchAppTab(btn.getAttribute('data-app-tab')));
    });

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
    $('toggleContextBtn').onclick = () => $('contextDrawer').classList.toggle('open');
    $('toggleThemeBtn').onclick = () => {
      const nextDark = document.body.classList.contains('light-theme');
      applyTheme(nextDark);
      toast(nextDark ? 'الوضع الياقوتي الزجاجي (Sapphire Glass)' : 'الوضع النهاري العاجي (Warm Alabaster)');
    };
    $('toggleSmartboardBtn').onclick = () => {
      document.body.classList.toggle('smartboard-mode');
      syncSettingsControls();
      closeMobileSidebarIfNeeded();
      toast('تم تبديل وضع السبورة الذكية');
    };

    $('newChatBtn').onclick = () => {
      createNewChat(true);
      $('samaShell').classList.remove('canvas-open');
      $('chatScroll').scrollTop = 0;
    };

    document.querySelectorAll('.mode-pill[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMode = btn.getAttribute('data-mode');
        document.querySelectorAll('.mode-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        btn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
        requestAnimationFrame(updateSlidingIndicator);
      });
    });

    requestAnimationFrame(() => {
      updateSlidingIndicator();
      setTimeout(updateSlidingIndicator, 250);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateSlidingIndicator);
    window.addEventListener('resize', updateSlidingIndicator);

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
