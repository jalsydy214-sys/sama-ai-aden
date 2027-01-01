/**
 * سما AI (Sama AI) — Gemini-style 3D Conversational Teacher Assistant Controller
 * Features: Multi-conversation history, Arabic NLP intent parser, inline 3D artifact cards,
 * Gemini Canvas side drawer for all 7 studios, real DOCX/PPTX/HTML/PNG/WebM exporters.
 */
(function () {
  const G = window.TeacherGenerators;
  const XML = window.OpenXmlBuilder;

  const STORAGE_CHATS = 'sama_ai_conversations_v1';
  const STORAGE_CTX = 'sama_ai_ctx_v1';
  const STORAGE_AI = 'sama_ai_provider_v1';

  const EXPLABS_MODELS = ['gemini-4-argon', 'gpt-6.2-sol', 'gemini-3.8-flash', 'gpt-6-luna', 'claude-opus-5.5', 'kimi-k3.1-pro', 'minimax-m3-batch'];
  const MODEL_COOLDOWN_MS = 180000; // 3-minute cooldown for failed/busy models
  const modelCooldownUntil = {};

  const PROVIDER_DEFAULTS = {
    explabs: {
      model: 'auto-smart',
      endpoint: 'https://api.experientiallabs.ai/v1/chat/completions',
      needsKey: true,
      help: 'الوضع الذكي التلقائي عبر Experiential Labs: تختار سما AI أفضل نموذج من بين الـ 7 نماذج حسب نوع طلبك، وتنتقل خلال ثوانٍ للنموذج التالي عند توقف أي نموذج.'
    },
    builtin: {
      model: '',
      endpoint: '',
      needsKey: false,
      help: 'يعمل المحرك المدمج محلياً ودون إنترنت أو مفاتيح API ولا يتوقف أبداً — مثالي للاستخدام اليومي داخل الصف.'
    },
    openrouter: {
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      needsKey: true,
      help: 'احصل على مفتاح مجاني من openrouter.ai/keys لتشغيل نماذج مفتوحة المصدر مجانية مثل Llama 3.3 وGemma 3 وQwen.'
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
      help: 'احصل على مفتاح Groq المجاني من console.groq.com/keys لتشغيل نماذج Llama مفتوحة المصدر بسرعة فائقة.'
    },
    ollama: {
      model: 'qwen2.5:7b',
      endpoint: 'http://localhost:11434/v1/chat/completions',
      needsKey: false,
      help: 'اتصل بخادم Ollama أو LM Studio المحلي على جهاز المدرسة — مفتوح المصدر ومجاني 100% دون أي مفتاح.'
    }
  };

  let aiConfig = { provider: 'builtin', apiKey: '', model: '', endpoint: '' };

  function loadAiConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_AI);
      if (raw) aiConfig = Object.assign({ provider: 'builtin', apiKey: '', model: '', endpoint: '' }, JSON.parse(raw));
    } catch (e) {}
  }

  function saveAiConfig() {
    try { localStorage.setItem(STORAGE_AI, JSON.stringify(aiConfig)); } catch (e) {}
  }

  // Smart Task-Aware Model Router: chooses best model order per teacher intent + skips cooled-down models first
  function getSmartModelOrder(promptText, parsed, preferredModel) {
    const t = String(promptText || '');
    const tools = parsed?.tools || [];
    let ranked;

    if (preferredModel && preferredModel !== 'auto-smart' && EXPLABS_MODELS.includes(preferredModel)) {
      ranked = [preferredModel, ...EXPLABS_MODELS.filter((m) => m !== preferredModel)];
    } else if (tools.length >= 3 || t.length > 260 || /حزمة|متكامل|شامل|حلل|لخص|كتاب|وحدة/.test(t)) {
      // Full lesson bundle or long curriculum synthesis
      ranked = ['gemini-4-argon', 'kimi-k3.1-pro', 'minimax-m3-batch', 'claude-opus-5.5', 'gpt-6.2-sol', 'gpt-6-luna', 'gemini-3.8-flash'];
    } else if (tools.includes('assessment-and-curriculum') || /رياضيات|فيزياء|كيمياء|معادلة|قانون|مسألة|نسبة|كسور|اختبار|امتحان|أسئلة|حساب/.test(t)) {
      // STEM / math / logic / assessments
      ranked = ['gpt-6.2-sol', 'gemini-4-argon', 'kimi-k3.1-pro', 'claude-opus-5.5', 'gpt-6-luna', 'gemini-3.8-flash', 'minimax-m3-batch'];
    } else if (tools.includes('lesson-planner') || tools.includes('voice-and-songs') || /خطة|تحضير|نشيد|أنشودة|قصة|عربي|نحو|إملاء|بلاغة|إسلامية|تعبير/.test(t)) {
      // Pedagogical Arabic writing, lesson plans, songs, stories
      ranked = ['claude-opus-5.5', 'gemini-4-argon', 'gpt-6.2-sol', 'gpt-6-luna', 'kimi-k3.1-pro', 'gemini-3.8-flash', 'minimax-m3-batch'];
    } else {
      // Fast natural teacher Q&A, classroom games, slides, quick tweaks
      ranked = ['gemini-3.8-flash', 'gemini-4-argon', 'gpt-6-luna', 'minimax-m3-batch', 'gpt-6.2-sol', 'claude-opus-5.5', 'kimi-k3.1-pro'];
    }

    const now = Date.now();
    const healthy = ranked.filter((m) => (modelCooldownUntil[m] || 0) <= now);
    const cooling = ranked.filter((m) => (modelCooldownUntil[m] || 0) > now);
    return [...healthy, ...cooling];
  }

  async function fetchWithTimeout(url, options, timeoutMs = 12000) {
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
    if (!cfg || cfg.provider === 'builtin') return null;
    if (PROVIDER_DEFAULTS[cfg.provider]?.needsKey && !cfg.apiKey && !(serverOnline && cfg.provider === 'explabs')) return null;

    const systemPrompt = `أنت سما AI، المساعدة الذكية الشاملة لمدارس سماء عدن الأهلية النموذجية وفق المنهج اليمني المعتمد في عدن.
افهم كلام المعلم بسلاسة سواء كتب بالفصحى أو باللهجة اليمنية اليومية، وأجب بأسلوب واضح ومرتب ومباشر ومفيد للتنفيذ الفوري داخل الصف، مع ربط الأمثلة ببيئة عدن واليمن ومراعاة المرحلة (${ctx.grade}) والفروق الفردية.
بيانات الدرس النشط: المادة (${ctx.subject})، الصف (${ctx.grade})، الوحدة (${ctx.unit})، الدرس (${ctx.lesson})، الربط البيئي (${ctx.adenContext}).`;

    // Build compact multi-turn history so follow-up questions feel natural like Gemini
    const recentHistory = (historyMsgs || []).slice(-6).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: String(m.text || '').slice(0, 700)
    }));
    const fullMessages = [
      { role: 'system', content: systemPrompt },
      ...recentHistory,
      { role: 'user', content: promptText }
    ];

    const invokeOpenAiCompat = async (modelToUse) => {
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
        body: JSON.stringify({
          model: modelToUse,
          messages: fullMessages,
          temperature: 0.7
        })
      }, 12000);
      if (!res.ok) throw new Error(`${cfg.provider} (${modelToUse}) HTTP ${res.status}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || null;
    };

    if (cfg.provider === 'gemini') {
      const model = cfg.model || 'gemini-2.5-flash';
      if (onStatus) onStatus(`✨ جاري الرد عبر ${model}...`);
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

    // Ultra-fast Smart Auto-Routing + Failover across all 7 Experiential Labs models
    if (cfg.provider === 'explabs') {
      const candidates = getSmartModelOrder(promptText, parsed, cfg.model);
      let lastErr = null;
      for (let i = 0; i < candidates.length; i++) {
        const m = candidates[i];
        if (onStatus) {
          onStatus(i === 0
            ? `✨ سما AI اختارت أفضل نموذج لطلبك: ${m}...`
            : `⚡ انتقال سريع وتلقائي إلى ${m}...`);
        }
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
    if (onStatus) onStatus(`✨ جاري الاتصال بـ ${fallbackModel}...`);
    const out = await invokeOpenAiCompat(fallbackModel);
    return out ? { text: out, modelUsed: fallbackModel, switched: false } : null;
  }

  let serverOnline = false;
  let conversations = [];
  let activeChatId = null;
  let activeMode = 'auto';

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
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function escapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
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

  // ==================== FILE SAVE & DOWNLOAD ====================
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
    const blob = isBinary
      ? new Blob([content], { type: mimeType })
      : new Blob([content], { type: mimeType + ';charset=utf-8' });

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
            content: isBinary ? XML.bytesToBase64(content) : content
          })
        });
        const data = await resp.json();
        if (data && data.ok) savedOnServer = true;
      } catch (e) {}
    }

    if (window.SamaAndroidBridge && typeof window.SamaAndroidBridge.saveFileBase64 === 'function') {
      const b64 = isBinary
        ? XML.bytesToBase64(content)
        : XML.bytesToBase64(new TextEncoder().encode(content));
      window.SamaAndroidBridge.saveFileBase64(fileName, mimeType, b64);
      return;
    }

    triggerDownload(blob, fileName);
    toast(savedOnServer
      ? `✅ تم الحفظ في outputs/${category}/${fileName}`
      : `📥 تم تنزيل ${fileName} بنجاح`);
  }

  async function checkServerHealth() {
    try {
      const r = await fetch('/api/health');
      const data = await r.json();
      if (data && data.ok) {
        serverOnline = true;
        $('serverDot').classList.add('online');
        $('serverText').textContent = 'سما AI متصلة بالخادم المحلي (حفظ تلقائي)';
        return;
      }
    } catch (e) {}
    serverOnline = false;
    $('serverText').textContent = 'وضع المتصفح المستقل (يعمل دون إنترنت)';
  }

  // ==================== CONVERSATION STORE ====================
  function loadConversations() {
    try {
      const raw = localStorage.getItem(STORAGE_CHATS);
      conversations = raw ? JSON.parse(raw) : [];
    } catch (e) { conversations = []; }
    if (!conversations.length) {
      createNewChat(false);
    } else {
      activeChatId = conversations[0].id;
    }
  }

  function saveConversations() {
    try { localStorage.setItem(STORAGE_CHATS, JSON.stringify(conversations.slice(0, 30))); } catch (e) {}
  }

  function getActiveChat() {
    return conversations.find((c) => c.id === activeChatId) || conversations[0];
  }

  function createNewChat(render = true) {
    const chat = {
      id: 'chat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      title: 'محادثة جديدة مع سما AI',
      createdAt: new Date().toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' }),
      messages: []
    };
    conversations.unshift(chat);
    activeChatId = chat.id;
    saveConversations();
    if (render) {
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

  function renderSidebarChats() {
    $('chatCountBadge').textContent = String(conversations.length);
    $('chatsList').innerHTML = conversations.map((c) => `
      <div class="chat-item ${c.id === activeChatId ? 'active' : ''}" data-chat-id="${c.id}">
        <span class="chat-item-title">💬 ${escapeHtml(c.title)}</span>
        <button class="chat-del-btn" data-del-chat="${c.id}" title="حذف المحادثة">🗑️</button>
      </div>
    `).join('');

    document.querySelectorAll('.chat-item[data-chat-id]').forEach((el) => {
      el.addEventListener('click', () => {
        activeChatId = el.getAttribute('data-chat-id');
        renderSidebarChats();
        renderChatArea();
      });
    });
    document.querySelectorAll('.chat-del-btn[data-del-chat]').forEach((btn) => {
      btn.addEventListener('click', (e) => deleteChat(btn.getAttribute('data-del-chat'), e));
    });
  }

  // ==================== SMART ARABIC INTENT PARSER ====================
  function parseTeacherPrompt(text) {
    const t = text.trim();
    const ctxPatch = {};

    // Check matching sample lesson first for rich curriculum data
    const sampleHit = G.SAMPLE_LESSONS.find((s) =>
      t.includes(s.lesson) ||
      (s.id === 'water-cycle' && /دورة\s*الماء/.test(t)) ||
      (s.id === 'arabic-nominal' && /الجملة\s*الاسمية|المبتدأ\s*والخبر/.test(t)) ||
      (s.id === 'islamic-honesty' && /الصدق|الأمانة/.test(t)) ||
      (s.id === 'math-fractions' && /النسبة|التناسب/.test(t)) ||
      (s.id === 'physics-ohm' && /أوم|المقاومة\s*الكهربائية/.test(t))
    );
    if (sampleHit) {
      Object.assign(ctxPatch, {
        stage: sampleHit.stage, grade: sampleHit.grade, subject: sampleHit.subject,
        unit: sampleHit.unit, lesson: sampleHit.lesson, duration: sampleHit.duration,
        adenContext: sampleHit.adenContext, content: sampleHit.content
      });
    } else {
      // Detect stage & grade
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

      // Detect subject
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

      // Detect custom lesson title (supports both formal Arabic & natural Yemeni teacher phrasing)
      const lessonMatch = t.match(/(?:لدرس|درس|بعنوان|موضوع|عن|حول)\s*[«"']?([^،.\n]+?)(?:[»"']|\s+(?:للصف|الصف|في\s+مادة|مع|وأنشئ|وصمم|وحضّر|بسرعة|للعيال|للطلاب|$))/);
      if (lessonMatch && lessonMatch[1] && lessonMatch[1].trim().length >= 3 && !/^(هذا|الدرس|نفس|فوق|الماضي|الفروق|الطلاب)/.test(lessonMatch[1].trim())) {
        const title = lessonMatch[1].trim();
        ctxPatch.lesson = title;
        ctxPatch.content = `المفهوم الأول في ${title}: تعريف الفكرة الأساسية وأهميتها وفق المنهج اليمني (عدن).\nالمفهوم الثاني في ${title}: أمثلة تطبيقية واضحة من حياة الطالب اليومية.\nالمفهوم الثالث في ${title}: الربط العملي بالبيئة المحلية في عدن واليمن.\nالخلاصة والتطبيق: مهارات التفكير الناقد والاستنتاج في ${title}.`;
      }
    }

    if (Object.keys(ctxPatch).length) setContext(ctxPatch);

    // Detect requested artifacts (handles natural dialect + formal Arabic)
    let tools = [];
    if (activeMode !== 'auto') {
      if (activeMode === 'bundle') tools = ['lesson-planner', 'animated-pptx', 'interactive-activities', 'assessment-and-curriculum'];
      else tools = [activeMode];
    } else {
      if (/حزمة|متكاملة|كامل|شامل|كل\s*الأدوات|كل\s*شي/.test(t)) {
        tools = ['lesson-planner', 'animated-pptx', 'interactive-activities', 'educational-visuals', 'assessment-and-curriculum'];
      } else {
        if (/خطة|تحضير|حضّر|حضر|وورد|word|docx/i.test(t)) tools.push('lesson-planner');
        if (/عرض|بوربوينت|باوربوينت|شرائح|سلايد|pptx|تقديمي/i.test(t)) tools.push('animated-pptx');
        if (/لعبة|لعب|نشاط|أنشطة|عجلة|صناديق|سباق|مطابقة|تفاعلي|مسابقة/i.test(t)) tools.push('interactive-activities');
        if (/صورة|إنفوجرافيك|انفوجرافيك|خريطة\s*مفاهيم|خريطة\s*ذهنية|ملصق|بطاقة|بوستر/i.test(t)) tools.push('educational-visuals');
        if (/صوت|تعليق|نشيد|أنشودة|أغنية|قصة|حكاية|tts/i.test(t)) tools.push('voice-and-songs');
        if (/فيديو|مونتاج|ريلز|شورتس|سبورة\s*بيضاء|مقطع/i.test(t)) tools.push('video-montage');
        if (/اختبار|ورقة\s*عمل|أسئلة|اسئلة|تقويم|امتحان|تحليل|مع\s*الحل|بالحل|نموذج\s*إجابة/i.test(t)) tools.push('assessment-and-curriculum');
      }
    }

    // Detect preferred game subtype
    let gameType = 'wheel';
    if (/صناديق|مفاجآت/.test(t)) gameType = 'boxes';
    else if (/سباق|فرق|تحدي/.test(t)) gameType = 'race';
    else if (/مطابقة|تصنيف|بطاقات/.test(t)) gameType = 'match';

    // Detect preferred audio subtype
    let audioMode = 'voiceover';
    if (/نشيد|أغنية|أنشودة/.test(t)) audioMode = 'song';
    else if (/قصة|حكاية/.test(t)) audioMode = 'story';

    // Greeting / advice check if no specific tool keywords matched
    const isGeneralChat = tools.length === 0 && /^(مرحبا|أهلا|السلام|هلا|كيف|ما هو|من أنت|ساعدني|شكراً|شكرا)/.test(t);
    if (!tools.length && !isGeneralChat) {
      // Default to smart duo: lesson plan + interactive PPTX + game
      tools = ['lesson-planner', 'animated-pptx', 'interactive-activities'];
    }

    return { tools, gameType, audioMode, isGeneralChat, ctx: getContext() };
  }

  function buildAssistantReply(promptText) {
    const parsed = parseTeacherPrompt(promptText);
    const ctx = parsed.ctx;
    const stage = G.AGE_STAGES[ctx.stage] || G.AGE_STAGES.upper;

    if (parsed.isGeneralChat) {
      return {
        text: `أهلاً بك يا أستاذ! 🌟 أنا **سما AI**، مساعدتك الذكية المتخصصة في **المنهج اليمني المعتمد في عدن**.\n\nيمكنني مساعدتك فوراً عبر المحادثة في إعداد:\n• **خطط الدروس الرسمية (Word .docx)** بالأهداف السلوكية والفروق الفردية.\n• **عروض PowerPoint (.pptx) متحركة بالتتابع** باللغة العربية (RTL).\n• **ألعاب صفية تفاعلية HTML5** تعمل دون إنترنت على السبورات الذكية.\n• **إنفوجرافيك وخرائط مفاهيم، أناشيد وتعليقات صوتية، مونتاج فيديو بـ 8 أساليب، واختبارات مع نماذج الإجابة.**\n\nاكتب لي فقط: *«حضّري درس [اسم الدرس] للصف [الصف]»* أو اختر إحدى البطاقات السريعة!`,
        artifacts: [
          { type: 'lesson-planner', ctx },
          { type: 'animated-pptx', ctx },
          { type: 'interactive-activities', ctx, gameType: 'wheel' }
        ]
      };
    }

    const toolLabels = {
      'lesson-planner': 'خطة الدرس الرسمية (Word)',
      'animated-pptx': 'العرض التقديمي المتحرك (PPTX)',
      'interactive-activities': 'اللعبة التفاعلية الصفية (HTML5)',
      'educational-visuals': 'التصميم البصري والإنفوجرافيك (PNG)',
      'voice-and-songs': 'النص الصوتي / النشيد التعليمي',
      'video-montage': 'فيديو الدرس التعليمي (8 أساليب)',
      'assessment-and-curriculum': 'الاختبار وورقة العمل (Word + HTML5)'
    };

    const listText = parsed.tools.map((k) => `✓ ${toolLabels[k]}`).join('\n');
    const replyText = `بكل سرور يا أستاذ! ✨ جهّزتُ لك محتوى درس **«${ctx.lesson}»** (${ctx.subject} — ${ctx.grade}) وفق **المنهج اليمني (عدن)** وبما يناسب **${stage.label}** مع الربط ببيئتنا في **(${ctx.adenContext})**:\n\n${listText}\n\nيمكنك النقر على **«فتح في مساحة العرض»** لمعاينة وتخصيص أي أداة مباشرة بجانب المحادثة، أو **التصدير والحفظ الفوري** داخل مجلد \`outputs/\`:`;

    const artifacts = parsed.tools.map((type) => ({
      type,
      ctx: { ...ctx },
      gameType: parsed.gameType,
      audioMode: parsed.audioMode
    }));

    return { text: replyText, artifacts };
  }

  // ==================== RENDERING CHAT UI ====================
  function renderWelcomeHero() {
    const container = $('chatContainer');
    container.innerHTML = `
      <div class="welcome-hero">
        <div class="sama-3d-stage" id="sama3dStage">
          <div class="sama-3d-rig" id="sama3dRig">
            <div class="sama-ring r1"></div>
            <div class="sama-ring r2"></div>
            <div class="sama-ring r3"></div>
            <div class="sama-3d-pedestal">
              <img src="assets/school-logo.png" alt="شعار مدارس سماء عدن الأهلية النموذجية" class="sama-3d-logo-img" />
            </div>
          </div>
        </div>
        <div class="school-ribbon">🏫 مدارس سماء عدن الأهلية النموذجية • المنهج اليمني (عدن)</div>
        <h2 class="hero-heading">أهلاً بك يا أستاذ <span style="-webkit-text-fill-color:initial;color:initial;">👋</span> أنا سما AI</h2>
        <p class="hero-sub">المساعد الذكي ثلاثي الأبعاد لمدارس سماء عدن الأهلية النموذجية — اطلب أي درس، عرض PPTX متحرك، لعبة سبورة ذكية، إنفوجرافيك، نشيد، فيديو، أو اختبار عبر المحادثة مباشرة.</p>

        <div class="prompt-cards-3d">
          <button class="card-3d" data-starter="حضّري لي حزمة درس متكاملة لدرس دورة الماء في الطبيعة للصف الخامس الأساسي مع خطة Word وعرض PPTX متحرك ولعبة عجلة الحظ واختبار">
            <div class="card-3d-icon">⚡</div>
            <h3>حزمة درس متكاملة</h3>
            <p>دورة الماء في الطبيعة (علوم — خامس): خطة + PPTX متحرك + لعبة + اختبار</p>
          </button>
          <button class="card-3d" data-starter="أنشئي عرض بوربوينت PPTX متحرك بالتتابع لدرس الجملة الاسمية المبتدأ والخبر للصف الرابع مع إنفوجرافيك">
            <div class="card-3d-icon">📊</div>
            <h3>عرض PowerPoint متحرك</h3>
            <p>الجملة الاسمية (عربي — رابع): شرائح عربية RTL تظهر بالتتابع عند النقر</p>
          </button>
          <button class="card-3d" data-starter="صمّمي لعبة صناديق المفاجآت HTML5 ونشيد تعليمي لدرس الصدق والأمانة للصف الثاني الأساسي">
            <div class="card-3d-icon">🎮</div>
            <h3>لعبة للسبورة الذكية ونشيد</h3>
            <p>الصدق والأمانة (إسلامية — ثاني): لعبة بـ 3 مستويات + نشيد مشكّل</p>
          </button>
          <button class="card-3d" data-starter="جهّزي فيديو تعليمي واختبار مع نموذج الإجابة لدرس قانون أوم والمقاومة الكهربائية للصف الثاني الثانوي">
            <div class="card-3d-icon">🎬</div>
            <h3>فيديو تعليمي واختبار وزاري</h3>
            <p>قانون أوم (فيزياء — ثاني ثانوي): مونتاج بـ 8 أساليب + اختبار ذاتي التصحيح</p>
          </button>
        </div>
      </div>
    `;

    // Interactive 3D Mouse Parallax on the Sama Orb
    const stage = $('sama3dStage');
    const rig = $('sama3dRig');
    if (stage && rig) {
      stage.addEventListener('mousemove', (e) => {
        const r = stage.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 34;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * -34;
        rig.style.animation = 'none';
        rig.style.transform = `rotateX(${dy}deg) rotateY(${dx}deg) scale(1.04)`;
      });
      stage.addEventListener('mouseleave', () => {
        rig.style.transform = '';
        rig.style.animation = 'rigHover 6s ease-in-out infinite';
      });
    }

    document.querySelectorAll('.card-3d[data-starter]').forEach((btn) => {
      btn.addEventListener('click', () => sendMessage(btn.getAttribute('data-starter')));
    });
  }

  function artifactMeta(type) {
    const map = {
      'lesson-planner': { icon: '📋', title: 'خطة تحضير الدرس', badge: 'Word .docx', desc: 'أهداف سلوكية، جدول بالدقائق، وفروق فردية' },
      'animated-pptx': { icon: '📊', title: 'العرض التقديمي المتحرك', badge: 'PPTX RTL', desc: '7 شرائح متنوعة بحركة دخول عند النقر' },
      'interactive-activities': { icon: '🎮', title: 'اللعبة الصفية التفاعلية', badge: 'HTML5', desc: '3 مستويات تمايز + أصوات + وضع السبورة' },
      'educational-visuals': { icon: '🎨', title: 'الإنفوجرافيك والوسيلة البصرية', badge: 'PNG عالي الدقة', desc: 'تصميم عربي نقي + أمر صور ذكاء اصطناعي' },
      'voice-and-songs': { icon: '🎙️', title: 'التعليق الصوتي والنشيد', badge: 'TTS مشكّل', desc: 'نسخة إخراج + نسخة صافية + استماع فوري' },
      'video-montage': { icon: '🎬', title: 'استوديو مونتاج الفيديو', badge: '8 أساليب + WebM', desc: 'معاينة متحركة + تسجيل + محلل فيديو مخصص' },
      'assessment-and-curriculum': { icon: '📝', title: 'الاختبار وتحليل المنهج', badge: 'Word + HTML5', desc: 'نسخة الطالب + نموذج الإجابة + تصحيح تلقائي' }
    };
    return map[type] || { icon: '✦', title: 'أداة تعليمية', badge: 'سما AI', desc: '' };
  }

  function formatRichText(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(56,189,248,0.16);padding:2px 6px;border-radius:6px;">$1</code>')
      .replace(/\n/g, '<br>');
  }

  function renderChatArea() {
    const chat = getActiveChat();
    const container = $('chatContainer');
    if (!chat || !chat.messages.length) {
      renderWelcomeHero();
      return;
    }

    container.innerHTML = chat.messages.map((m, mIdx) => {
      if (m.role === 'user') {
        return `
          <div class="msg-row user">
            <div class="msg-avatar user">أ</div>
            <div class="msg-bubble">
              <div class="msg-sender">أنت (المعلم) • ${m.time || ''}</div>
              <div>${formatRichText(m.text)}</div>
            </div>
          </div>
        `;
      }
      const artifactsHtml = (m.artifacts && m.artifacts.length)
        ? `<div class="artifact-grid">${m.artifacts.map((art, aIdx) => {
            const meta = artifactMeta(art.type);
            return `
              <div class="artifact-card-3d">
                <div class="artifact-head">
                  <div class="artifact-title"><span>${meta.icon}</span><span>${meta.title}</span></div>
                  <span class="artifact-badge">${meta.badge}</span>
                </div>
                <p class="artifact-desc">${meta.desc} — <strong>${escapeHtml(art.ctx.lesson)}</strong></p>
                <div class="artifact-actions">
                  <button class="btn btn-primary btn-sm" data-open-art="${mIdx}:${aIdx}">👁️ فتح في مساحة العرض</button>
                  <button class="btn btn-emerald btn-sm" data-export-art="${mIdx}:${aIdx}">📥 تصدير فوري</button>
                </div>
              </div>
            `;
          }).join('')}</div>`
        : '';

      const modelPillHtml = m.modelUsed
        ? `<span class="model-used-pill">${m.switched ? '⚡ ' : '✦ '}${escapeHtml(m.modelUsed)}</span>`
        : '';

      // Smart 1-click follow-up suggestions based on what hasn't been generated in this message
      const existingTypes = new Set((m.artifacts || []).map((a) => a.type));
      const allFollowups = [
        { type: 'animated-pptx', label: '📊 أضف عرض PPTX متحرك', prompt: 'الآن أنشئي عرض PowerPoint متحرك بالتتابع لنفس الدرس' },
        { type: 'interactive-activities', label: '🎮 صمّم لعبة للصف', prompt: 'الآن صمّمي لعبة عجلة الحظ التفاعلية لنفس الدرس بـ 3 مستويات' },
        { type: 'assessment-and-curriculum', label: '📝 أنشئ اختباراً مع الحل', prompt: 'الآن أنشئ اختباراً وورقة عمل مع نموذج الإجابة لنفس الدرس' },
        { type: 'voice-and-songs', label: '🎵 حوّله لنشيد تعليمي', prompt: 'الآن ألّفي نشيداً تعليمياً موزوناً وتعليقاً صوتياً لنفس الدرس' },
        { type: 'video-montage', label: '🎬 أنشئ فيديو شرح', prompt: 'الآن جهّزي فيديو شرح تعليمي لنفس الدرس' }
      ].filter((f) => !existingTypes.has(f.type)).slice(0, 3);

      const followupsHtml = (mIdx === chat.messages.length - 1 && allFollowups.length)
        ? `<div class="followup-chips">${allFollowups.map((f) => `<button class="followup-chip" data-followup="${escapeHtml(f.prompt)}">${f.label}</button>`).join('')}</div>`
        : '';

      return `
        <div class="msg-row sama">
          <div class="msg-avatar sama"><img src="assets/school-logo.png" alt="سما AI" /></div>
          <div class="msg-bubble">
            <div class="msg-sender"><span>✦ سما AI</span>${modelPillHtml}<span style="color:var(--text-muted);font-weight:600;">• ${m.time || ''}</span></div>
            <div>${formatRichText(m.text)}</div>
            ${artifactsHtml}
            ${followupsHtml}
          </div>
        </div>
      `;
    }).join('');

    // Wire inline artifact buttons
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

    container.querySelectorAll('[data-followup]').forEach((btn) => {
      btn.addEventListener('click', () => sendMessage(btn.getAttribute('data-followup')));
    });

    $('chatScroll').scrollTop = $('chatScroll').scrollHeight;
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
      toast('🎬 افتح زر «تسجيل وتصدير فيديو» داخل مساحة العرض لتصدير ملف WebM');
    } else if (art.type === 'assessment-and-curriculum') {
      const a = G.generateAssessment(ctx);
      await saveOutputFile('assessments', `اختبار_${slug}.docx`, XML.buildDocxBytes(a.docxSpec), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', true);
      await saveOutputFile('assessments', `اختبار_إلكتروني_${slug}.html`, a.quizHtml, 'text/html', false);
    }
  }

  function sendMessage(rawText) {
    const text = (rawText != null ? rawText : $('composerInput').value).trim();
    if (!text) return;
    $('composerInput').value = '';
    $('composerInput').style.height = 'auto';

    const chat = getActiveChat();
    const nowTime = new Date().toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' });
    if (!chat.messages.length) {
      chat.title = text.slice(0, 38) + (text.length > 38 ? '...' : '');
    }
    chat.messages.push({ role: 'user', text, time: nowTime });
    saveConversations();
    renderSidebarChats();
    renderChatArea();

    // Show Sama AI 3D thinking indicator
    const container = $('chatContainer');
    const typingEl = document.createElement('div');
    typingEl.className = 'msg-row sama';
    typingEl.id = 'samaTyping';
    typingEl.innerHTML = `
      <div class="msg-avatar sama"><img src="assets/school-logo.png" alt="سما AI" /></div>
      <div class="msg-bubble">
        <div class="msg-sender" id="samaTypingLabel">✦ سما AI تحلّل طلبك وتختار أفضل نموذج...</div>
        <div class="typing-dots"><span></span><span></span><span></span></div>
      </div>
    `;
    container.appendChild(typingEl);
    $('chatScroll').scrollTop = $('chatScroll').scrollHeight;

    const historyBefore = chat.messages.slice(0, -1);

    setTimeout(async () => {
      const parsed = parseTeacherPrompt(text);
      const reply = buildAssistantReply(text);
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
            finalText = llmRes.text.trim() + (reply.artifacts.length ? '\n\n---\n✨ **أدوات سما AI الجاهزة للمعاينة والتصدير الفوري:**' : '');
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
        modelUsed,
        switched,
        time: new Date().toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' })
      });
      saveConversations();
      renderChatArea();
    }, 260);
  }

  // ==================== GEMINI CANVAS SIDE DRAWER ====================
  function openCanvas(toolId, artOpts = {}) {
    $('samaShell').classList.add('canvas-open');
    const ctx = getContext();
    const body = $('canvasBody');
    const titleEl = $('canvasTitle');
    if (videoAnimHandle) { cancelAnimationFrame(videoAnimHandle); videoAnimHandle = null; }

    if (toolId === 'lesson-planner') {
      const plan = G.generateLessonPlan(ctx);
      titleEl.innerHTML = `<span>📋</span> خطة الدرس — ${escapeHtml(ctx.lesson)}`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-emerald" id="cvExportDocx">📄 تصدير Word (.docx)</button>
          <button class="btn btn-ghost" id="cvExportMd">📝 تصدير Markdown</button>
          <button class="btn btn-ghost" onclick="window.print()">🖨️ طباعة / PDF</button>
        </div>
        <div class="doc-paper">
          <div class="doc-banner">
            <h3 style="margin:0 0 6px;">خطة تحضير درس: ${escapeHtml(ctx.lesson)}</h3>
            <small>${escapeHtml(ctx.school)} • ${escapeHtml(ctx.subject)} • ${escapeHtml(ctx.grade)} • ${ctx.duration} دقيقة</small>
          </div>
          <h4 style="color:#0f4c5c;margin:0 0 6px;">🎯 الأهداف السلوكية القابلة للقياس</h4>
          <ul style="margin-top:0;">${plan.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>
          <h4 style="color:#0f4c5c;margin:10px 0 6px;">⏱️ سير الدرس بالدقائق</h4>
          <table class="styled-table">
            <thead><tr><th>المرحلة</th><th>دور المعلم</th><th>دور الطالب</th><th>المحتوى</th></tr></thead>
            <tbody>${plan.timeline.map((r) => `<tr><td><strong>${escapeHtml(r[0])}</strong></td><td>${escapeHtml(r[1])}</td><td>${escapeHtml(r[2])}</td><td style="white-space:pre-line;">${escapeHtml(r[3])}</td></tr>`).join('')}</tbody>
          </table>
          <h4 style="color:#0f4c5c;margin:10px 0 6px;">🌟 الفروق الفردية</h4>
          <p style="margin:4px 0;"><strong>🌱</strong> ${escapeHtml(plan.diff.support)}</p>
          <p style="margin:4px 0;"><strong>🚀</strong> ${escapeHtml(plan.diff.core)}</p>
          <p style="margin:4px 0;"><strong>👑</strong> ${escapeHtml(plan.diff.challenge)}</p>
        </div>
      `;
      $('cvExportDocx').onclick = () => saveOutputFile('lessons', `خطة_${G.safeSlug(ctx.lesson)}.docx`, XML.buildDocxBytes(plan.docxSpec), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', true);
      $('cvExportMd').onclick = () => saveOutputFile('lessons', `خطة_${G.safeSlug(ctx.lesson)}.md`, plan.markdown, 'text/markdown', false);
    } else if (toolId === 'animated-pptx') {
      currentDeck = G.generateSlideDeck(ctx);
      currentSlideIdx = 0;
      revealedCount = 1;
      titleEl.innerHTML = `<span>📊</span> العرض المتحرك PPTX — ${escapeHtml(ctx.lesson)}`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-gold" id="cvExportPptx">📥 تصدير PowerPoint (.pptx) متحرك</button>
          <button class="btn btn-primary" id="cvNextClick">👆 النقرة التالية</button>
          <button class="btn btn-ghost" id="cvRevealAll">👁️ إظهار الكل</button>
          <button class="btn btn-ghost" id="cvResetSlide">🔄 إعادة الحركة</button>
        </div>
        <div class="slide-stage" id="cvSlideStage"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <button class="btn btn-ghost btn-sm" id="cvSlidePrev">◀ السابقة</button>
          <span id="cvSlideCounter" dir="ltr" style="font-weight:800;color:var(--cyan);">1 / ${currentDeck.slides.length}</span>
          <button class="btn btn-ghost btn-sm" id="cvSlideNext">التالية ▶</button>
        </div>
      `;
      const drawSlide = () => {
        const s = currentDeck.slides[currentSlideIdx];
        const pal = currentDeck.palette;
        const st = $('cvSlideStage');
        const isCover = s.layout === 'cover';
        st.style.background = isCover ? `linear-gradient(135deg,${pal.primary},${pal.primaryLight})` : pal.bg;
        st.style.color = isCover ? '#fff' : '#16242b';
        if (isCover) {
          st.innerHTML = `
            <div style="text-align:center;margin:auto 0;">
              <span style="display:inline-block;background:${pal.accent};color:#132830;padding:4px 14px;border-radius:999px;font-weight:800;font-size:0.8rem;margin-bottom:10px;">${escapeHtml(s.tag)}</span>
              <h3 style="margin:0 0 8px;font-size:1.5rem;color:#fff;">${escapeHtml(s.title)}</h3>
              <p class="slide-reveal-item ${revealedCount >= 1 ? 'shown' : ''}" style="font-size:0.95rem;white-space:pre-line;color:#e3f2f5;margin:0;">${escapeHtml(s.subtitle)}</p>
            </div>
            <div style="text-align:center;color:#f6d58e;font-size:0.8rem;font-weight:700;">${escapeHtml(s.footer)}</div>
          `;
        } else {
          const itemsHtml = s.items.map((it, i) => `
            <div class="slide-reveal-item ${i < revealedCount ? 'shown' : ''}" style="background:${i === 2 && s.layout === 'qa' ? '#1b8a5a' : '#fff'};color:${i === 2 && s.layout === 'qa' ? '#fff' : '#16242b'};border-right:4px solid ${pal.accent};padding:8px 12px;border-radius:10px;font-size:0.85rem;font-weight:700;white-space:pre-line;">
              ${escapeHtml(it)}
            </div>
          `).join('');
          st.innerHTML = `
            <div style="background:${pal.primary};color:#fff;margin:-20px -24px 10px;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:0.96rem;">${escapeHtml(s.title)}</strong>
              <span dir="ltr" style="background:${pal.accent};color:#132830;padding:2px 9px;border-radius:999px;font-size:0.74rem;font-weight:800;">${currentSlideIdx + 1} / ${currentDeck.slides.length}</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:7px;">${itemsHtml}</div>
            <div style="font-size:0.74rem;color:#526570;display:flex;justify-content:space-between;margin-top:6px;">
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
      titleEl.innerHTML = `<span>🎮</span> الألعاب التفاعلية (HTML5) — ${escapeHtml(ctx.lesson)}`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="cvGameType" class="icon-btn">
            <option value="wheel" ${gType === 'wheel' ? 'selected' : ''}>🎡 عجلة الحظ</option>
            <option value="boxes" ${gType === 'boxes' ? 'selected' : ''}>🎁 صناديق المفاجآت</option>
            <option value="race" ${gType === 'race' ? 'selected' : ''}>🏆 سباق الفرق</option>
            <option value="match" ${gType === 'match' ? 'selected' : ''}>🧩 المطابقة</option>
          </select>
          <button class="btn btn-emerald" id="cvExportGame">💾 تصدير ملف HTML5 للسبورة</button>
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
      titleEl.innerHTML = `<span>🎨</span> الصور والإنفوجرافيك — ${escapeHtml(ctx.lesson)}`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="cvVisType" class="icon-btn">
            <option value="infographic">📊 إنفوجرافيك الدرس</option>
            <option value="concept-map">🧠 خريطة مفاهيم</option>
            <option value="poster">🖼️ ملصق صفي</option>
            <option value="flashcard">🃏 بطاقة بصرية</option>
          </select>
          <button class="btn btn-emerald" id="cvExportPng">📥 تحميل PNG عالي الدقة</button>
          <button class="btn btn-ghost" id="cvCopyVisPrompt">📋 نسخ أمر AI</button>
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
      $('cvCopyVisPrompt').onclick = () => navigator.clipboard.writeText($('cvVisPrompt').textContent).then(() => toast('📋 تم نسخ أمر توليد الصورة!'));
      $('cvExportPng').onclick = () => {
        const bin = atob($('cvVisCanvas').toDataURL('image/png').split(',')[1]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        saveOutputFile('images', `تصميم_${$('cvVisType').value}_${G.safeSlug(ctx.lesson)}.png`, bytes, 'image/png', true);
      };
    } else if (toolId === 'voice-and-songs') {
      const aMode = artOpts.audioMode || 'voiceover';
      titleEl.innerHTML = `<span>🎙️</span> الصوتيات والأناشيد — ${escapeHtml(ctx.lesson)}`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="cvAudioMode" class="icon-btn">
            <option value="voiceover" ${aMode === 'voiceover' ? 'selected' : ''}>🎙️ تعليق صوتي مشكّل</option>
            <option value="song" ${aMode === 'song' ? 'selected' : ''}>🎵 نشيد تعليمي موزون</option>
            <option value="story" ${aMode === 'story' ? 'selected' : ''}>📖 قصة من بيئة عدن</option>
          </select>
          <button class="btn btn-gold" id="cvSpeakBtn">▶️ استماع فوري</button>
          <button class="btn btn-ghost" id="cvStopSpeakBtn">⏹️ إيقاف</button>
          <button class="btn btn-emerald" id="cvSaveAudioBtn">💾 حفظ النص (.md)</button>
        </div>
        <h4 style="margin:6px 0 0;color:var(--cyan);">🎬 نسخة الإخراج والأداء الصوتي</h4>
        <div class="prompt-code" id="cvAudioDirected"></div>
        <h4 style="margin:6px 0 0;color:var(--gold);">🔊 النسخة الصافية لمحركات TTS</h4>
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
        toast('🔊 جاري تشغيل المعاينة الصوتية...');
      };
      $('cvStopSpeakBtn').onclick = () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };
      $('cvSaveAudioBtn').onclick = () => {
        const res = drawA();
        saveOutputFile('audio', `صوت_${$('cvAudioMode').value}_${G.safeSlug(ctx.lesson)}.md`, `# ${ctx.lesson}\n\n${res.directed}\n\n---\n\n${res.clean}`, 'text/markdown', false);
      };
    } else if (toolId === 'video-montage') {
      titleEl.innerHTML = `<span>🎬</span> مونتاج الفيديو التعليمي — ${escapeHtml(ctx.lesson)}`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="cvPlayVid">▶️ معاينة الحركة</button>
          <button class="btn btn-gold" id="cvRecVid">⏺️ تسجيل وتصدير (.webm)</button>
        </div>
        <div class="canvas-media-box"><canvas id="cvVidCanvas" width="960" height="540"></canvas></div>
        <div id="cvVidStatus" style="font-size:0.8rem;color:var(--text-muted);"></div>
        <h4 style="margin:4px 0 0;color:var(--cyan);">اختر أسلوب المونتاج (8 أساليب جاهزة)</h4>
        <div class="styles-mini-grid" id="cvVidStyles"></div>
        <div style="background:var(--bg-glass);padding:12px;border-radius:12px;border:1px solid var(--border-subtle);">
          <strong style="font-size:0.86rem;">🎞️ محلل أسلوب فيديو مخصص (custom_video_styles)</strong>
          <input type="file" id="cvCustomVid" accept="video/*" style="width:100%;margin-top:8px;" />
          <div id="cvCustomOut" style="font-size:0.8rem;margin-top:6px;"></div>
          <button class="btn btn-emerald btn-sm" id="cvSaveCustomStyle" style="display:none;margin-top:8px;">💾 حفظ ملف الأسلوب (.md)</button>
        </div>
      `;
      const renderGrid = () => {
        $('cvVidStyles').innerHTML = G.VIDEO_STYLES.map((st) => `
          <div class="style-chip ${selectedVideoStyle.id === st.id ? 'active' : ''}" data-vs="${st.id}">
            <strong>${st.name}</strong> <span style="color:var(--gold);">(${st.ratio})</span>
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
        $('cvVidStatus').textContent = '⏺️ جاري تسجيل الفيديو التعليمي (7.5 ثوانٍ)...';
        const rec = new MediaRecorder(c.captureStream(30), { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm' });
        const chunks = [];
        rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = async () => {
          const buf = new Uint8Array(await new Blob(chunks, { type: 'video/webm' }).arrayBuffer());
          await saveOutputFile('videos', `${G.safeSlug(ctx.lesson)}_${selectedVideoStyle.id}.webm`, buf, 'video/webm', true);
          $('cvVidStatus').textContent = '✅ اكتمل تسجيل وتصدير الفيديو بنجاح!';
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
          $('cvCustomOut').innerHTML = `الأبعاد: <strong>${v.videoWidth}×${v.videoHeight}</strong> (${orient}) • المدة: ${v.duration.toFixed(1)} ثانية`;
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
      titleEl.innerHTML = `<span>📝</span> الاختبار وتحليل المنهج — ${escapeHtml(ctx.lesson)}`;
      body.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-emerald" id="cvAssDocx">📄 تصدير Word (.docx)</button>
          <button class="btn btn-gold" id="cvAssQuiz">💻 اختبار إلكتروني HTML5</button>
          <button class="btn btn-ghost" onclick="window.print()">🖨️ طباعة</button>
        </div>
        <div class="doc-paper">
          <div class="doc-banner">
            <h3 style="margin:0;">الاختبار التقويمي: ${escapeHtml(ctx.lesson)}</h3>
            <small>${escapeHtml(ctx.subject)} • ${escapeHtml(ctx.grade)} • 10 درجات</small>
          </div>
          <p><strong>المفاهيم المستخرجة:</strong> ${a.analysis.concepts.join(' ، ')}</p>
          <table class="styled-table">
            <thead><tr><th>#</th><th>السؤال</th><th>بلوم</th><th>الدرجة</th></tr></thead>
            <tbody>${a.allQs.map((q, i) => `<tr><td>${i + 1}</td><td><strong>${escapeHtml(q.q)}</strong><br>${q.options.map((o, oi) => `(${['أ', 'ب', 'ج'][oi] || oi + 1}) ${escapeHtml(o)}`).join(' | ')}</td><td>${escapeHtml(q.bloom)}</td><td>${q.pts}</td></tr>`).join('')}</tbody>
          </table>
          <h4 style="color:#1b8a5a;margin-bottom:4px;">✅ نموذج الإجابة</h4>
          <ul style="margin-top:0;">${a.allQs.map((q, i) => `<li><strong>س${i + 1}:</strong> ${escapeHtml(q.options[q.correct])} (${q.pts} درجات)</li>`).join('')}</ul>
        </div>
      `;
      $('cvAssDocx').onclick = () => saveOutputFile('assessments', `اختبار_${G.safeSlug(ctx.lesson)}.docx`, XML.buildDocxBytes(a.docxSpec), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', true);
      $('cvAssQuiz').onclick = () => saveOutputFile('assessments', `اختبار_إلكتروني_${G.safeSlug(ctx.lesson)}.html`, a.quizHtml, 'text/html', false);
    } else if (toolId === 'library') {
      titleEl.innerHTML = `<span>📂</span> مكتبة المخرجات والكتب (outputs/)`;
      body.innerHTML = `<p style="color:var(--text-muted);">جاري تحميل قائمة الملفات المحفوظة...</p>`;
      loadLibraryIntoCanvas(body);
    }
  }

  async function loadLibraryIntoCanvas(body) {
    if (!serverOnline) {
      body.innerHTML = `<p style="color:var(--text-muted);">شغّل <strong>تشغيل_مساعد_المعلم.bat</strong> لاستعراض ملفات مجلد <code>outputs/</code> مباشرة هنا.</p>`;
      return;
    }
    try {
      const r = await fetch('/api/outputs');
      const data = await r.json();
      const items = data.outputs || [];
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>📦 الملفات المحفوظة (${items.length})</strong>
          <button class="btn btn-ghost btn-sm" id="cvRefreshLib">🔄 تحديث</button>
        </div>
        ${items.length ? items.map((it) => `
          <div class="artifact-card-3d">
            <div class="artifact-head">
              <strong style="font-size:0.86rem;word-break:break-word;">${escapeHtml(it.name)}</strong>
              <span class="artifact-badge">${escapeHtml(it.category)}</span>
            </div>
            <small style="color:var(--text-muted);">${Math.max(1, Math.round(it.size / 1024))} KB • ${escapeHtml(it.modified)}</small>
            <a class="btn btn-primary btn-sm" href="${it.url}" target="_blank" rel="noopener">📂 فتح / تحميل</a>
          </div>
        `).join('') : '<p style="color:var(--text-muted);">لا توجد ملفات محفوظة بعد.</p>'}
      `;
      const rb = $('cvRefreshLib');
      if (rb) rb.onclick = () => loadLibraryIntoCanvas(body);
    } catch (e) {
      body.innerHTML = `<p style="color:var(--danger);">تعذر قراءة قائمة الملفات.</p>`;
    }
  }

  // ==================== VOICE DICTATION ====================
  function startVoiceDictation() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast('المتصفح لا يدعم الإملاء الصوتي المباشر — اكتب طلبك مباشرة.');
    const rec = new SR();
    rec.lang = 'ar-SA';
    rec.onstart = () => toast('🎤 تحدث الآن بالعربية إلى سما AI...');
    rec.onresult = (e) => {
      const txt = e.results[0][0].transcript;
      $('composerInput').value = ($('composerInput').value + ' ' + txt).trim();
    };
    rec.start();
  }

  function initAiSettingsModal() {
    loadAiConfig();
    const modal = $('aiSettingsModal');
    const provSel = $('aiProviderSelect');
    const keyInput = $('aiApiKeyInput');
    const modelInput = $('aiModelInput');
    const epInput = $('aiEndpointInput');
    const helpBox = $('aiProviderHelp');
    const explabsPreset = $('explabsModelPreset');
    const topbarModelSel = $('topbarModelSelect');

    const syncTopbarModel = () => {
      if (!topbarModelSel) return;
      if (aiConfig.provider === 'explabs') {
        topbarModelSel.value = (!aiConfig.model || aiConfig.model === 'auto-smart') ? 'auto-smart' : (EXPLABS_MODELS.includes(aiConfig.model) ? aiConfig.model : 'auto-smart');
      } else if (aiConfig.provider === 'builtin') {
        topbarModelSel.value = 'builtin';
      } else {
        topbarModelSel.value = 'auto-smart';
      }
    };
    syncTopbarModel();

    if (topbarModelSel) {
      topbarModelSel.onchange = () => {
        const val = topbarModelSel.value;
        if (val === 'builtin') {
          aiConfig.provider = 'builtin';
          saveAiConfig();
          toast('✦ تم التبديل إلى المحرك المدمج (يعمل دون إنترنت)');
        } else {
          aiConfig.provider = 'explabs';
          aiConfig.model = val;
          saveAiConfig();
          if (!aiConfig.apiKey && !serverOnline) {
            toast('✨ تم تفعيل الوضع الذكي — أدخل مفتاح EXPLABS_API_KEY من ⚙️ الذكاء الاصطناعي');
            $('openAiSettingsBtn').click();
          } else {
            toast(val === 'auto-smart'
              ? '✨ تم تفعيل الاختيار الذكي التلقائي لأفضل نموذج لكل طلب!'
              : `🚀 تم التبديل السريع إلى النموذج: ${val}`);
          }
        }
      };
    }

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

    if (explabsPreset) {
      explabsPreset.onchange = () => {
        modelInput.value = explabsPreset.value;
      };
    }

    $('openAiSettingsBtn').onclick = () => {
      provSel.value = aiConfig.provider || 'builtin';
      keyInput.value = aiConfig.apiKey || '';
      modelInput.value = aiConfig.model || (PROVIDER_DEFAULTS[provSel.value]?.model || '');
      epInput.value = aiConfig.endpoint || (PROVIDER_DEFAULTS[provSel.value]?.endpoint || '');
      syncUi(false);
      modal.style.display = 'flex';
    };
    provSel.onchange = () => syncUi(true);
    $('closeAiSettingsBtn').onclick = () => { modal.style.display = 'none'; };
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
    $('resetAiSettingsBtn').onclick = () => {
      aiConfig = { provider: 'builtin', apiKey: '', model: '', endpoint: '' };
      saveAiConfig();
      syncTopbarModel();
      provSel.value = 'builtin';
      keyInput.value = '';
      syncUi(true);
      modal.style.display = 'none';
      toast('✦ تم التفعيل على المحرك المدمج الدائم (لا يحتاج مفتاح API)');
    };
    const testRes = $('aiTestResult');
    $('testAiConnBtn').onclick = async () => {
      const tmpCfg = {
        provider: provSel.value,
        apiKey: keyInput.value.trim(),
        model: modelInput.value.trim() || (PROVIDER_DEFAULTS[provSel.value]?.model || ''),
        endpoint: epInput.value.trim() || (PROVIDER_DEFAULTS[provSel.value]?.endpoint || '')
      };
      testRes.style.display = 'block';
      if (tmpCfg.provider === 'builtin') {
        testRes.style.background = 'rgba(16,185,129,0.18)';
        testRes.style.color = '#6ee7b7';
        testRes.textContent = '✅ المحرك المدمج الدائم جاهز ويعمل دون الحاجة لمفتاح API.';
        return;
      }
      testRes.style.background = 'rgba(92,200,242,0.16)';
      testRes.style.color = '#bae8fb';
      testRes.textContent = '⏳ جاري اختبار الاتصال بـ ' + tmpCfg.model + '...';
      try {
        const resObj = await callExternalLlm('قل مرحباً باختصار من سما AI.', getContext(), tmpCfg);
        if (resObj && resObj.text) {
          testRes.style.background = 'rgba(16,185,129,0.18)';
          testRes.style.color = '#6ee7b7';
          testRes.textContent = `✅ تم الاتصال بنجاح عبر (${resObj.modelUsed})! الرد: ` + resObj.text.slice(0, 95);
        } else {
          testRes.style.background = 'rgba(247,148,29,0.18)';
          testRes.style.color = '#fde68a';
          testRes.textContent = '⚠️ يرجى إدخال مفتاح API أولاً.';
        }
      } catch (err) {
        testRes.style.background = 'rgba(229,37,33,0.18)';
        testRes.style.color = '#fca5a5';
        testRes.textContent = '❌ تعذّر الاتصال: ' + (err.message || 'تحقق من المفتاح أو الإنترنت');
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
      syncTopbarModel();
      modal.style.display = 'none';
      toast('✅ تم حفظ إعدادات الذكاء الاصطناعي محلياً بأمان!');
    };
  }

  function initMobileAppModal() {
    const modal = $('mobileAppModal');
    const openBtn = $('openMobileAppBtn');
    const closeBtn = $('closeMobileAppBtn');
    const pwaBtn = $('installPwaBtn');
    if (openBtn && modal) openBtn.onclick = () => { modal.style.display = 'flex'; };
    if (closeBtn && modal) closeBtn.onclick = () => { modal.style.display = 'none'; };
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });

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

  // ==================== INIT ====================
  function init() {
    initAiSettingsModal();
    initMobileAppModal();
    restoreContext();
    loadConversations();
    renderSidebarChats();
    renderChatArea();

    // Presets dropdown
    const sel = $('samplePresetSelect');
    G.SAMPLE_LESSONS.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.label;
      sel.appendChild(opt);
    });
    sel.onchange = () => {
      const hit = G.SAMPLE_LESSONS.find((s) => s.id === sel.value);
      if (hit) {
        setContext(hit);
        toast(`✨ تم ضبط بطاقة الدرس على: ${hit.lesson}`);
      }
    };

    ['ctxSchool', 'ctxStage', 'ctxGrade', 'ctxSubject', 'ctxUnit', 'ctxLesson', 'ctxDuration', 'ctxAdenContext', 'ctxContent'].forEach((id) => {
      $(id).addEventListener('input', saveContext);
      $(id).addEventListener('change', saveContext);
    });

    // Sidebar & Canvas toggles
    $('toggleSidebarBtn').onclick = () => $('samaShell').classList.toggle('sidebar-collapsed');
    $('collapseSidebarBtn').onclick = () => $('samaShell').classList.add('sidebar-collapsed');
    $('closeCanvasBtn').onclick = () => $('samaShell').classList.remove('canvas-open');
    $('toggleContextBtn').onclick = () => $('contextDrawer').classList.toggle('open');
    $('toggleThemeBtn').onclick = () => {
      document.body.classList.toggle('light-theme');
      toast(document.body.classList.contains('light-theme') ? '☀️ تم التبديل إلى المظهر الفاتح' : '🌙 تم التبديل إلى المظهر ثلاثي الأبعاد الداكن');
    };
    $('toggleSmartboardBtn').onclick = () => {
      document.body.classList.toggle('smartboard-mode');
      toast('🖥️ تم تبديل وضع السبورة الذكية');
    };

    // New Chat
    $('newChatBtn').onclick = () => {
      createNewChat(true);
      $('samaShell').classList.remove('canvas-open');
      $('chatScroll').scrollTop = 0;
    };

    // Sidebar Gems (open directly in Gemini Canvas)
    document.querySelectorAll('.gem-btn[data-open-canvas]').forEach((btn) => {
      btn.addEventListener('click', () => openCanvas(btn.getAttribute('data-open-canvas')));
    });

    // Mode Pills
    document.querySelectorAll('.mode-pill[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMode = btn.getAttribute('data-mode');
        document.querySelectorAll('.mode-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Composer Input (Enter to send, Shift+Enter newline)
    const input = $('composerInput');
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(150, input.scrollHeight) + 'px';
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    $('sendBtn').onclick = () => sendMessage();

    // Attach text lesson file
    $('attachLessonFile').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const text = await f.text();
      setContext({ lesson: f.name.replace(/\.[^.]+$/, ''), content: text.trim().slice(0, 1800) });
      toast(`📎 تم إرفاق محتوى «${f.name}» بنجاح!`);
      sendMessage(`حلّلي محتوى الدرس المرفق «${f.name.replace(/\.[^.]+$/, '')}» وأنشئي خطة درس واختباراً وعرضاً متحركاً`);
    };

    $('voiceInputBtn').onclick = startVoiceDictation;
    $('openAntigravityBridgeBtn').onclick = () => {
      const prompt = G.buildAntigravityPrompt(getContext());
      navigator.clipboard.writeText(prompt).then(() => toast('🤖 تم نسخ أمر Antigravity لإضافة سما AI!'));
    };

    checkServerHealth();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
