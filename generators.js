/**
 * سما AI — Studio-Grade Creative Artifact Engines (100% Offline, Zero External Assets)
 * 1. Pro 8-Layout Cinematic PowerPoint Engine (Subject-Aware Palettes + Strict Arabic RTL)
 * 2. Studio-Grade Offline HTML5 Games Engine (6 Mechanics + Web Audio SFX + Confetti + Timer)
 * 3. Editorial Lesson Plan, Worksheet & Exam Engine (Callout Boxes, Zebra Tables, Page-Break Key)
 * 4. Visual RTL SVG Infographic & Bezier Concept Map Engine (+ 2x PNG / SVG / PDF Export)
 * 5. Voice, Songs & 8-Style Video Montage Engine
 */
(function (global) {
  const AGE_STAGES = {
    kg: {
      label: 'رياض الأطفال (4–6 سنوات)',
      visualStyle: 'ألوان دافئة ومبهجة، شخصيات كبيرة، كلمات قصيرة',
      ttsRate: 0.85,
      strategies: ['التعلم باللعب', 'السرد القصصي المصور', 'الأناشيد الحركية']
    },
    lower: {
      label: 'الصفوف الأولية (1–3 أساسي)',
      visualStyle: 'بطاقات بصرية مشرقة وجمل قصيرة مشكّلة',
      ttsRate: 0.92,
      strategies: ['التعلم باللعب', 'بطاقات المفاهيم المصورة', 'العصف الذهني المبسط']
    },
    upper: {
      label: 'الصفوف العليا (4–6 أساسي)',
      visualStyle: 'أسلوب المغامرات والتحديات والإنفوجرافيك الحديث',
      ttsRate: 1.0,
      strategies: ['التعلم التعاوني', 'فكّر - زاوج - شارك', 'الخرائط الذهنية', 'التعلم باللعب']
    },
    prep: {
      label: 'المرحلة الإعدادية (7–9 أساسي)',
      visualStyle: 'تصميم عصري متوازن ومخططات علمية منظمة',
      ttsRate: 1.03,
      strategies: ['حل المشكلات', 'التعلم التعاوني', 'اكتشاف الخطأ', 'الخرائط المفاهيمية']
    },
    secondary: {
      label: 'المرحلة الثانوية (10–12 ثانوي)',
      visualStyle: 'هوية أكاديمية راقية ورسوم تحليلية دقيقة',
      ttsRate: 1.05,
      strategies: ['التفكير الناقد', 'الاستقصاء العلمي', 'المناقشة الموجهة', 'المحاكاة الوزارية']
    }
  };

  // Subject-Aware Luxury Palettes + Conversational Color Overrides
  const COLOR_PALETTES = {
    science: { name: 'زمردي علمي', primary: '#064E3B', secondary: '#0D9488', accent: '#F59E0B', bg: '#F0FDFA', soft: '#CCFBF1' },
    math:    { name: 'نيلي رياضي', primary: '#1E1B4B', secondary: '#0284C7', accent: '#F43F5E', bg: '#F8FAFC', soft: '#E0F2FE' },
    arabic:  { name: 'كحلي تراثي وذهبي', primary: '#163A5F', secondary: '#2563EB', accent: '#B88A2E', bg: '#FAF7F0', soft: '#FEF3C7' },
    social:  { name: 'تيراكوتا وأردوازي', primary: '#1E293B', secondary: '#C2410C', accent: '#D97706', bg: '#FDF8F2', soft: '#FFEDD5' },
    green:   { name: 'أخضر زمردي', primary: '#065F46', secondary: '#10B981', accent: '#F59E0B', bg: '#ECFDF5', soft: '#D1FAE5' },
    blue:    { name: 'أزرق سماوي ملكي', primary: '#0F2E5A', secondary: '#0284C7', accent: '#F59E0B', bg: '#F0F9FF', soft: '#E0F2FE' },
    gold:    { name: 'كحلي وذهبي فاخر', primary: '#163A5F', secondary: '#92400E', accent: '#D4AF37', bg: '#FFFDF7', soft: '#FEF3C7' },
    purple:  { name: 'بنفسجي ملكي', primary: '#3B0764', secondary: '#7C3AED', accent: '#F59E0B', bg: '#FAF5FF', soft: '#EDE9FE' },
    coral:   { name: 'مرجاني حيوي', primary: '#881337', secondary: '#E11D48', accent: '#F59E0B', bg: '#FFF1F2', soft: '#FFE4E6' }
  };

  function getSubjectPalette(subject, overrideKey = null) {
    if (overrideKey && COLOR_PALETTES[overrideKey]) return COLOR_PALETTES[overrideKey];
    const s = String(subject || '');
    if (/علوم|فيزياء|كيمياء|أحياء/.test(s)) return COLOR_PALETTES.science;
    if (/رياضيات|حساب|هندسة|جبر|حاسوب/.test(s)) return COLOR_PALETTES.math;
    if (/اجتماعيات|تاريخ|جغرافيا|دراسات|وطنية/.test(s)) return COLOR_PALETTES.social;
    return COLOR_PALETTES.arabic;
  }

  const SAMPLE_LESSONS = [
    {
      id: 'water-cycle', label: 'العلوم — الصف الخامس: دورة الماء في الطبيعة',
      stage: 'upper', grade: 'الصف الخامس الأساسي', subject: 'العلوم',
      unit: 'الوحدة الثانية: الماء والبيئة', lesson: 'دورة الماء في الطبيعة', duration: 45,
      adenContext: 'بحر عدن، صهاريج الطويلة، وجبل شمسان',
      content: 'التبخر: تحول مياه بحر عدن إلى بخار ماء بفعل حرارة الشمس.\nالتكاثف: صعود البخار وبرودته في الطبقات العليا ليكوّن السحب فوق جبل شمسان.\nالهطول: تساقط الأمطار وامتلاء صهاريج عدن والمياه الجوفية.\nالترشيد: المحافظة على مصادر المياه واستدامتها.'
    },
    {
      id: 'arabic-nominal', label: 'اللغة العربية — الصف الرابع: الجملة الاسمية',
      stage: 'upper', grade: 'الصف الرابع الأساسي', subject: 'اللغة العربية',
      unit: 'الوحدة الأولى: قواعد النحو', lesson: 'الجملة الاسمية (المبتدأ والخبر)', duration: 45,
      adenContext: 'ساحل أبين، ميناء عدن، والطالبان سالم وأروى',
      content: 'الجملة الاسمية: جملة تبدأ باسم وتتكون من ركنين أساسيين.\nالمبتدأ: اسم مرفوع تبدأ به الجملة الاسمية مثل: البحرُ جميلٌ.\nالخبر: اسم مرفوع يخبر عن المبتدأ ويتمّ به المعنى مثل: عدنُ مشرقةٌ.\nعلامة الرفع: الضمة الظاهرة للمفرد وجمع التكسير وجمع المؤنث السالم.'
    },
    {
      id: 'islamic-honesty', label: 'التربية الإسلامية — الصف الثاني: الصدق والأمانة',
      stage: 'lower', grade: 'الصف الثاني الأساسي', subject: 'التربية الإسلامية',
      unit: 'الوحدة الثالثة: الأخلاق والآداب', lesson: 'الصِّدْقُ وَالْأَمَانَةُ', duration: 40,
      adenContext: 'سوق كريتر والمدرسة والمنزل مع عمر وبلقيس',
      content: 'الصِّدْقُ: قَوْلُ الْحَقِّ دَائِماً فِي كُلِّ الْأَحْوَالِ.\nالْأَمَانَةُ: حِفْظُ حُقُوقِ النَّاسِ وَأَدَاؤُهَا كَامِلَةً.\nالْقُدْوَةُ: النَّبِيُّ مُحَمَّدٌ ﷺ لُقِّبَ بِالصَّادِقِ الْأَمِينِ.\nالثَّمَرَةُ: الصِّدْقُ يَهْدِي إِلَى الْبِرِّ وَيَنْشُرُ الثِّقَةَ.'
    },
    {
      id: 'math-fractions', label: 'الرياضيات — الصف السابع: النسبة والتناسب',
      stage: 'prep', grade: 'الصف السابع الأساسي', subject: 'الرياضيات',
      unit: 'الوحدة الرابعة: النسبة والتناسب', lesson: 'مفهوم النسبة والتناسب وتطبيقاتها', duration: 45,
      adenContext: 'تقسيم الحصص وأسعار الأسماك في صيرة بعدن',
      content: 'النسبة: مقارنة بين كميتين من نفس النوع والوحدة وتُكتب أ : ب.\nالتناسب: تساوي نسبتين أو أكثر مثل أ/ب = ج/د.\nالضرب التبادلي: حاصل ضرب الطرفين يساوي حاصل ضرب الوسطين.\nالتطبيق الحياتي: حساب التكاليف وتكبير وتصغير الخرائط بدقة.'
    },
    {
      id: 'physics-ohm', label: 'الفيزياء — الصف الثاني الثانوي: قانون أوم',
      stage: 'secondary', grade: 'الصف الثاني الثانوي', subject: 'العلوم',
      unit: 'الوحدة الثالثة: الكهرباء التيارية', lesson: 'قانون أوم والمقاومة الكهربائية', duration: 45,
      adenContext: 'شبكة الكهرباء والألواح الشمسية المنزلية في عدن',
      content: 'قانون أوم: يتناسب شدة التيار طردياً مع فرق الجهد عند ثبوت الحرارة (ج = ت × م).\nالمقاومة الكهربائية: ممانعة الموصل لمرور التيار وتُقاس بالأوم (Ω).\nالتوصيل على التوالي: المقاومة المكافئة تساوي مجموع المقاومات والتيار ثابت.\nالتوصيل على التوازي: مقلوب المقاومة المكافئة يساوي مجموع مقلوب المقاومات.'
    }
  ];

  const VIDEO_STYLES = [
    { id: 'whiteboard', name: 'السبورة البيضاء التعليمية', ratio: '16:9', w: 960, h: 540, colors: ['#FFFFFF', '#111111', '#C62828', '#1565C0'], bg: '#FFFFFF', text: '#111111', accent: '#C62828', secondary: '#1565C0' },
    { id: 'grid-motion', name: 'الموشن الشبكي العصري', ratio: '9:16', w: 450, h: 800, colors: ['#ECECEC', '#101010', '#E1252A', '#D8D8D8'], bg: '#ECECEC', text: '#101010', accent: '#E1252A', secondary: '#263238' },
    { id: 'cosmic-dark', name: 'الموشن التقني الداكن', ratio: '9:16', w: 450, h: 800, colors: ['#0B132F', '#1E2359', '#F3B93D', '#2DCFC9'], bg: '#0B132F', text: '#FFFFFF', accent: '#F3B93D', secondary: '#2DCFC9' },
    { id: 'heritage-2d', name: 'القصص التراثية', ratio: '9:16', w: 450, h: 800, colors: ['#0B152C', '#CFA676', '#F7F3EA', '#E89B3C'], bg: '#0B152C', text: '#F7F3EA', accent: '#E89B3C', secondary: '#CFA676' },
    { id: 'comic-dialogue', name: 'الكارتون الحواري', ratio: '16:9', w: 960, h: 540, colors: ['#6594CC', '#AFC7E4', '#FBCF06', '#121111'], bg: '#6594CC', text: '#121111', accent: '#FBCF06', secondary: '#FFFFFF' },
    { id: 'cartoon-tech', name: 'الشرح الكرتوني التقني', ratio: '9:16', w: 450, h: 800, colors: ['#181040', '#302068', '#F2CA58', '#64DFDF'], bg: '#181040', text: '#FFFFFF', accent: '#F2CA58', secondary: '#64DFDF' },
    { id: 'parallax-doc', name: 'الوثائقي ثلاثي الأبعاد', ratio: '9:16', w: 450, h: 800, colors: ['#1A1A1D', '#2D2D34', '#D81F26', '#F4F1DE'], bg: '#1A1A1D', text: '#F4F1DE', accent: '#D81F26', secondary: '#CFA676' },
    { id: 'heritage-anime', name: 'الأنمي التراثي السينمائي', ratio: '16:9', w: 960, h: 540, colors: ['#0C1A3A', '#35233D', '#D8A071', '#FFF3DF'], bg: '#0C1A3A', text: '#FFF3DF', accent: '#D8A071', secondary: '#624763' }
  ];

  function escHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function parsePoints(contentText) {
    const lines = String(contentText || '')
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-•*\d.)]+\s*/, '').trim())
      .filter(Boolean);
    if (!lines.length) {
      return [
        { term: 'المفهوم الأساسي', detail: 'تعريف الفكرة الرئيسة في الدرس وأهميتها العملية.' },
        { term: 'الآلية والخطوات', detail: 'تفسير كيفية حدوث الفكرة أو تطبيق القاعدة خطوة بخطوة.' },
        { term: 'التطبيق الواقعي', detail: 'ربط الدرس بمواقف حقيقية من البيئة المحلية في عدن.' },
        { term: 'الاستنتاج والقيمة', detail: 'استخلاص الأثر العملي والقيمي للدرس في حياة الطالب.' }
      ];
    }
    return lines.map((line, i) => {
      const idx = line.indexOf(':');
      if (idx > 0 && idx < 42) return { term: line.slice(0, idx).trim(), detail: line.slice(idx + 1).trim(), raw: line };
      const words = line.split(/\s+/);
      return { term: words.slice(0, 3).join(' ') || `المحور ${i + 1}`, detail: line, raw: line };
    });
  }

  function safeSlug(str) {
    return String(str || 'lesson').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_').slice(0, 48) || 'lesson';
  }

  // ==================== 1. PRO 8-LAYOUT CINEMATIC PPTX DECK ====================
  function generateSlideDeck(ctx, colorOverride = null) {
    const pal = getSubjectPalette(ctx.subject, colorOverride);
    const stage = AGE_STAGES[ctx.stage] || AGE_STAGES.upper;
    const pts = parsePoints(ctx.content);
    const p0 = pts[0];
    const p1 = pts[1] || p0;
    const p2 = pts[2] || p1;
    const p3 = pts[3] || p0;
    const footer = `${ctx.subject} · ${ctx.grade} | مدارس سماء عدن الأهلية النموذجية`;

    // 8 DISTINCT layouts — ZERO consecutive repeats!
    const slides = [
      {
        layout: 'hero-cover',
        layoutLabel: 'غلاف سينمائي',
        emblemText: ctx.subject,
        tag: `${ctx.subject} · ${ctx.grade}`,
        title: ctx.lesson,
        subtitle: `${ctx.unit}\nالربط البيئي: ${ctx.adenContext}`,
        footer: ctx.school
      },
      {
        layout: 'asymmetric-split',
        layoutLabel: 'تقسيم 40/60',
        title: 'أهداف الدرس ومسار الحصة',
        focalTag: 'خارطة التعلم',
        focalTitle: `ماذا سنتقن في «${ctx.lesson}»؟`,
        focalBody: `رحلة تعليمية تفاعلية لطلاب ${ctx.grade} تربط الفهم العميق ببيئتنا في ${ctx.adenContext}.`,
        cards: [
          { title: 'الفهم المفاهيمي', body: `تفسير «${p0.term}» و«${p1.term}» بدقة ووضوح.` },
          { title: 'التطبيق العملي', body: `توظيف مفاهيم الدرس في أمثلة واقعية من ${ctx.adenContext}.` },
          { title: 'التفكير الناقد', body: `حل تحديات صفية متدرجة واكتشاف الاستنتاجات.` }
        ],
        footer
      },
      {
        layout: 'bento-cards',
        layoutLabel: 'بطاقات بنتو',
        title: `المفاهيم الأساسية في «${ctx.lesson}»`,
        cards: [
          { title: p0.term, body: p0.detail },
          { title: p1.term, body: p1.detail },
          { title: p2.term, body: p2.detail }
        ],
        footer
      },
      {
        layout: 'process-flow',
        layoutLabel: 'مخطط تسلسلي',
        title: `المراحل والخطوات المتسلسلة`,
        steps: [
          { title: p0.term, body: p0.detail },
          { title: p1.term, body: p1.detail },
          { title: p2.term, body: p2.detail },
          { title: p3.term, body: p3.detail }
        ],
        footer
      },
      {
        layout: 'comparison',
        layoutLabel: 'لوحة مقارنة',
        title: `مقارنة ذكية: ${p0.term} مقابل ${p1.term}`,
        rightCol: {
          title: p0.term,
          points: [
            p0.detail,
            `يمثّل نقطة الانطلاق لفهم «${ctx.lesson}».`,
            `نشاهده بوضوح في بيئة ${ctx.adenContext}.`
          ]
        },
        leftCol: {
          title: p1.term,
          points: [
            p1.detail,
            `يكمّل المرحلة السابقة ويعزّز النتيجة النهائية.`,
            `يتطلب ملاحظة دقيقة لتمييزه عن ${p0.term}.`
          ]
        },
        footer
      },
      {
        layout: 'spotlight',
        layoutLabel: 'الفكرة المحورية',
        tag: 'القاعدة الذهبية في الدرس',
        bigFact: `${p0.term} ← ${p1.term} ← ${p2.term}`,
        detail: p3.detail,
        takeaway: `في عدن: نلمس أثر «${ctx.lesson}» يومياً عند ${ctx.adenContext}.`,
        footer
      },
      {
        layout: 'quiz-2x2',
        layoutLabel: 'تحدي 2×2',
        title: 'تحدي الصف التفاعلي',
        question: `أيّ من المفاهيم التالية يصف بدقة: «${p0.detail}»؟`,
        options: [
          p0.term,
          p1.term !== p0.term ? p1.term : 'التحليل العكسي',
          p2.term !== p0.term ? p2.term : 'الافتراض النظري',
          'جميع ما سبق غير مرتبط'
        ],
        answer: `${p0.term} — أحسنتم يا أبطال ${ctx.grade}!`,
        footer
      },
      {
        layout: 'visual-recap',
        layoutLabel: 'ملخص وبطاقة خروج',
        title: 'الملخص البصري وبطاقة الخروج',
        points: [
          `المفاهيم الرئيسة: ${pts.slice(0, 4).map((x) => x.term).join(' ← ')}.`,
          `الربط البيئي: تطبيق الدرس على واقعنا في ${ctx.adenContext}.`,
          `الفروق الفردية: أنشطة البداية والإتقان والتحدي متاحة لجميع الطلاب.`
        ],
        exitTicket: `قبل الخروج من الصف: اكتب في جملة واحدة أهم فكرة تعلمتها اليوم عن «${ctx.lesson}» ومثالاً من محيطك.`,
        footer
      }
    ];

    return { slides, palette: pal, stage, colorOverride };
  }

  // Live HTML Slide Renderer (identical 8 layouts for Inline Chat Carousel & Fullscreen!)
  function renderSlideHtml(slide, idx, total, pal) {
    const p = pal || COLOR_PALETTES.arabic;
    const layout = slide.layout || 'bento-cards';

    if (layout === 'hero-cover') {
      return `
        <div class="pro-slide hero-cover" style="background:${p.primary};color:#fff;position:relative;overflow:hidden;">
          <div style="position:absolute;top:0;bottom:0;left:0;width:34%;background:${p.secondary};border-right:4px solid ${p.accent};display:flex;align-items:center;justify-content:center;padding:12px;">
            <div style="width:96px;height:96px;border-radius:50%;background:${p.primary};border:3px solid ${p.accent};display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:0.85rem;padding:8px;box-shadow:0 10px 24px rgba(0,0,0,0.28);">${escHtml(slide.emblemText || 'سما AI')}</div>
          </div>
          <div style="margin-left:36%;height:100%;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:18px 22px;text-align:right;">
            <span style="align-self:flex-start;background:${p.accent};color:#0F172A;padding:4px 12px;border-radius:99px;font-size:0.72rem;font-weight:700;">${escHtml(slide.tag)}</span>
            <h3 style="margin:0;font-size:clamp(1.1rem,2.6vw,1.65rem);line-height:1.4;color:#fff;">${escHtml(slide.title)}</h3>
            <p style="margin:0;font-size:0.78rem;color:#E2E8F0;white-space:pre-line;line-height:1.6;">${escHtml(slide.subtitle)}</p>
            <div style="margin-top:auto;font-size:0.72rem;font-weight:700;color:${p.accent};">${escHtml(slide.footer)}</div>
          </div>
        </div>
      `;
    }

    if (layout === 'spotlight') {
      return `
        <div class="pro-slide" style="background:${p.primary};color:#fff;padding:18px 22px;display:flex;flex-direction:column;justify-content:space-between;border-top:5px solid ${p.accent};text-align:center;">
          <span style="align-self:center;background:${p.accent};color:#0F172A;padding:3px 14px;border-radius:99px;font-size:0.72rem;font-weight:700;">${escHtml(slide.tag)}</span>
          <div style="background:${p.secondary};border:2px solid ${p.accent};border-radius:16px;padding:18px 16px;margin:8px 0;">
            <div style="font-size:clamp(1rem,2.4vw,1.35rem);font-weight:800;margin-bottom:8px;">${escHtml(slide.bigFact)}</div>
            <div style="font-size:0.8rem;color:#E2E8F0;line-height:1.6;">${escHtml(slide.detail)}</div>
          </div>
          <div style="font-size:0.76rem;color:#F8FAFC;opacity:0.92;">${escHtml(slide.takeaway)}</div>
        </div>
      `;
    }

    const headerHtml = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1.5px solid #CBD5E1;margin-bottom:10px;">
        <strong style="font-size:clamp(0.84rem,2vw,1.04rem);color:${p.primary};">${escHtml(slide.title)}</strong>
        <span dir="ltr" style="background:${p.primary};color:#fff;padding:2px 9px;border-radius:99px;font-size:0.68rem;font-weight:700;flex-shrink:0;">${idx + 1} / ${total}</span>
      </div>
    `;

    let bodyHtml = '';
    if (layout === 'asymmetric-split') {
      bodyHtml = `
        <div style="display:grid;grid-template-columns:1fr 1.55fr;gap:10px;flex:1;min-height:0;">
          <div style="background:${p.primary};color:#fff;border-radius:12px;padding:12px;border-bottom:4px solid ${p.accent};display:flex;flex-direction:column;justify-content:center;gap:6px;">
            <span style="font-size:0.68rem;font-weight:700;color:${p.accent};">${escHtml(slide.focalTag)}</span>
            <strong style="font-size:0.86rem;line-height:1.45;">${escHtml(slide.focalTitle)}</strong>
            <span style="font-size:0.72rem;color:#E2E8F0;line-height:1.55;">${escHtml(slide.focalBody)}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;justify-content:center;">
            ${(slide.cards || []).slice(0, 3).map((c, i) => `
              <div style="background:#fff;border:1px solid #CBD5E1;border-right:4px solid ${i % 2 === 0 ? p.secondary : p.accent};border-radius:10px;padding:7px 10px;">
                <div style="font-size:0.78rem;font-weight:700;color:${p.primary};">${escHtml(c.title)}</div>
                <div style="font-size:0.71rem;color:#334155;">${escHtml(c.body)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (layout === 'bento-cards') {
      const tops = [p.primary, p.secondary, p.accent];
      bodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;flex:1;align-items:stretch;">
          ${(slide.cards || []).slice(0, 3).map((c, i) => `
            <div style="background:#FFFFFF;color:#0F172A;border:1px solid #CBD5E1;border-top:4px solid ${tops[i % 3]};border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;box-shadow:0 4px 10px rgba(15,23,42,0.06);">
              <span style="width:24px;height:24px;border-radius:50%;background:${tops[i % 3]};color:#FFFFFF;font-size:0.7rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;">0${i + 1}</span>
              <strong style="font-size:0.82rem;color:${p.primary};line-height:1.4;">${escHtml(c.title)}</strong>
              <span style="font-size:0.73rem;color:#1E293B;line-height:1.55;">${escHtml(c.body)}</span>
            </div>
          `).join('')}
        </div>
      `;
    } else if (layout === 'process-flow') {
      const steps = (slide.steps || []).slice(0, 4);
      bodyHtml = `
        <div style="display:flex;align-items:center;gap:6px;flex:1;">
          ${steps.map((st, i) => `
            <div style="flex:1;background:#fff;border:1.5px solid ${i === 0 ? p.accent : p.secondary};border-radius:12px;padding:9px 8px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:5px;min-height:120px;">
              <span style="width:26px;height:26px;border-radius:50%;background:${i % 2 === 0 ? p.primary : p.secondary};color:#fff;font-size:0.74rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;">${i + 1}</span>
              <strong style="font-size:0.76rem;color:${p.primary};">${escHtml(st.title)}</strong>
              <span style="font-size:0.68rem;color:#334155;line-height:1.45;">${escHtml(st.body)}</span>
            </div>
            ${i < steps.length - 1 ? `<span style="color:${p.accent};font-weight:900;font-size:1.1rem;flex-shrink:0;">←</span>` : ''}
          `).join('')}
        </div>
      `;
    } else if (layout === 'comparison') {
      const r = slide.rightCol || { title: '', points: [] };
      const l = slide.leftCol || { title: '', points: [] };
      bodyHtml = `
        <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:stretch;flex:1;">
          <div style="background:#fff;border:1.5px solid ${p.primary};border-radius:12px;overflow:hidden;display:flex;flex-direction:column;">
            <div style="background:${p.primary};color:#fff;padding:7px 10px;font-weight:700;font-size:0.8rem;text-align:center;">${escHtml(r.title)}</div>
            <div style="padding:8px 10px;font-size:0.71rem;color:#1E293B;display:flex;flex-direction:column;gap:5px;">
              ${r.points.map((pt) => `<div>• ${escHtml(pt)}</div>`).join('')}
            </div>
          </div>
          <div style="align-self:center;width:34px;height:34px;border-radius:50%;background:${p.accent};color:#0F172A;font-size:0.64rem;font-weight:800;display:flex;align-items:center;justify-content:center;">مقابل</div>
          <div style="background:#fff;border:1.5px solid ${p.secondary};border-radius:12px;overflow:hidden;display:flex;flex-direction:column;">
            <div style="background:${p.secondary};color:#fff;padding:7px 10px;font-weight:700;font-size:0.8rem;text-align:center;">${escHtml(l.title)}</div>
            <div style="padding:8px 10px;font-size:0.71rem;color:#1E293B;display:flex;flex-direction:column;gap:5px;">
              ${l.points.map((pt) => `<div>• ${escHtml(pt)}</div>`).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (layout === 'quiz-2x2') {
      const cols = [p.secondary, '#2563EB', '#D97706', '#059669'];
      const letters = ['أ', 'ب', 'ج', 'د'];
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:8px;flex:1;">
          <div style="background:${p.primary};color:#fff;padding:9px 12px;border-radius:10px;font-size:0.82rem;font-weight:700;">${escHtml(slide.question)}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;flex:1;">
            ${(slide.options || []).slice(0, 4).map((o, i) => `
              <div style="background:#fff;border:1.5px solid ${cols[i]};border-radius:10px;padding:7px 10px;display:flex;align-items:center;gap:7px;font-size:0.74rem;font-weight:600;color:#0F172A;">
                <span style="width:22px;height:22px;border-radius:50%;background:${cols[i]};color:#fff;font-size:0.7rem;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${letters[i]}</span>
                <span>${escHtml(o)}</span>
              </div>
            `).join('')}
          </div>
          ${slide.answer ? `<div style="background:#15803D;color:#fff;padding:6px 10px;border-radius:9px;font-size:0.74rem;font-weight:700;text-align:center;">الإجابة الصحيحة: ${escHtml(slide.answer)}</div>` : ''}
        </div>
      `;
    } else {
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:7px;flex:1;">
          ${(slide.points || []).slice(0, 3).map((pt) => `
            <div style="background:#fff;border:1px solid #CBD5E1;border-radius:9px;padding:7px 10px;font-size:0.75rem;color:#1E293B;">✔ ${escHtml(pt)}</div>
          `).join('')}
          <div style="margin-top:auto;background:${p.primary};color:#fff;border-right:4px solid ${p.accent};border-radius:10px;padding:8px 12px;">
            <div style="font-size:0.7rem;font-weight:700;color:${p.accent};">بطاقة الخروج</div>
            <div style="font-size:0.73rem;">${escHtml(slide.exitTicket || '')}</div>
          </div>
        </div>
      `;
    }

    return `
      <div class="pro-slide" style="background:${p.bg};color:#0F172A;border-top:5px solid ${p.accent};padding:12px 16px 10px;display:flex;flex-direction:column;justify-content:space-between;text-align:right;">
        ${headerHtml}
        ${bodyHtml}
        <div style="margin-top:6px;font-size:0.65rem;color:#64748B;display:flex;justify-content:space-between;">
          <span>${escHtml(slide.footer || '')}</span>
          <span>${escHtml(slide.layoutLabel || '')}</span>
        </div>
      </div>
    `;
  }

  // ==================== 2. STUDIO-GRADE OFFLINE HTML5 GAMES (6 MECHANICS + WEB AUDIO + CONFETTI) ====================
  function buildGameData(ctx) {
    const pts = parsePoints(ctx.content);
    const p0 = pts[0], p1 = pts[1] || p0, p2 = pts[2] || p1, p3 = pts[3] || p0;
    const questions = [
      { q: `ما المفهوم الذي يعبّر عنه: «${p0.detail}»؟`, options: [p0.term, p1.term === p0.term ? 'فكرة غير مرتبطة' : p1.term, p2.term === p0.term ? 'افتراض معاكس' : p2.term, 'لا شيء مما سبق'], correct: 0, hint: `يبدأ بـ «${p0.term.slice(0, 4)}...»` },
      { q: `أيّ عبارة تصف «${p1.term}» بدقة؟`, options: [p1.detail, p0.detail === p1.detail ? 'تعريف غير صحيح' : p0.detail, 'عملية عشوائية بلا قاعدة', 'خارج المنهج اليمني'], correct: 0, hint: `قارن بين ${p0.term} و${p1.term}` },
      { q: `ما العلاقة الصحيحة بـ «${p2.term}»؟`, options: [p2.detail, 'لا أثر له في الدرس', 'يحدث عكس القاعدة دائماً', 'غير مرتبط بالبيئة'], correct: 0, hint: 'راجع المحور الثالث في الدرس' },
      { q: `أين نلاحظ تطبيق «${ctx.lesson}» في بيئتنا؟`, options: [ctx.adenContext, 'سطح كوكب زحل', 'القطب المتجمد فقط', 'لا يوجد مثال واقعي'], correct: 0, hint: 'تذكّر معالم عدن!' },
      { q: `ما الاستنتاج الأهم من «${p3.term}»؟`, options: [p3.detail, 'الاكتفاء بالحفظ دون فهم', 'إهمال التطبيق العملي', 'لا فائدة منه'], correct: 0, hint: 'الخلاصة العملية للدرس' }
    ];
    const pairs = pts.slice(0, 4).map((x) => ({ term: x.term, detail: x.detail.slice(0, 72) }));
    const mistakes = [
      { wrong: `يُعرّف «${p0.term}» بأنه لا علاقة له بـ ${ctx.lesson}.`, fix: `${p0.term}: ${p0.detail}`, distractors: [`${p0.term} يحدث فقط في الفضاء الخارجي`, `لا يمكن ملاحظة ${p0.term} أبداً`] },
      { wrong: `لا يمكن ربط «${ctx.lesson}» بأي مثال في عدن.`, fix: `يرتبط الدرس مباشرة بـ ${ctx.adenContext}.`, distractors: ['الدرس نظري فقط بلا تطبيق', 'لا علاقة للبيئة المحلية بالمنهج'] },
      { wrong: `«${p1.term}» يعني تماماً عكس ${p1.detail.slice(0, 42)}.`, fix: `${p1.term}: ${p1.detail}`, distractors: ['العبارة الخاطئة صحيحة تماماً', 'كلاهما غير صحيح'] }
    ];
    return { questions, pairs, mistakes };
  }

  function generateStandaloneGameHtml(ctx, initialMode = 'wheel', colorOverride = null) {
    const pal = getSubjectPalette(ctx.subject, colorOverride);
    const data = buildGameData(ctx);
    const validModes = ['wheel', 'memory', 'race', 'dragdrop', 'spoterror', 'quiz'];
    const mode = validModes.includes(initialMode) ? initialMode : 'wheel';

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>لعبة تفاعلية — ${escHtml(ctx.lesson)}</title>
<style>
  :root{--p:${pal.primary};--s:${pal.secondary};--a:${pal.accent};--bg:#060B18;--card:rgba(15,23,42,0.78);--bd:rgba(255,255,255,0.12);}
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
  body{margin:0;min-height:100vh;font-family:'IBM Plex Sans Arabic','Cairo','Segoe UI',Tahoma,sans-serif;background:radial-gradient(circle at 20% 15%,${pal.secondary}44,transparent 48%),radial-gradient(circle at 85% 80%,${pal.accent}33,transparent 45%),var(--bg);color:#F8FAFC;padding:14px;display:flex;flex-direction:column;align-items:center;}
  #confetti{position:fixed;inset:0;pointer-events:none;z-index:99;}
  .shell{width:100%;max-width:960px;display:flex;flex-direction:column;gap:12px;position:relative;z-index:2;}
  .hdr{background:var(--card);backdrop-filter:blur(18px);border:1px solid var(--bd);border-top:2px solid var(--a);border-radius:20px;padding:14px 18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;}
  .hdr h1{margin:0;font-size:clamp(1rem,3vw,1.35rem);}
  .hdr small{color:#CBD5E1;font-size:0.8rem;}
  .hud{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}
  .pill{background:rgba(255,255,255,0.08);border:1px solid var(--bd);border-radius:99px;padding:6px 13px;font-weight:700;font-size:0.84rem;display:inline-flex;align-items:center;gap:6px;}
  .modes{display:flex;gap:6px;flex-wrap:wrap;}
  .mbtn{border:1px solid var(--bd);background:rgba(255,255,255,0.06);color:#CBD5E1;padding:8px 13px;border-radius:99px;font-family:inherit;font-size:0.8rem;font-weight:700;cursor:pointer;transition:.2s;}
  .mbtn.active,.mbtn:hover{background:linear-gradient(135deg,var(--s),var(--p));color:#fff;border-color:var(--a);}
  .prog-wrap{height:9px;background:rgba(255,255,255,0.1);border-radius:99px;overflow:hidden;}
  .prog-bar{height:100%;width:0%;background:linear-gradient(90deg,var(--s),var(--a));transition:width .35s cubic-bezier(.22,1,.36,1);}
  .stage{background:var(--card);backdrop-filter:blur(20px);border:1px solid var(--bd);border-radius:22px;padding:20px;min-height:360px;display:flex;flex-direction:column;gap:14px;justify-content:center;}
  .qbox{background:rgba(255,255,255,0.06);border:1px solid var(--bd);border-right:4px solid var(--a);border-radius:16px;padding:16px;font-size:clamp(0.98rem,2.6vw,1.22rem);font-weight:700;line-height:1.6;}
  .opt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;}
  .obtn{min-height:56px;padding:12px 16px;border-radius:15px;border:1.5px solid var(--bd);background:rgba(255,255,255,0.07);color:#F8FAFC;font-family:inherit;font-size:0.95rem;font-weight:600;text-align:right;cursor:pointer;transition:transform .16s,border-color .2s,background .2s;}
  .obtn:hover{border-color:var(--a);transform:translateY(-2px);background:rgba(255,255,255,0.13);}
  .obtn.ok{background:#15803D;border-color:#4ADE80;color:#fff;}
  .obtn.no{background:#B91C1C;border-color:#FCA5A5;color:#fff;}
  .cta{background:linear-gradient(135deg,var(--s),var(--a));color:#060B18;border:none;border-radius:14px;padding:11px 22px;font-family:inherit;font-size:0.95rem;font-weight:800;cursor:pointer;transition:transform .15s;}
  .cta:active{transform:scale(.96);}
  .mem-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;}
  .mcard{min-height:94px;border-radius:15px;border:1.5px solid var(--bd);background:linear-gradient(135deg,var(--p),#0F172A);color:#fff;padding:10px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:0.86rem;cursor:pointer;transition:transform .22s,background .22s;}
  .mcard.open{background:#fff;color:#0F172A;border-color:var(--a);}
  .mcard.done{background:#15803D;color:#fff;border-color:#4ADE80;cursor:default;}
  .track{background:rgba(255,255,255,0.07);border-radius:14px;padding:10px 14px;position:relative;overflow:hidden;border:1px solid var(--bd);}
  .racer{height:16px;border-radius:99px;transition:width .4s cubic-bezier(.22,1,.36,1);}
  .dd-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
  .dd-item{padding:11px 14px;border-radius:13px;background:rgba(255,255,255,0.09);border:1.5px solid var(--bd);cursor:pointer;font-weight:700;font-size:0.88rem;}
  .dd-item.sel{border-color:var(--a);background:rgba(245,158,11,0.2);}
  .dd-slot{padding:12px;border-radius:13px;border:1.5px dashed rgba(255,255,255,0.25);background:rgba(255,255,255,0.04);cursor:pointer;font-size:0.84rem;min-height:66px;}
  .dd-slot.matched{border-style:solid;border-color:#4ADE80;background:rgba(21,128,61,0.25);}
  .fb{font-weight:700;font-size:0.95rem;min-height:26px;text-align:center;}
  @media(max-width:600px){.dd-cols{grid-template-columns:1fr;}}
</style>
</head>
<body>
<canvas id="confetti"></canvas>
<div class="shell">
  <div class="hdr">
    <div>
      <h1>${escHtml(ctx.lesson)}</h1>
      <small>${escHtml(ctx.subject)} · ${escHtml(ctx.grade)} | مدارس سماء عدن الأهلية النموذجية</small>
    </div>
    <div class="hud">
      <span class="pill">⭐ <span id="scoreVal">0</span></span>
      <span class="pill">🔥 <span id="streakVal">0</span></span>
      <button class="pill" id="timerToggle" style="cursor:pointer;color:#F8FAFC;">⏱️ <span id="timerVal">مغلق</span></button>
    </div>
  </div>

  <div class="modes" id="modeBar">
    <button class="mbtn" data-m="wheel">عجلة الحظ</button>
    <button class="mbtn" data-m="quiz">تحدي 2×2</button>
    <button class="mbtn" data-m="memory">البطاقات والذاكرة</button>
    <button class="mbtn" data-m="race">سباق الفرق</button>
    <button class="mbtn" data-m="dragdrop">السحب والتصنيف</button>
    <button class="mbtn" data-m="spoterror">اكتشف الخطأ</button>
  </div>

  <div class="prog-wrap"><div class="prog-bar" id="progBar"></div></div>
  <div class="stage" id="stage"></div>
</div>
<script>
const DATA = ${JSON.stringify(data)};
let mode = ${JSON.stringify(mode)};
let score = 0, streak = 0, qIdx = 0, timerOn = false, sec = 25, tHandle = null;
let teamA = 0, teamB = 0, turnA = true;

// Built-in Web Audio API Synthesizer (Zero External Audio Files!)
let actx = null;
function playTone(freqs, dur = 0.14, type = 'sine') {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.14, actx.currentTime + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + i * 0.09 + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(actx.currentTime + i * 0.09); o.stop(actx.currentTime + i * 0.09 + dur);
    });
  } catch(e){}
}
const sfxOk = () => playTone([523.25, 659.25, 783.99], 0.16, 'triangle');
const sfxNo = () => playTone([220, 185], 0.18, 'sawtooth');
const sfxWin = () => playTone([523, 659, 784, 1046], 0.22, 'triangle');

// Confetti Particle Burst
const cc = document.getElementById('confetti'), c2 = cc.getContext('2d');
let parts = [];
function burstConfetti(n = 65) {
  cc.width = innerWidth; cc.height = innerHeight;
  const cols = ['#38BDF8','#F59E0B','#34D399','#F43F5E','#A78BFA'];
  for (let i = 0; i < n; i++) parts.push({ x: innerWidth/2, y: innerHeight*0.35, vx: (Math.random()-0.5)*14, vy: Math.random()*-12-3, r: 4+Math.random()*5, c: cols[i%cols.length], life: 1 });
  requestAnimationFrame(tickConf);
}
function tickConf() {
  c2.clearRect(0,0,cc.width,cc.height);
  parts = parts.filter(p => p.life > 0);
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.life -= 0.018; c2.globalAlpha = p.life; c2.fillStyle = p.c; c2.fillRect(p.x,p.y,p.r,p.r*1.4); });
  c2.globalAlpha = 1;
  if (parts.length) requestAnimationFrame(tickConf);
}

function updateHud(pct) {
  document.getElementById('scoreVal').textContent = score;
  document.getElementById('streakVal').textContent = streak;
  document.getElementById('progBar').style.width = Math.min(100, Math.max(0, pct)) + '%';
}

document.getElementById('timerToggle').onclick = () => {
  timerOn = !timerOn;
  clearInterval(tHandle);
  if (timerOn) {
    sec = 25; document.getElementById('timerVal').textContent = sec + 'ث';
    tHandle = setInterval(() => {
      sec--; document.getElementById('timerVal').textContent = sec + 'ث';
      if (sec <= 0) { sfxNo(); sec = 25; }
    }, 1000);
  } else document.getElementById('timerVal').textContent = 'مغلق';
};

document.querySelectorAll('#modeBar .mbtn').forEach(b => {
  b.onclick = () => { mode = b.dataset.m; qIdx = 0; render(); };
});

function render() {
  document.querySelectorAll('#modeBar .mbtn').forEach(b => b.classList.toggle('active', b.dataset.m === mode));
  const st = document.getElementById('stage');
  if (mode === 'wheel') renderWheel(st);
  else if (mode === 'memory') renderMemory(st);
  else if (mode === 'race') renderRace(st);
  else if (mode === 'dragdrop') renderDragDrop(st);
  else if (mode === 'spoterror') renderSpotError(st);
  else renderQuiz(st);
}

function renderQuiz(st) {
  const qs = DATA.questions;
  if (qIdx >= qs.length) {
    sfxWin(); burstConfetti(110); updateHud(100);
    st.innerHTML = '<div style="text-align:center;padding:24px;"><h2>أحسنت يا بطل! اكتمل التحدي 🎉</h2><p>مجموع النقاط: <strong>' + score + '</strong></p><button class="cta" onclick="qIdx=0;render()">إعادة اللعب</button></div>';
    return;
  }
  const q = qs[qIdx];
  updateHud((qIdx / qs.length) * 100);
  st.innerHTML = '<div class="qbox">س' + (qIdx+1) + ': ' + q.q + '</div><div class="opt-grid" id="og"></div><div class="fb" id="fb"></div>';
  const og = document.getElementById('og');
  q.options.forEach((o, i) => {
    const b = document.createElement('button'); b.className = 'obtn'; b.textContent = ['أ','ب','ج','د'][i] + ') ' + o;
    b.onclick = () => {
      if (i === q.correct) { b.classList.add('ok'); score += 10; streak++; sfxOk(); burstConfetti(45); document.getElementById('fb').textContent = 'إجابة رائعة! +10 نقاط'; setTimeout(() => { qIdx++; render(); }, 950); }
      else { b.classList.add('no'); streak = 0; sfxNo(); document.getElementById('fb').textContent = 'حاول مجدداً — تلميح: ' + q.hint; }
      updateHud(((qIdx + (i===q.correct?1:0)) / qs.length) * 100);
    };
    og.appendChild(b);
  });
}

function renderWheel(st) {
  st.innerHTML = '<div style="display:flex;flex-direction:column;align-items:center;gap:12px;"><canvas id="wcv" width="260" height="260"></canvas><button class="cta" id="spinBtn">أدِر عجلة الحظ</button></div><div id="wq"></div>';
  const wcv = document.getElementById('wcv'), ctx2 = wcv.getContext('2d');
  const cols = ['#0284C7','#0D9488','#D97706','#7C3AED','#E11D48'];
  let ang = 0;
  function drawW() {
    ctx2.clearRect(0,0,260,260);
    const n = DATA.questions.length, arc = (Math.PI*2)/n;
    for (let i=0;i<n;i++) {
      ctx2.beginPath(); ctx2.moveTo(130,130); ctx2.arc(130,130,118,ang+i*arc,ang+(i+1)*arc); ctx2.fillStyle=cols[i%cols.length]; ctx2.fill(); ctx2.strokeStyle='#060B18'; ctx2.lineWidth=3; ctx2.stroke();
      ctx2.save(); ctx2.translate(130,130); ctx2.rotate(ang+i*arc+arc/2); ctx2.fillStyle='#fff'; ctx2.font='bold 18px sans-serif'; ctx2.fillText('س'+(i+1), 58, 6); ctx2.restore();
    }
    ctx2.fillStyle='#F59E0B'; ctx2.beginPath(); ctx2.moveTo(130,2); ctx2.lineTo(120,22); ctx2.lineTo(140,22); ctx2.fill();
  }
  drawW();
  document.getElementById('spinBtn').onclick = () => {
    let sp = 0.42 + Math.random()*0.25;
    const anim = () => {
      ang += sp; sp *= 0.96; drawW();
      if (sp > 0.008) requestAnimationFrame(anim);
      else {
        const picked = Math.floor(Math.random()*DATA.questions.length);
        const q = DATA.questions[picked];
        const wq = document.getElementById('wq');
        wq.innerHTML = '<div class="qbox">' + q.q + '</div><div class="opt-grid" id="wog" style="margin-top:10px;"></div><div class="fb" id="wfb"></div>';
        q.options.forEach((o,i) => {
          const b = document.createElement('button'); b.className='obtn'; b.textContent=o;
          b.onclick = () => {
            if (i===q.correct){ b.classList.add('ok'); score+=15; streak++; sfxOk(); burstConfetti(55); document.getElementById('wfb').textContent='بطل! +15 نقطة'; updateHud(Math.min(100,score)); }
            else { b.classList.add('no'); streak=0; sfxNo(); document.getElementById('wfb').textContent='جرّب خياراً آخر!'; }
          };
          document.getElementById('wog').appendChild(b);
        });
      }
    };
    anim();
  };
}

function renderMemory(st) {
  const deck = [];
  DATA.pairs.forEach((p, idx) => { deck.push({ id: idx, txt: p.term }); deck.push({ id: idx, txt: p.detail }); });
  deck.sort(() => Math.random() - 0.5);
  let open = [], matched = 0;
  updateHud(0);
  st.innerHTML = '<div style="text-align:center;color:#CBD5E1;font-size:0.88rem;">اقلب بطاقتين متطابقتين (المصطلح مع شرحه)</div><div class="mem-grid" id="mg"></div>';
  const mg = document.getElementById('mg');
  deck.forEach((c) => {
    const el = document.createElement('button'); el.className='mcard'; el.textContent='؟';
    el.onclick = () => {
      if (el.classList.contains('open') || el.classList.contains('done') || open.length === 2) return;
      el.classList.add('open'); el.textContent = c.txt; open.push({ el, c });
      if (open.length === 2) {
        if (open[0].c.id === open[1].c.id) {
          open.forEach(x => x.el.classList.add('done')); matched++; score += 15; streak++; sfxOk(); burstConfetti(35);
          updateHud((matched / DATA.pairs.length) * 100); open = [];
          if (matched === DATA.pairs.length) { sfxWin(); burstConfetti(100); }
        } else {
          sfxNo(); streak = 0;
          setTimeout(() => { open.forEach(x => { x.el.classList.remove('open'); x.el.textContent='؟'; }); open = []; }, 800);
        }
      }
    };
    mg.appendChild(el);
  });
}

function renderRace(st) {
  const q = DATA.questions[qIdx % DATA.questions.length];
  st.innerHTML = '<div class="track"><div style="margin-bottom:4px;font-weight:700;">فريق الصقور ('+teamA+'%)</div><div class="racer" style="width:'+teamA+'%;background:linear-gradient(90deg,#38BDF8,#2563EB);"></div></div>' +
    '<div class="track"><div style="margin-bottom:4px;font-weight:700;">فريق النجوم ('+teamB+'%)</div><div class="racer" style="width:'+teamB+'%;background:linear-gradient(90deg,#F59E0B,#E11D48);"></div></div>' +
    '<div style="text-align:center;font-weight:800;color:var(--a);">الدور الآن: ' + (turnA ? 'فريق الصقور' : 'فريق النجوم') + '</div>' +
    '<div class="qbox">' + q.q + '</div><div class="opt-grid" id="rog"></div>';
  q.options.forEach((o,i) => {
    const b = document.createElement('button'); b.className='obtn'; b.textContent=o;
    b.onclick = () => {
      if (i===q.correct){ if(turnA) teamA=Math.min(100,teamA+25); else teamB=Math.min(100,teamB+25); score+=10; sfxOk(); burstConfetti(45); }
      else sfxNo();
      turnA = !turnA; qIdx++; updateHud(Math.max(teamA,teamB));
      if (teamA>=100 || teamB>=100){ sfxWin(); burstConfetti(120); st.innerHTML='<div style="text-align:center;padding:24px;"><h2>فاز '+(teamA>=100?'فريق الصقور':'فريق النجوم')+'! 🏆</h2><button class="cta" onclick="teamA=0;teamB=0;render()">سباق جديد</button></div>'; }
      else renderRace(st);
    };
    document.getElementById('rog').appendChild(b);
  });
}

function renderDragDrop(st) {
  let selIdx = null, done = 0;
  const shuffled = DATA.pairs.map((p, i) => ({ ...p, idx: i })).sort(() => Math.random() - 0.5);
  updateHud(0);
  st.innerHTML = '<div style="text-align:center;color:#CBD5E1;font-size:0.86rem;">اختر أو اسحب المصطلح من اليمين وضعه في بطاقة الشرح المناسبة على اليسار</div><div class="dd-cols"><div id="ddTerms" style="display:flex;flex-direction:column;gap:8px;"></div><div id="ddSlots" style="display:flex;flex-direction:column;gap:8px;"></div></div><div class="fb" id="ddfb"></div>';
  const tBox = document.getElementById('ddTerms'), sBox = document.getElementById('ddSlots');
  DATA.pairs.forEach((p, i) => {
    const it = document.createElement('div'); it.className='dd-item'; it.textContent = p.term; it.draggable = true;
    it.ondragstart = () => { selIdx = i; };
    it.onclick = () => { document.querySelectorAll('.dd-item').forEach(x=>x.classList.remove('sel')); it.classList.add('sel'); selIdx = i; };
    tBox.appendChild(it);
  });
  shuffled.forEach((p) => {
    const sl = document.createElement('div'); sl.className='dd-slot'; sl.innerHTML = '<div>'+p.detail+'</div>';
    const tryDrop = () => {
      if (selIdx === null || sl.classList.contains('matched')) return;
      if (selIdx === p.idx) {
        sl.classList.add('matched'); sl.innerHTML = '<strong>✔ '+p.term+'</strong><div style="font-size:0.78rem;margin-top:4px;">'+p.detail+'</div>';
        done++; score += 15; streak++; sfxOk(); burstConfetti(40); updateHud((done/DATA.pairs.length)*100);
        document.getElementById('ddfb').textContent = 'تطابق ممتاز!'; selIdx = null;
        if (done === DATA.pairs.length) { sfxWin(); burstConfetti(100); }
      } else { sfxNo(); streak = 0; document.getElementById('ddfb').textContent = 'ليس هذا المكان المناسب — جرّب بطاقة أخرى!'; }
    };
    sl.ondragover = (e) => e.preventDefault();
    sl.ondrop = tryDrop; sl.onclick = tryDrop;
    sBox.appendChild(sl);
  });
}

function renderSpotError(st) {
  const m = DATA.mistakes[qIdx % DATA.mistakes.length];
  const opts = [m.fix, ...m.distractors].sort(() => Math.random() - 0.5);
  st.innerHTML = '<div style="color:#FCA5A5;font-weight:700;font-size:0.86rem;">اكتشف الخطأ في العبارة التالية واختر التصويب الصحيح:</div><div class="qbox" style="border-right-color:#F43F5E;">«' + m.wrong + '»</div><div class="opt-grid" id="sog"></div><div class="fb" id="sfb"></div>';
  opts.forEach((o) => {
    const b = document.createElement('button'); b.className='obtn'; b.textContent=o;
    b.onclick = () => {
      if (o === m.fix) { b.classList.add('ok'); score+=15; streak++; sfxOk(); burstConfetti(50); document.getElementById('sfb').textContent='تصويب عبقري! +15 نقطة'; setTimeout(()=>{ qIdx++; updateHud((qIdx/DATA.mistakes.length)*100); renderSpotError(st); }, 950); }
      else { b.classList.add('no'); streak=0; sfxNo(); document.getElementById('sfb').textContent='هذا ليس التصويب الأدق — جرّب مجدداً!'; }
    };
    document.getElementById('sog').appendChild(b);
  });
}

render();
</script>
</body>
</html>`;
  }

  // ==================== 3. EDITORIAL LESSON PLAN & ASSESSMENT GENERATORS ====================
  function generateLessonPlan(ctx) {
    const stage = AGE_STAGES[ctx.stage] || AGE_STAGES.upper;
    const pal = getSubjectPalette(ctx.subject);
    const points = parsePoints(ctx.content);
    const dur = Math.max(20, Number(ctx.duration) || 45);
    const tIntro = Math.round(dur * 0.12);
    const tExplain = Math.round(dur * 0.42);
    const tActivity = Math.round(dur * 0.28);
    const tEval = Math.max(5, dur - tIntro - tExplain - tActivity);
    const todayStr = new Date().toLocaleDateString('ar-YE');

    const objectives = [
      `معرفي: أن يفسّر الطالب مفهوم «${points[0].term}» ومكونات درس «${ctx.lesson}» بلغة سليمة ودقة لا تقل عن 90%.`,
      `مهاري: أن يطبّق الطالب مفاهيم «${ctx.lesson}» في نشاط صفي تعاوني من واقع البيئة العدنية.`,
      `وجداني: أن يُقدّر الطالب أهمية «${ctx.lesson}» في حياتنا اليومية في عدن واليمن.`
    ];

    const timeline = [
      [`التمهيد التشويقي (${tIntro} د)`, `طرح مشهد وسؤال يربط «${ctx.lesson}» بـ ${ctx.adenContext}.`, 'يتأمل المشهد ويجيب عن سؤال التمهيد.', `كيف نلاحظ أثر «${ctx.lesson}» يومياً في ${ctx.adenContext}؟`],
      [`العرض والشرح (${tExplain} د)`, `شرح المحاور الرئيسة بالتدرّج عبر العرض البصري: ${points.map((p) => p.term).join('، ')}.`, 'يتابع العرض ويدوّن المصطلحات ويستنتج الأمثلة.', points.map((p) => `• ${p.term}: ${p.detail}`).join('\n')],
      [`النشاط والتمايز (${tActivity} د)`, 'تفعيل اللعبة التفاعلية وتوجيه المجموعات حسب مسارات الفروق الفردية.', 'ينفذ مهمة مساره ويشارك النتيجة على السبورة.', `الاستراتيجيات: ${stage.strategies.join(' + ')}.`],
      [`التقويم والغلق (${tEval} د)`, 'توزيع بطاقة خروج سريعة وتقديم تغذية راجعة مشجّعة.', 'يلخّص أبرز ما تعلمه في جملة واحدة.', `الواجب: كتابة مثالين من بيئة عدن حول «${ctx.lesson}».`]
    ];

    const diff = {
      support: `مسار البداية (الدعم): بطاقة مصوّرة وتلميح بصري لمطابقة «${points[0].term}» بمعناه البسيط.`,
      core: `مسار الإتقان (الأساسي): تطبيق مباشر لمفاهيم الكتاب المدرسي حول (${points.slice(0, 3).map((p) => p.term).join('، ')}).`,
      challenge: `مسار التحدي (الإثراء): تحليل موقف واقعي من ${ctx.adenContext} وابتكار تطبيق عملي جديد.`
    };

    const docxSpec = {
      title: `خطة تحضير درس يومية: ${ctx.lesson}`,
      subtitle: `${ctx.unit} · ${ctx.grade}`,
      primaryColor: pal.primary,
      accentColor: pal.accent,
      metaPairs: [
        ['المادة', ctx.subject],
        ['الصف', ctx.grade],
        ['الدرس', ctx.lesson],
        ['الزمن', `${dur} دقيقة`],
        ['التاريخ', todayStr]
      ],
      sections: [
        {
          callout: {
            title: 'التمهيد التشويقي والربط البيئي',
            lines: [timeline[0][3], `الربط ببيئة عدن واليمن: ${ctx.adenContext}`],
            accent: pal.accent,
            fill: 'FDF8EE'
          }
        },
        { heading: 'أولاً: الأهداف السلوكية القابلة للقياس', bullets: objectives },
        {
          heading: 'ثانياً: سير الدرس وتوزيع الحصة بالدقائق',
          table: { headers: ['المرحلة والزمن', 'دور المعلم', 'دور الطالب', 'المحتوى والأنشطة'], rows: timeline, headerFill: pal.primary }
        },
        {
          heading: 'ثالثاً: مراعاة الفروق الفردية والتمايز',
          callout: {
            title: 'مسارات التمايز التربوي الثلاثة',
            lines: [diff.support, diff.core, diff.challenge],
            accent: pal.secondary,
            fill: 'F0F9FF'
          }
        },
        {
          heading: 'رابعاً: التقويم الختامي والواجب المنزلي',
          callout: {
            title: 'بطاقة الخروج والغلق',
            lines: [timeline[3][3]],
            accent: '15803D',
            fill: 'F0FDF4'
          }
        }
      ]
    };

    const markdown = `# خطة تحضير درس: ${ctx.lesson}\n- المادة: ${ctx.subject} | الصف: ${ctx.grade} | الزمن: ${dur} دقيقة\n\n## الأهداف\n${objectives.map((o) => `- ${o}`).join('\n')}`;
    return { objectives, timeline, diff, stage, palette: pal, markdown, docxSpec };
  }

  function generateAssessment(ctx, difficulty = 'standard') {
    const pal = getSubjectPalette(ctx.subject);
    const pts = parsePoints(ctx.content);
    const p0 = pts[0], p1 = pts[1] || p0, p2 = pts[2] || p1, p3 = pts[3] || p0;

    let allQs;
    if (difficulty === 'hard') {
      allQs = [
        { q: `حلّل العلاقة السببية بين «${p0.term}» و«${p1.term}» في درس «${ctx.lesson}» واختر الاستنتاج الأدق:`, options: [`يؤدي ${p0.term} مباشرة إلى تهيئة حدوث ${p1.term} بتسلسل متكامل`, 'لا توجد أي علاقة علمية بينهما', 'يحدثان بشكل عشوائي دون رابط', 'أحدهما يلغي الآخر تماماً'], correct: 0, bloom: 'تحليل (متقدم)', pts: 3 },
        { q: `افترض توقّف «${p2.term}» في بيئة (${ctx.adenContext})؛ ما الأثر المتوقع بدقة؟`, options: [`تختل منظومة «${ctx.lesson}» وتتأثر النتائج المرتبطة بـ ${p2.term}`, 'لا يتغير أي شيء في الواقع', 'تتحسن النتائج تلقائياً بلا سبب', 'ينطبق هذا على المختبر فقط'], correct: 0, bloom: 'تقويم واستنتاج', pts: 3 },
        { q: `اكتشف العبارة التي تحتوي على خطأ مفهومي حول «${p3.term}» وصوّبها:`, options: [`الخلط بين ${p0.term} و${p3.term} هو الخطأ، والصواب: ${p3.detail}`, 'كل المفاهيم متطابقة ولا فرق بينها', 'لا حاجة للتمييز بين مراحل الدرس', 'التطبيق العملي غير مهم'], correct: 0, bloom: 'تفكير ناقد', pts: 2 },
        { q: `صمّم حلاً عملياً يوظف «${ctx.lesson}» لحل تحدٍّ واقعي في عدن:`, options: [`الاعتماد على ${p0.term} و${p1.term} بخطة منظمة ومستدامة`, 'تجاهل المعطيات العلمية', 'الاكتفاء بالتخمين دون دليل', 'تأجيل الحل دون دراسة'], correct: 0, bloom: 'ابتكار وإبداع', pts: 2 }
      ];
    } else {
      allQs = [
        { q: `ما المفهوم الذي يعبّر عنه الوصف: «${p0.detail}»؟`, options: [p0.term, p1.term === p0.term ? 'مفهوم غير مرتبط' : p1.term, p2.term === p0.term ? 'افتراض نظري' : p2.term], correct: 0, bloom: 'تذكّر (البداية)', pts: 2 },
        { q: `أيّ العبارات التالية تصف «${p1.term}» بدقة؟`, options: [p1.detail, p0.detail === p1.detail ? 'عبارة غير دقيقة' : p0.detail, 'عملية عشوائية بلا سبب'], correct: 0, bloom: 'فهم (الإتقان)', pts: 2 },
        { q: `ما الفكرة المرتبطة بـ «${p2.term}» في درسنا؟`, options: [p2.detail, 'لا علاقة لها بالمنهج', 'تحدث بعكس القاعدة دائماً'], correct: 0, bloom: 'تطبيق (الإتقان)', pts: 3 },
        { q: `كيف نلاحظ تطبيق «${ctx.lesson}» في (${ctx.adenContext})؟`, options: [`من خلال ربط ${p0.term} و${p1.term} و${p2.term} بواقعنا اليومي`, 'بالحفظ المجرد دون فهم', 'لا يوجد تطبيق عملي للدرس'], correct: 0, bloom: 'تحليل (التحدي)', pts: 3 }
      ];
    }

    const totalPts = allQs.reduce((s, q) => s + q.pts, 0);
    const docxSpec = {
      title: `ورقة عمل واختبار تقويمي: ${ctx.lesson}`,
      subtitle: `${ctx.subject} · ${ctx.grade} · الدرجة الكلية: ${totalPts} درجات`,
      primaryColor: pal.primary,
      accentColor: pal.accent,
      metaPairs: [
        ['اسم الطالب', '..................................'],
        ['الصف', ctx.grade],
        ['المادة', ctx.subject],
        ['الدرجة', `...... / ${totalPts}`]
      ],
      sections: [
        { heading: 'أولاً: أسئلة الاختيار من متعدد (ضع دائرة حول الإجابة الصحيحة)', examQuestions: allQs },
        {
          heading: 'ثانياً: سؤال التفكير الناقد والتطبيق (اكتب إجابتك بخط واضح)',
          examQuestions: [{
            q: `اشرح بأسلوبك كيف نلاحظ تطبيق «${ctx.lesson}» في (${ctx.adenContext})، واذكر فائدة عملية واحدة:`,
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
            lines: allQs.map((q, i) => `س${i + 1} (${q.pts} درجات): ${q.options[q.correct]}`),
            accent: '15803D',
            fill: 'F0FDF4'
          },
          table: {
            headers: ['رقم السؤال', 'المستوى المهاري', 'الإجابة الصحيحة', 'الدرجة'],
            rows: allQs.map((q, i) => [String(i + 1), q.bloom, q.options[q.correct], String(q.pts)]),
            headerFill: '15803D'
          }
        }
      ]
    };

    const quizHtml = generateStandaloneGameHtml(ctx, 'quiz');
    return { analysis: { concepts: pts.map((p) => p.term) }, allQs, docxSpec, quizHtml, difficulty };
  }

  // ==================== 4. TRUE VISUAL RTL SVG INFOGRAPHIC & BEZIER CONCEPT MAP ENGINE ====================
  function wrapLines(text, maxChars) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > maxChars && cur) { lines.push(cur); cur = w; }
      else cur = (cur + ' ' + w).trim();
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function svgTextLines(lines, x, y, lineH, attrs) {
    return lines.map((ln, i) => `<text x="${x}" y="${y + i * lineH}" ${attrs}>${escHtml(ln)}</text>`).join('');
  }

  function generateVisualSvg(ctx, mode = 'infographic', colorOverride = null) {
    const pal = getSubjectPalette(ctx.subject, colorOverride);
    const pts = parsePoints(ctx.content).slice(0, 4);
    while (pts.length < 4) pts.push(pts[pts.length - 1]);
    const W = 1280, H = 720;
    const cardAccents = [pal.primary, pal.secondary, pal.accent, '#2563EB'];

    let bodySvg = '';

    if (mode === 'concept-map') {
      // True Hierarchical Concept Map with Smooth Cubic Bezier Curves!
      const cx = 640, cy = 365;
      const nodes = [
        { x: 1030, y: 225, pt: pts[0], col: cardAccents[0] },
        { x: 250,  y: 225, pt: pts[1], col: cardAccents[1] },
        { x: 1030, y: 525, pt: pts[2], col: cardAccents[2] },
        { x: 250,  y: 525, pt: pts[3], col: cardAccents[3] }
      ];

      // Smooth Cubic Bezier Connectors
      const curves = nodes.map((n) => {
        const ctrlX = (cx + n.x) / 2;
        return `<path d="M ${cx} ${cy} C ${ctrlX} ${cy}, ${ctrlX} ${n.y}, ${n.x} ${n.y}" fill="none" stroke="${n.col}" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
                <circle cx="${n.x > cx ? n.x - 185 : n.x + 185}" cy="${n.y}" r="7" fill="${n.col}"/>`;
      }).join('');

      // Outer Branch Cards
      const nodeCards = nodes.map((n, idx) => {
        const bx = n.x - 190, by = n.y - 76;
        const lines = wrapLines(n.pt.detail, 34).slice(0, 3);
        return `
          <g filter="url(#softShadow)">
            <rect x="${bx}" y="${by}" width="380" height="152" rx="20" fill="#FFFFFF" stroke="${n.col}" stroke-width="2.5"/>
            <rect x="${bx}" y="${by}" width="380" height="10" rx="5" fill="${n.col}"/>
            <circle cx="${bx + 344}" cy="${by + 42}" r="18" fill="${n.col}"/>
            <text x="${bx + 344}" y="${by + 48}" text-anchor="middle" fill="#FFFFFF" font-size="16" font-weight="800">${idx + 1}</text>
            <text x="${bx + 314}" y="${by + 48}" text-anchor="end" fill="${pal.primary}" font-size="20" font-weight="800">${escHtml(n.pt.term.slice(0, 26))}</text>
            ${svgTextLines(lines, bx + 356, by + 84, 24, `text-anchor="end" fill="#334155" font-size="15.5" font-weight="500"`)}
          </g>`;
      }).join('');

      // Central Glowing Hub Node
      const hubLines = wrapLines(ctx.lesson, 18).slice(0, 2);
      const hub = `
        <g filter="url(#hubShadow)">
          <circle cx="${cx}" cy="${cy}" r="112" fill="${pal.primary}" stroke="${pal.accent}" stroke-width="6"/>
          <circle cx="${cx}" cy="${cy}" r="98" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-dasharray="6 5"/>
          <text x="${cx}" y="${cy - 44}" text-anchor="middle" fill="${pal.accent}" font-size="14" font-weight="700">خريطة المفاهيم</text>
          ${svgTextLines(hubLines, cx, cy - 6, 30, `text-anchor="middle" fill="#FFFFFF" font-size="23" font-weight="800"`)}
          <text x="${cx}" y="${cy + 58}" text-anchor="middle" fill="#CBD5E1" font-size="13.5" font-weight="600">${escHtml(ctx.subject)}</text>
        </g>`;

      bodySvg = curves + nodeCards + hub;
    } else {
      // Modern Infographic Bento Grid (4 rich cards with top bars + Aden Callout Ribbon)
      const cards = pts.map((pt, idx) => {
        const col = idx % 2; // 0 = right, 1 = left
        const row = Math.floor(idx / 2);
        const x = col === 0 ? 660 : 52;
        const y = 158 + row * 212;
        const acc = cardAccents[idx];
        const lines = wrapLines(pt.detail, 46).slice(0, 3);
        return `
          <g filter="url(#softShadow)">
            <rect x="${x}" y="${y}" width="568" height="190" rx="20" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.8"/>
            <rect x="${x + 556}" y="${y + 18}" width="12" height="154" rx="6" fill="${acc}"/>
            <circle cx="${x + 516}" cy="${y + 52}" r="24" fill="${acc}"/>
            <text x="${x + 516}" y="${y + 60}" text-anchor="middle" fill="#FFFFFF" font-size="20" font-weight="800">0${idx + 1}</text>
            <text x="${x + 478}" y="${y + 59}" text-anchor="end" fill="${pal.primary}" font-size="23" font-weight="800">${escHtml(pt.term.slice(0, 34))}</text>
            ${svgTextLines(lines, x + 536, y + 104, 29, `text-anchor="end" fill="#334155" font-size="17.5" font-weight="500"`)}
          </g>`;
      }).join('');

      // Aden Environmental Callout Strip
      const adenStrip = `
        <g filter="url(#softShadow)">
          <rect x="52" y="586" width="1176" height="62" rx="16" fill="${pal.primary}"/>
          <rect x="1216" y="586" width="12" height="62" rx="6" fill="${pal.accent}"/>
          <text x="1194" y="624" text-anchor="end" fill="#FFFFFF" font-size="18.5" font-weight="700">الربط ببيئة عدن واليمن: ${escHtml(ctx.adenContext)}</text>
          <text x="82" y="624" text-anchor="start" fill="${pal.accent}" font-size="16" font-weight="700">${escHtml(ctx.school)}</text>
        </g>`;

      bodySvg = cards + adenStrip;
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="font-family:'IBM Plex Sans Arabic','Cairo','Segoe UI',Tahoma,sans-serif;">
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${pal.bg}"/>
          <stop offset="100%" stop-color="#FFFFFF"/>
        </linearGradient>
        <linearGradient id="hdrGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${pal.secondary}"/>
          <stop offset="100%" stop-color="${pal.primary}"/>
        </linearGradient>
        <filter id="softShadow" x="-8%" y="-8%" width="116%" height="120%">
          <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#0F172A" flood-opacity="0.09"/>
        </filter>
        <filter id="hubShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="10" stdDeviation="16" flood-color="${pal.primary}" flood-opacity="0.28"/>
        </filter>
      </defs>

      <!-- Canvas Backdrop -->
      <rect width="${W}" height="${H}" fill="url(#bgGrad)"/>
      <circle cx="90" cy="640" r="180" fill="${pal.soft}" opacity="0.5"/>
      <circle cx="1200" cy="140" r="150" fill="${pal.soft}" opacity="0.45"/>

      <!-- Editorial Header Banner -->
      <rect x="0" y="0" width="${W}" height="126" fill="url(#hdrGrad)"/>
      <rect x="0" y="120" width="${W}" height="7" fill="${pal.accent}"/>
      <text x="1228" y="56" text-anchor="end" fill="#FFFFFF" font-size="33" font-weight="800">${escHtml(ctx.lesson)}</text>
      <text x="1228" y="96" text-anchor="end" fill="#E2E8F0" font-size="18" font-weight="600">${escHtml(ctx.subject)} · ${escHtml(ctx.grade)} · ${escHtml(ctx.unit)}</text>
      <rect x="52" y="34" width="236" height="48" rx="24" fill="${pal.accent}"/>
      <text x="170" y="65" text-anchor="middle" fill="#0F172A" font-size="17" font-weight="800">${mode === 'concept-map' ? 'خريطة مفاهيم بصرية' : 'إنفوجرافيك الدرس'}</text>

      ${bodySvg}

      <!-- Footer -->
      <text x="640" y="694" text-anchor="middle" fill="#64748B" font-size="14" font-weight="600">سما AI · مدارس سماء عدن الأهلية النموذجية — المنهج اليمني المعتمد</text>
    </svg>`;

    return { svg, palette: pal, mode };
  }

  function svgToPngBytes(svgString, width = 1920, height = 1080) {
    return new Promise((resolve, reject) => {
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = width; canvas.height = height;
          const c2d = canvas.getContext('2d');
          c2d.fillStyle = '#FFFFFF';
          c2d.fillRect(0, 0, width, height);
          c2d.drawImage(img, 0, 0, width, height);
          URL.revokeObjectURL(url);
          const bin = atob(canvas.toDataURL('image/png').split(',')[1]);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          resolve(bytes);
        } catch (err) { URL.revokeObjectURL(url); reject(err); }
      };
      img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }

  // ==================== 5. VOICE & SONGS GENERATOR ====================
  function generateAudioScripts(ctx, mode) {
    const stage = AGE_STAGES[ctx.stage] || AGE_STAGES.upper;
    const points = parsePoints(ctx.content);
    let directed = '', clean = '';

    if (mode === 'song') {
      directed = `[إيقاع إنشادي تعليمي مرح — 108 BPM]\n\n[اللازمة]\nهَيَّا نَتَعَلَّمْ يَا أَصْحَابْ ** دَرْسَ «${ctx.lesson}» فِي الْكِتَابْ\nمِنْ عَدَنَ الْحُلْوَةِ نَنْطَلِقُ ** وَبِنُورِ الْعِلْمِ نَتَأَلَّقُ!\n\n[المقطع الأول]\nأَوَّلُ فِكْرَةٍ نَفْهَمُهَا ** «${points[0].term}» نُتْقِنُهَا\n${points[0].detail}\n\n[المقطع الثاني]\nثُمَّ «${(points[1] || points[0]).term}» بَعْدَهَا ** وَ«${(points[2] || points[0]).term}» يُكْمِلُهَا\nفِي ${ctx.adenContext} نَرَاهَا ** آيَاتُ عِلْمٍ مَا أَبْهَاهَا!`;
      clean = `هَيَّا نَتَعَلَّمْ يَا أَصْحَابْ، دَرْسَ ${ctx.lesson} فِي الْكِتَابْ. أَوَّلُ فِكْرَةٍ نَفْهَمُهَا، ${points[0].term}: ${points[0].detail}. ثُمَّ ${(points[1] || points[0]).term} بَعْدَهَا، فِي ${ctx.adenContext} نَرَاهَا.`;
    } else if (mode === 'story') {
      directed = `[قصة قصيرة من بيئة عدن — ${stage.label}]\n\nفِي صَبَاحٍ جَمِيلٍ بِمَدِينَةِ عَدَنَ قُرْبَ (${ctx.adenContext})، سَأَلَتْ أَرْوَى أَخَاهَا سَالِماً: كَيْفَ يَرْتَبِطُ هَذَا الْمَشْهَدُ بِدَرْسِنَا «${ctx.lesson}»؟\nابْتَسَمَ الْمُعَلِّمُ وَقَالَ: أَوَّلاً نُلَاحِظُ «${points[0].term}»: ${points[0].detail}. وَبَعْدَهَا يَأْتِي «${(points[1] || points[0]).term}»: ${(points[1] || points[0]).detail}.`;
      clean = `فِي صَبَاحٍ جَمِيلٍ بِمَدِينَةِ عَدَنَ قُرْبَ ${ctx.adenContext}، تَعَلَّمَ سَالِمٌ وَأَرْوَى دَرْسَ ${ctx.lesson}. أَوَّلاً ${points[0].term}: ${points[0].detail}.`;
    } else {
      directed = `[تعليق صوتي تعليمي — ${stage.label}]\n\nأَهْلاً بِكُمْ فِي دَرْسِ الْيَوْمِ «${ctx.lesson}».\n` +
        points.map((p, i) => `[${i + 1}] ${p.term}: ${p.detail}`).join('\n') +
        `\n\nنَرَى هَذَا الدَّرْسَ حَيّاً فِي ${ctx.adenContext}.`;
      clean = `أَهْلاً بِكُمْ فِي دَرْسِ ${ctx.lesson}. ` + points.map((p) => `${p.term}: ${p.detail}.`).join(' ');
    }
    return { directed, clean, rate: stage.ttsRate };
  }

  // ==================== 6. VIDEO MONTAGE CANVAS ANIMATOR ====================
  function roundRectPath(c2d, x, y, w, h, r) {
    c2d.beginPath(); c2d.moveTo(x + r, y); c2d.arcTo(x + w, y, x + w, y + h, r); c2d.arcTo(x + w, y + h, x, y + h, r); c2d.arcTo(x, y + h, x, y, r); c2d.arcTo(x, y, x + w, y, r); c2d.closePath();
  }
  function wrapCanvasText(c2d, text, maxW) {
    const words = String(text || '').split(/\s+/); const lines = []; let cur = '';
    for (const w of words) { const test = cur ? cur + ' ' + w : w; if (c2d.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; }
    if (cur) lines.push(cur); return lines;
  }

  function renderVideoFrame(canvas, ctx, styleObj, progress) {
    const points = parsePoints(ctx.content);
    const c2d = canvas.getContext('2d');
    const W = canvas.width = styleObj.w;
    const H = canvas.height = styleObj.h;
    c2d.direction = 'rtl';
    c2d.fillStyle = styleObj.bg; c2d.fillRect(0, 0, W, H);
    const scenes = [
      { title: ctx.lesson, body: `${ctx.subject} — ${ctx.grade}`, tag: 'مقدمة الدرس' },
      ...points.slice(0, 3).map((p, i) => ({ title: `${i + 1}. ${p.term}`, body: p.detail, tag: `المحور ${i + 1}` })),
      { title: 'خلاصة الدرس', body: `الربط البيئي: ${ctx.adenContext}`, tag: 'خاتمة' }
    ];
    const sceneIndex = Math.min(scenes.length - 1, Math.floor(progress * scenes.length));
    const ease = Math.min(1, ((progress * scenes.length) - sceneIndex) * 3.2);
    const scene = scenes[sceneIndex];

    const tagW = Math.min(W - 60, 240);
    roundRectPath(c2d, (W - tagW) / 2, H * 0.12, tagW, 42, 21);
    c2d.fillStyle = styleObj.accent; c2d.fill();
    c2d.fillStyle = '#FFFFFF'; c2d.font = '700 19px Cairo, Tahoma'; c2d.textAlign = 'center';
    c2d.fillText(scene.tag, W / 2, H * 0.12 + 28);

    c2d.save(); c2d.globalAlpha = ease;
    c2d.fillStyle = styleObj.text; c2d.font = `800 ${W < 600 ? 28 : 40}px Cairo, Tahoma`;
    wrapCanvasText(c2d, scene.title, W - 70).forEach((ln, i) => c2d.fillText(ln, W / 2, H * 0.34 + i * 44));
    const boxW = W - 72, boxH = H * 0.28, boxY = H * 0.50;
    roundRectPath(c2d, 36, boxY, boxW, boxH, 20);
    c2d.fillStyle = 'rgba(255,255,255,0.12)'; c2d.fill();
    c2d.strokeStyle = styleObj.secondary; c2d.lineWidth = 2; c2d.stroke();
    c2d.fillStyle = styleObj.text; c2d.font = `600 ${W < 600 ? 19 : 24}px Cairo, Tahoma`;
    wrapCanvasText(c2d, scene.body, boxW - 44).slice(0, 4).forEach((ln, i) => c2d.fillText(ln, W / 2, boxY + 52 + i * 34));
    c2d.restore();
    c2d.fillStyle = styleObj.accent; c2d.fillRect(36, H - 34, (W - 72) * progress, 8);
  }

  global.TeacherGenerators = {
    AGE_STAGES,
    COLOR_PALETTES,
    SAMPLE_LESSONS,
    VIDEO_STYLES,
    getSubjectPalette,
    parsePoints,
    safeSlug,
    generateSlideDeck,
    renderSlideHtml,
    generateStandaloneGameHtml,
    generateLessonPlan,
    generateAssessment,
    generateVisualSvg,
    svgToPngBytes,
    generateAudioScripts,
    renderVideoFrame
  };
})(window);
