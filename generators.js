/**
 * Pedagogical, Visual, Game, Audio, Video, and Assessment Generators
 * Aligned 100% with Yemen (Aden) Curriculum Rules, Age Matrix & 3-Tier Differentiation.
 */
(function (global) {
  const AGE_STAGES = {
    kg: {
      label: 'رياض الأطفال (4–6 سنوات)',
      visualStyle: 'ألوان دافئة ومبهجة، شخصيات كرتونية كبيرة، أيقونات واضحة',
      density: 'كلمات مفردة أو جمل من 2–4 كلمات، خط عريض وكبير جداً',
      interaction: 'لمس، أصوات تشجيعية، أناشيد حركية، قصص قصيرة جداً',
      aiArtStyle: 'warm Pixar-style 3D storybook illustration, rounded friendly shapes, bright pastel colors, adorable characters',
      palette: { primary: '#E07A5F', primaryLight: '#F29E4C', accent: '#F4D35E', bg: '#FFFBF2' },
      ttsRate: 0.85,
      strategies: ['التعلم باللعب', 'السرد القصصي المصور', 'الأناشيد الحركية']
    },
    lower: {
      label: 'الصفوف الأولية (1–3 أساسي)',
      visualStyle: 'ألوان مشرقة متناسقة، رسوم قصصية جذابة، بطاقات بصرية',
      density: 'جمل قصيرة مشكّلة، 15–25 كلمة في الشاشة/الشريحة',
      interaction: 'ألعاب مطابقة، عجلة حظ، سحب وإفلات، نجوم وأوسمة',
      aiArtStyle: 'cheerful 3D animated storybook illustration, vivid clean colors, clear educational foreground',
      palette: { primary: '#0B63B8', primaryLight: '#5CC8F2', accent: '#E52521', bg: '#F4FAFF' },
      ttsRate: 0.92,
      strategies: ['التعلم باللعب', 'بطاقات المفاهيم المصورة', 'العصف الذهني المبسط']
    },
    upper: {
      label: 'الصفوف العليا (4–6 أساسي)',
      visualStyle: 'تصاميم حديثة بأسلوب المغامرات والتحديات، إنفوجرافيك مبسط',
      density: 'فقرات قصيرة منظمة في نقاط، 25–45 كلمة في الشريحة',
      interaction: 'مسابقات فرق، مستويات وتحديات، خرائط ذهنية، أسئلة استنتاج',
      aiArtStyle: 'modern clean isometric 3D educational illustration, crisp infographic lighting, engaging adventure tone',
      palette: { primary: '#0B63B8', primaryLight: '#38B6F0', accent: '#F7941D', bg: '#F2F9FE' },
      ttsRate: 1.0,
      strategies: ['التعلم التعاوني', 'فكّر - زاوج - شارك', 'الخرائط الذهنية', 'التعلم باللعب']
    },
    prep: {
      label: 'المرحلة الإعدادية (7–9 أساسي)',
      visualStyle: 'تصميم عصري متوازن (Editorial / Tech / Isometric)، مخططات علمية',
      density: 'نقاط مركزة مع أمثلة تطبيقية ومقارنات واضحة',
      interaction: 'حل مشكلات، اكتشاف الخطأ، سيناريوهات واقعية، مؤقتات تحدٍّ',
      aiArtStyle: 'sleek editorial isometric scientific visualization, high-contrast studio lighting, modern educational graphic',
      palette: { primary: '#084A8E', primaryLight: '#0B63B8', accent: '#F7941D', bg: '#F2F8FE' },
      ttsRate: 1.03,
      strategies: ['حل المشكلات', 'التعلم التعاوني', 'اكتشاف الخطأ', 'الخرائط المفاهيمية']
    },
    secondary: {
      label: 'المرحلة الثانوية (10–12 ثانوي)',
      visualStyle: 'هوية بصرية راقية وهادئة (أكاديمية نظيفة)، رسوم بيانية',
      density: 'تلخيصات تحليلية دقيقة، قوانين ومعادلات منسقة',
      interaction: 'تحليل نقدي، اختبارات محاكاة وزارية، مقارنات معمقة',
      aiArtStyle: 'refined academic documentary scientific diagram, clean minimalist studio lighting, high precision',
      palette: { primary: '#063266', primaryLight: '#0B63B8', accent: '#F7941D', bg: '#F3F8FE' },
      ttsRate: 1.05,
      strategies: ['التفكير الناقد', 'الاستقصاء العلمي', 'المناقشة الموجهة', 'المحاكاة الوزارية']
    }
  };

  const SAMPLE_LESSONS = [
    {
      id: 'water-cycle',
      label: 'العلوم — الصف الخامس: دورة الماء في الطبيعة',
      stage: 'upper', grade: 'الصف الخامس الأساسي', subject: 'العلوم',
      unit: 'الوحدة الثانية: الماء والبيئة', lesson: 'دورة الماء في الطبيعة', duration: 45,
      adenContext: 'بحر عدن، صهاريج الطويلة، وجبل شمسان',
      content: 'التبخر: تحول مياه بحر عدن إلى بخار ماء بفعل حرارة الشمس.\nالتكاثف: صعود البخار وبرودته في الطبقات العليا ليكوّن السحب فوق جبل شمسان.\nالهطول: تساقط الأمطار وامتلاء صهاريج عدن والمياه الجوفية.\nأهمية ترشيد استهلاك الماء والمحافظة على مصادره.'
    },
    {
      id: 'arabic-nominal',
      label: 'اللغة العربية — الصف الرابع: الجملة الاسمية (المبتدأ والخبر)',
      stage: 'upper', grade: 'الصف الرابع الأساسي', subject: 'اللغة العربية',
      unit: 'الوحدة الأولى: قواعد النحو', lesson: 'الجملة الاسمية (المبتدأ والخبر)', duration: 45,
      adenContext: 'ساحل أبين، ميناء عدن، والطالبان سالم وأروى',
      content: 'الجملة الاسمية: هي الجملة التي تبدأ باسم وتتكون من ركنين أساسيين.\nالمبتدأ: اسم مرفوع تبدأ به الجملة الاسمية مثل: البحرُ جميلٌ.\nالخبر: اسم مرفوع يخبر عن المبتدأ ويتمّ به المعنى مثل: عدنُ جميلةٌ.\nعلامة رفع المبتدأ والخبر المفردين هي الضمة الظاهرة على آخرهما.'
    },
    {
      id: 'islamic-honesty',
      label: 'التربية الإسلامية — الصف الثاني: الصدق والأمانة',
      stage: 'lower', grade: 'الصف الثاني الأساسي', subject: 'التربية الإسلامية',
      unit: 'الوحدة الثالثة: الأخلاق والآداب', lesson: 'الصِّدْقُ وَالْأَمَانَةُ', duration: 40,
      adenContext: 'سوق كريتر والمدرسة والمنزل مع عمر وبلقيس',
      content: 'الصِّدْقُ: قَوْلُ الْحَقِّ دَائِماً فِي كُلِّ الْأَحْوَالِ.\nالْأَمَانَةُ: حِفْظُ حُقُوقِ النَّاسِ وَأَدَاؤُهَا كَامِلَةً.\nالنَّبِيُّ مُحَمَّدٌ ﷺ لُقِّبَ بِالصَّادِقِ الْأَمِينِ.\nالصِّدْقُ يَهْدِي إِلَى الْبِرِّ وَالْبِرُّ يَهْدِي إِلَى الْجَنَّةِ.'
    },
    {
      id: 'math-fractions',
      label: 'الرياضيات — الصف السابع: النسبة والتناسب',
      stage: 'prep', grade: 'الصف السابع الأساسي', subject: 'الرياضيات',
      unit: 'الوحدة الرابعة: النسبة والتناسب', lesson: 'مفهوم النسبة والتناسب وتطبيقاتها', duration: 45,
      adenContext: 'تقسيم حصص المزارعين وأسعار الأسماك في صيرة بعدن',
      content: 'النسبة: مقارنة بين كميتين من نفس النوع والوحدة وتُكتب أ : ب أو أ/ب.\nالتناسب: تساوي نسبتين أو أكثر مثل أ/ب = ج/د.\nخاصية الضرب التبادلي: حاصل ضرب الطرفين يساوي حاصل ضرب الوسطين.\nتطبيقات حياتية: حساب تكلفة البضائع وتكبير وتصغير الخرائط.'
    },
    {
      id: 'physics-ohm',
      label: 'الفيزياء — الصف الثاني الثانوي: قانون أوم والدوائر الكهربائية',
      stage: 'secondary', grade: 'الصف الثاني الثانوي', subject: 'العلوم',
      unit: 'الوحدة الثالثة: الكهرباء التيارية', lesson: 'قانون أوم والمقاومة الكهربائية', duration: 45,
      adenContext: 'شبكة الكهرباء والألواح الشمسية المنزلية في عدن',
      content: 'قانون أوم: يتناسب شدة التيار الكهربائي طردياً مع فرق الجهد عند ثبوت درجة الحرارة (ج = ت × م).\nالمقاومة الكهربائية: ممانعة الموصل لمرور التيار وتُقاس بوحدة الأوم (Ω).\nالتوصيل على التوالي: المقاومة المكافئة تساوي مجموع المقاومات وشدة التيار ثابتة.\nالتوصيل على التوازي: مقلوب المقاومة المكافئة يساوي مجموع مقلوب المقاومات وفرق الجهد ثابت.'
    }
  ];

  const VIDEO_STYLES = [
    {
      id: 'whiteboard', name: 'السبورة البيضاء التعليمية', ratio: '16:9', w: 960, h: 540,
      bestFor: 'القواعد والرياضيات والعلوم',
      colors: ['#FFFFFF', '#111111', '#C62828', '#1565C0'],
      bg: '#FFFFFF', text: '#111111', accent: '#C62828', secondary: '#1565C0'
    },
    {
      id: 'grid-motion', name: 'الموشن الشبكي العصري', ratio: '9:16', w: 450, h: 800,
      bestFor: 'مقاطع الشورتس والريلز السريعة',
      colors: ['#ECECEC', '#101010', '#E1252A', '#D8D8D8'],
      bg: '#ECECEC', text: '#101010', accent: '#E1252A', secondary: '#263238'
    },
    {
      id: 'cosmic-dark', name: 'الموشن التقني الداكن', ratio: '9:16', w: 450, h: 800,
      bestFor: 'التقنية والعلوم الحديثة والملخصات',
      colors: ['#0B132F', '#1E2359', '#F3B93D', '#2DCFC9'],
      bg: '#0B132F', text: '#FFFFFF', accent: '#F3B93D', secondary: '#2DCFC9'
    },
    {
      id: 'heritage-2d', name: 'القصص المصورة والتراثية', ratio: '9:16', w: 450, h: 800,
      bestFor: 'الدروس الأدبية والتاريخية والقصص',
      colors: ['#0B152C', '#CFA676', '#F7F3EA', '#E89B3C'],
      bg: '#0B152C', text: '#F7F3EA', accent: '#E89B3C', secondary: '#CFA676'
    },
    {
      id: 'comic-dialogue', name: 'الكارتون الكوميدي الحواري', ratio: '16:9', w: 960, h: 540,
      bestFor: 'المشاهد التمثيلية والحوارات التعليمية',
      colors: ['#6594CC', '#AFC7E4', '#FBCF06', '#121111'],
      bg: '#6594CC', text: '#121111', accent: '#FBCF06', secondary: '#FFFFFF'
    },
    {
      id: 'cartoon-tech', name: 'الشرح الكرتوني التقني', ratio: '9:16', w: 450, h: 800,
      bestFor: 'تبسيط المفاهيم الصعبة بروبوت مساعد',
      colors: ['#181040', '#302068', '#F2CA58', '#64DFDF'],
      bg: '#181040', text: '#FFFFFF', accent: '#F2CA58', secondary: '#64DFDF'
    },
    {
      id: 'parallax-doc', name: 'الوثائقي السينمائي ثلاثي الأبعاد', ratio: '9:16', w: 450, h: 800,
      bestFor: 'التاريخ والجغرافيا والعلوم الوثائقية',
      colors: ['#1A1A1D', '#2D2D34', '#D81F26', '#F4F1DE'],
      bg: '#1A1A1D', text: '#F4F1DE', accent: '#D81F26', secondary: '#CFA676'
    },
    {
      id: 'heritage-anime', name: 'الأنمي التراثي السينمائي', ratio: '16:9', w: 960, h: 540,
      bestFor: 'القصص التراثية اليمنية والأناشيد المصورة',
      colors: ['#0C1A3A', '#35233D', '#D8A071', '#FFF3DF'],
      bg: '#0C1A3A', text: '#FFF3DF', accent: '#D8A071', secondary: '#624763'
    }
  ];

  function parsePoints(contentText) {
    const lines = String(contentText || '')
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-•*\d.)]+\s*/, '').trim())
      .filter(Boolean);
    if (!lines.length) {
      return [
        { term: 'المفهوم الأول', detail: 'تعريف الفكرة الرئيسة في الدرس وربطها بحياة الطالب.' },
        { term: 'المفهوم الثاني', detail: 'تطبيق عملي على القاعدة من البيئة المحلية في عدن.' },
        { term: 'المفهوم الثالث', detail: 'استنتاج العلاقة والنتائج التربوية والعلمية للدرس.' }
      ];
    }
    return lines.map((line, i) => {
      const idx = line.indexOf(':');
      if (idx > 0 && idx < 40) {
        return { term: line.slice(0, idx).trim(), detail: line.slice(idx + 1).trim(), raw: line };
      }
      const words = line.split(/\s+/);
      return {
        term: words.slice(0, 3).join(' ') || `الفكرة ${i + 1}`,
        detail: line,
        raw: line
      };
    });
  }

  function safeSlug(str) {
    return String(str || 'lesson')
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '')
      .replace(/\s+/g, '_')
      .slice(0, 50) || 'lesson';
  }

  // ==================== 1. LESSON PLAN GENERATOR ====================
  function generateLessonPlan(ctx) {
    const stage = AGE_STAGES[ctx.stage] || AGE_STAGES.upper;
    const points = parsePoints(ctx.content);
    const dur = Math.max(20, Number(ctx.duration) || 45);
    const tIntro = Math.round(dur * 0.12);
    const tExplain = Math.round(dur * 0.42);
    const tActivity = Math.round(dur * 0.28);
    const tEval = Math.max(5, dur - tIntro - tExplain - tActivity);

    const objectives = [
      `معرفي: أن يوضّح الطالب مفهوم «${points[0].term}» ومكونات درس «${ctx.lesson}» بلغة سليمة ودقة لا تقل عن 90%.`,
      `مهاري: أن يطبّق الطالب خطوات وأمثلة «${ctx.lesson}» في نشاط صفي تعاوني من واقع البيئة العدنية.`,
      `وجداني: أن يُقدّر الطالب أهمية موضوع «${ctx.lesson}» في حياتنا اليومية في عدن واليمن ويلتزم بقيمه.`
    ];

    const timeline = [
      [
        `التمهيد والتهيئة الحافزة (${tIntro} د)`,
        `عرض مشهد/سؤال مشوّق يربط «${ctx.lesson}» بـ (${ctx.adenContext}) لاستثارة التفكير.`,
        'يتأمل الطالب المشهد ويجيب عن سؤال التمهيد بجرأة وثقة.',
        `الربط بالخبرة السابقة: كيف نلاحظ «${ctx.lesson}» في حياتنا اليومية بعدن؟`
      ],
      [
        `العرض والشرح التفاعلي (${tExplain} د)`,
        `شرح المفاهيم الأساسية عبر عرض PPTX متحرك بالتتابع: ${points.map((p) => p.term).join('، ')}.`,
        'يتتبع الطالب الشرائح ويدوّن المصطلحات ويستنتج الأمثلة مع زملائه.',
        points.map((p) => `• ${p.term}: ${p.detail}`).join('\n')
      ],
      [
        `النشاط التعاوني والتمايز (${tActivity} د)`,
        'توزيع الطلاب في مجموعات وتشغيل اللعبة الصفية التفاعلية وفق المسارات الثلاثة للفروق الفردية.',
        'ينفذ الطالب مهمة مساره (البداية / الإتقان / التحدي) ويعرض إجابته على السبورة الذكية.',
        `استراتيجيات مفعّلة: ${stage.strategies.join(' + ')}.`
      ],
      [
        `التقويم الختامي والغلق (${tEval} د)`,
        'طرح بطاقة خروج سريعة (3 أسئلة متدرجة) وتقديم تغذية راجعة إيجابية فورية.',
        'يجيب الطالب عن أسئلة التقويم ويلخّص أبرز ما تعلمه في جملة واحدة.',
        `الواجب المنزلي: كتابة مثالين جديدين من بيئة الطالب في عدن حول «${ctx.lesson}».`
      ]
    ];

    const diff = {
      support: `مسار البداية (الدعم والتبسيط): بطاقة مصوّرة بـ 3 خيارات وتلميح بصري لمطابقة «${points[0].term}» مع معناه البسيط بمساعدة المعلم.`,
      core: `مسار الإتقان (الأساسي): تطبيق مباشر لأسئلة الكتاب المدرسي اليمني حول (${points.slice(0, 3).map((p) => p.term).join('، ')}) وتصنيف الأمثلة الصحيحة.`,
      challenge: `مسار التحدي (الإثراء للمتفوقين): تحليل موقف واقعي من (${ctx.adenContext}) واكتشاف خطأ علمي/لغوي مركّب وتصميم مثال إبداعي جديد.`
    };

    const markdown = [
      `# خطة تحضير درس يومية — المنهج اليمني (عدن)`,
      ``,
      `| المدرسة | المادة | الصف | الوحدة | الدرس | الزمن |`,
      `| :--- | :--- | :--- | :--- | :--- | :--- |`,
      `| ${ctx.school} | ${ctx.subject} | ${ctx.grade} | ${ctx.unit} | ${ctx.lesson} | ${dur} دقيقة |`,
      ``,
      `## المرحلة العمرية وتصميم التعلم`,
      `- **الفئة العمرية:** ${stage.label}`,
      `- **الأسلوب البصري المقترح:** ${stage.visualStyle}`,
      `- **الربط بالبيئة العدنية واليمنية:** ${ctx.adenContext}`,
      ``,
      `## الأهداف السلوكية القابلة للقياس`,
      ...objectives.map((o) => `- ${o}`),
      ``,
      `## الوسائل التعليمية واستراتيجيات التعلم النشط`,
      `- **الوسائل:** السبورة الذكية (IQTouch)، عرض PowerPoint متحرك بالتتابع، لعبة HTML5 تفاعلية، بطاقات بصرية، الكتاب المدرسي اليمني.`,
      `- **الاستراتيجيات:** ${stage.strategies.join('، ')}.`,
      ``,
      `## إجراءات وسير الدرس (موزعة بالدقائق)`,
      `| المرحلة والزمن | دور المعلم | دور الطالب | المحتوى العلمي |`,
      `| :--- | :--- | :--- | :--- |`,
      ...timeline.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3].replace(/\n/g, ' — ')} |`),
      ``,
      `## مراعاة الفروق الفردية (التمايز التربوي)`,
      `- **${diff.support}**`,
      `- **${diff.core}**`,
      `- **${diff.challenge}**`
    ].join('\n');

    const docxSpec = {
      title: `خطة تحضير درس: ${ctx.lesson}`,
      subtitle: `المنهج اليمني المعتمد (عدن) — ${ctx.school} | ${ctx.subject} | ${ctx.grade}`,
      sections: [
        {
          heading: '1. بيانات الدرس التنظيمية',
          table: {
            headers: ['المدرسة', 'المادة', 'الصف', 'الوحدة', 'الزمن'],
            rows: [[ctx.school, ctx.subject, ctx.grade, ctx.unit, `${dur} دقيقة`]]
          }
        },
        {
          heading: '2. التمهيد والأهداف السلوكية القابلة للقياس',
          paragraphs: [`الربط بالبيئة اليمنية والعدنية: ${ctx.adenContext} | المرحلة: ${stage.label}.`],
          bullets: objectives
        },
        {
          heading: '3. الوسائل التعليمية واستراتيجيات التعلم النشط',
          bullets: [
            'الوسائل: السبورة الذكية (IQTouch)، عرض PPTX متحرك بالتتابع، لعبة HTML5 تفاعلية دون إنترنت، إنفوجرافيك الدرس، الكتاب المدرسي اليمني.',
            `الاستراتيجيات المعتمدة: ${stage.strategies.join('، ')}.`
          ]
        },
        {
          heading: '4. إجراءات وسير الدرس (موزعة بالدقائق)',
          table: {
            headers: ['المرحلة والزمن', 'دور المعلم', 'دور الطالب', 'المحتوى العلمي والأنشطة'],
            rows: timeline
          }
        },
        {
          heading: '5. مراعاة الفروق الفردية (التمايز التربوي)',
          bullets: [diff.support, diff.core, diff.challenge]
        }
      ]
    };

    return { objectives, timeline, diff, stage, markdown, docxSpec };
  }

  // ==================== 2. ANIMATED PPTX DECK GENERATOR ====================
  function generateSlideDeck(ctx) {
    const stage = AGE_STAGES[ctx.stage] || AGE_STAGES.upper;
    const points = parsePoints(ctx.content);
    const footer = `${ctx.subject} — ${ctx.grade} | المنهج اليمني (عدن)`;

    const slides = [
      {
        layout: 'cover',
        tag: `المنهج اليمني المعتمد (عدن) • ${ctx.subject}`,
        title: ctx.lesson,
        subtitle: `${ctx.unit} — ${ctx.grade}\nالربط البيئي: ${ctx.adenContext}`,
        footer: ctx.school,
        items: [`مرحباً بكم يا أبطال ${ctx.grade}! لنستكشف معاً درس «${ctx.lesson}»`]
      },
      {
        layout: 'bullets',
        title: '🎯 ماذا سنتعلّم اليوم؟ (أهداف الدرس)',
        items: [
          `1. فهم وتفسير المفاهيم الرئيسة في درس «${ctx.lesson}».`,
          `2. ربط مفاهيم الدرس بأمثلة حقيقية من بيئتنا في (${ctx.adenContext}).`,
          `3. تطبيق ما تعلّمناه في أنشطة وتحديات ممتعة تناسب جميع المستويات.`
        ],
        footer
      },
      {
        layout: 'bullets',
        title: `📘 المفاهيم الأساسية في «${ctx.lesson}»`,
        items: points.slice(0, 4).map((p, i) => `${i + 1}. ${p.term}: ${p.detail}`),
        footer
      },
      {
        layout: 'cards',
        title: '🌊 عدن في درسنا اليوم — ربط بالبيئة المحلية',
        items: [
          `🏙️ من معالم عدن:\nنلاحظ تطبيق «${ctx.lesson}» بوضوح في ${ctx.adenContext}.`,
          `👧🧑 قصة سالم وأروى:\nلاحظ سالم وأروى أثناء رحلتهما في عدن مثالاً حيّاً على «${points[0].term}».`,
          `💡 سؤال للمناقشة:\nما مثال آخر تشاهده يومياً في حيك أو مدرستك بعدن؟`
        ],
        footer
      },
      {
        layout: 'cards',
        title: '⭐ مسارات التمايز والفروق الفردية في الصف',
        items: [
          `🌱 مسار البداية:\nتعرّف على «${points[0].term}» واختر الإجابة الصحيحة بمساعدة التلميح.`,
          `🚀 مسار الإتقان:\nقارن بين «${points[0].term}» و«${(points[1] || points[0]).term}» مع مثال واضح.`,
          `👑 مسار التحدي:\nابتكر موقفاً تطبيقياً جديداً من واقع عدن يوظف جميع مفاهيم الدرس.`
        ],
        footer
      },
      {
        layout: 'qa',
        title: '🧠 سؤال تفاعلي (تظهر الإجابة عند النقر)',
        items: [
          `سؤال للجميع: ما المقصود بـ «${points[0].term}» في درس ${ctx.lesson}؟`,
          `تلميح سريع: تذكّر مثالنا من (${ctx.adenContext}) وفكّر في الخطوة الأولى.`,
          `الإجابة النموذجية: ${points[0].detail}`
        ],
        footer
      },
      {
        layout: 'bullets',
        title: '📌 خلاصة الدرس والواجب المنزلي',
        items: [
          `✅ تعلمنا اليوم: ${points.map((p) => p.term).join(' ← ')}.`,
          `✅ الربط الحياتي: توظيف المعرفة في خدمة مجتمعنا وبيئتنا في عدن.`,
          `📝 الواجب المنزلي: أجب عن تدريبات الكتاب المدرسي واكتب مثالاً إبداعياً من محيطك.`
        ],
        footer
      }
    ];

    return { slides, palette: stage.palette, stage };
  }

  // ==================== 3. STANDALONE OFFLINE HTML5 GAMES ====================
  function buildQuestionsBank(ctx) {
    const points = parsePoints(ctx.content);
    const p0 = points[0];
    const p1 = points[1] || p0;
    const p2 = points[2] || p1;
    const p3 = points[3] || p0;

    return {
      support: [
        {
          q: `ما المفهوم الذي يعبّر عنه الوصف: «${p0.detail}»؟`,
          options: [p0.term, p1.term === p0.term ? 'مفهوم غير مرتبط' : p1.term, 'لا شيء مما سبق'],
          correct: 0,
          hint: `تلميح: يبدأ بحرف «${p0.term.charAt(0)}» وهو أول فكرة في الدرس.`
        },
        {
          q: `أيّ المعالم التالية ارتبط بأمثلة درسنا اليوم؟`,
          options: [ctx.adenContext, 'القطب المتجمد الجنوبي', 'كوكب زحل'],
          correct: 0,
          hint: 'تلميح: إنه من بيئتنا اليمنية الجميلة في عدن!'
        },
        {
          q: `يشير مصطلح «${p1.term}» في درس ${ctx.lesson} إلى:`,
          options: [p1.detail, 'تعريف غير صحيح خارج الدرس'],
          correct: 0,
          hint: 'تلميح: اختر العبارة التي وردت في شرح المعلم.'
        }
      ],
      core: [
        {
          q: `أيّ العبارات التالية تصف «${p1.term}» بدقة؟`,
          options: [p1.detail, p0.detail === p1.detail ? 'عبارة غير دقيقة علمياً' : p0.detail, 'عملية عشوائية بلا سبب'],
          correct: 0,
          hint: `فكّر في الفرق بين ${p0.term} و${p1.term}.`
        },
        {
          q: `ما الفكرة التي ترتبط بـ «${p2.term}»؟`,
          options: [p2.detail, p0.detail === p2.detail ? 'تفسير معاكس تماماً' : p0.detail, 'غير مرتبطة بالمنهج'],
          correct: 0,
          hint: 'راجع النقطة الثالثة في ملخص الدرس.'
        },
        {
          q: `في أيّ وحدة دراسية ندرس موضوع «${ctx.lesson}»؟`,
          options: [ctx.unit, 'وحدة الفضاء البعيد', 'وحدة الصخور النارية فقط'],
          correct: 0,
          hint: 'تذكّر عنوان الوحدة في أعلى السبورة.'
        }
      ],
      challenge: [
        {
          q: `موقف تحدٍّ: طلب المعلم من سالم وأروى تطبيق «${ctx.lesson}» في (${ctx.adenContext})، أيّ تحليل هو الأدق؟`,
          options: [
            `ربط ${p0.term} ثم ${p1.term} ثم ${p2.term} بتسلسل منطقي متكامل`,
            `الاكتفاء بحفظ العنوان دون فهم التطبيق`,
            `تجاهل العلاقة بين عناصر الدرس`
          ],
          correct: 0,
          hint: 'المتفوق يربط بين جميع مراحل الدرس وبيئته!'
        },
        {
          q: `اكتشف الصواب: أيّ استنتاج يدل على فهم عميق لـ «${p3.term}»؟`,
          options: [p3.detail, 'لا أثر لهذا المفهوم في حياتنا اليومية', 'يحدث عكس القاعدة العلمية دائماً'],
          correct: 0,
          hint: 'فكّر في الأثر العملي والاستنتاج النهائي للدرس.'
        },
        {
          q: `كيف يمكنك توظيف درس «${ctx.lesson}» لحل مشكلة واقعية في مدرستك بعدن؟`,
          options: [
            `بتطبيق القاعدة العلمية (${p0.term} و${p2.term}) في مبادرة طلابية عملية`,
            'بإهمال القواعد المدرسية',
            'بالاعتماد على التخمين العشوائي فقط'
          ],
          correct: 0,
          hint: 'اختر الحل الإبداعي المرتبط بالمنهج والواقع.'
        }
      ]
    };
  }

  function generateStandaloneGameHtml(ctx, gameType) {
    const stage = AGE_STAGES[ctx.stage] || AGE_STAGES.upper;
    const bank = buildQuestionsBank(ctx);
    const points = parsePoints(ctx.content);
    const matchPairs = points.slice(0, 4).map((p, idx) => ({
      id: idx + 1, term: p.term, detail: p.detail
    }));
    const titles = {
      wheel: 'عجلة الحظ التعليمية',
      boxes: 'صناديق المفاجآت الذكية',
      race: 'سباق الأبطال — تحدي الفرق',
      match: 'تحدي المطابقة وتصنيف البطاقات'
    };
    const gameTitle = titles[gameType] || titles.wheel;

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${gameTitle} — ${ctx.lesson}</title>
<style>
  :root{--p:${stage.palette.primary};--pl:${stage.palette.primaryLight};--a:${stage.palette.accent};--bg:${stage.palette.bg};}
  *{box-sizing:border-box;}
  body{margin:0;font-family:'Cairo','Tajawal','Segoe UI',Tahoma,sans-serif;background:var(--bg);color:#16242b;min-height:100vh;padding:14px;}
  .wrap{max-width:1050px;margin:0 auto;}
  .top{background:linear-gradient(135deg,var(--p),var(--pl));color:#fff;padding:16px 20px;border-radius:18px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,.14);}
  .top h1{margin:0;font-size:1.35rem;}
  .top small{opacity:.9;display:block;font-size:.85rem;}
  .controls{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0;align-items:center;justify-content:space-between;}
  .levels{display:flex;gap:8px;flex-wrap:wrap;}
  .btn{border:none;border-radius:12px;padding:11px 18px;font-family:inherit;font-size:1rem;font-weight:700;cursor:pointer;transition:.15s;}
  .btn:active{transform:scale(.97);}
  .lvl{background:#fff;border:2px solid #cbd9df;color:#16242b;}
  .lvl.active{background:var(--a);border-color:var(--a);color:#132830;}
  .btn-main{background:var(--p);color:#fff;}
  .btn-fs{background:rgba(255,255,255,.18);color:#fff;border:1px solid rgba(255,255,255,.35);}
  .board{background:#fff;border-radius:20px;padding:20px;border:2px solid #d7e2e7;box-shadow:0 6px 20px rgba(15,76,92,.08);}
  .score-bar{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:14px;font-weight:800;}
  .pill{background:#edf5f7;color:var(--p);padding:6px 14px;border-radius:999px;}
  .grid-boxes{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin:16px 0;}
  .box{background:linear-gradient(135deg,var(--p),var(--pl));color:#fff;border-radius:16px;padding:26px 14px;text-align:center;font-size:1.3rem;font-weight:800;cursor:pointer;border:3px solid transparent;transition:.2s;}
  .box:hover{transform:translateY(-4px);border-color:var(--a);}
  .box.opened{background:#e4f6ee;color:#1b8a5a;cursor:default;}
  .q-card{background:#f7fbfc;border:2px solid var(--pl);border-radius:16px;padding:18px;margin-top:14px;}
  .q-card h2{margin:0 0 12px;font-size:1.18rem;color:var(--p);}
  .opt{display:block;width:100%;text-align:right;margin:8px 0;padding:13px 16px;background:#fff;border:2px solid #cfdce2;border-radius:12px;font-family:inherit;font-size:1.03rem;font-weight:700;cursor:pointer;}
  .opt:hover{border-color:var(--p);background:#eef6f8;}
  .opt.ok{background:#1b8a5a;color:#fff;border-color:#1b8a5a;}
  .opt.no{background:#c62828;color:#fff;border-color:#c62828;}
  .feedback{margin-top:10px;padding:10px 14px;border-radius:10px;font-weight:800;}
  .wheel-wrap{display:flex;flex-direction:column;align-items:center;gap:14px;}
  canvas#wheel{max-width:300px;width:100%;height:auto;}
  .race-track{display:flex;flex-direction:column;gap:12px;margin:12px 0;}
  .lane{background:#edf3f5;border-radius:14px;padding:10px 14px;}
  .bar{height:24px;border-radius:999px;background:var(--p);transition:width .4s;display:flex;align-items:center;justify-content:flex-end;padding:0 10px;color:#fff;font-size:.85rem;font-weight:800;min-width:44px;}
  .match-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
  .m-card{padding:14px;border-radius:14px;border:2px solid #cfdce2;background:#fff;cursor:pointer;font-weight:700;font-size:1rem;margin-bottom:10px;}
  .m-card.sel{border-color:var(--a);background:#fdf3e1;}
  .m-card.done{border-color:#1b8a5a;background:#e4f6ee;color:#1b8a5a;cursor:default;}
</style>
</head>
<body>
<div class="wrap">
  <div class="top">
    <div>
      <h1>🎮 ${gameTitle}: ${ctx.lesson}</h1>
      <small>${ctx.subject} — ${ctx.grade} | المنهج اليمني (عدن) • يعمل دون إنترنت</small>
    </div>
    <div style="display:flex;gap:8px;">
      <button class="btn btn-fs" onclick="toggleFS()">🖥️ ملء الشاشة (السبورة الذكية)</button>
      <button class="btn btn-fs" onclick="resetGame()">↺ إعادة</button>
    </div>
  </div>

  <div class="controls">
    <div class="levels">
      <button class="btn lvl active" data-lvl="support" onclick="setLevel('support',this)">🌱 مسار البداية (الدعم)</button>
      <button class="btn lvl" data-lvl="core" onclick="setLevel('core',this)">🚀 مسار الإتقان (الأساسي)</button>
      <button class="btn lvl" data-lvl="challenge" onclick="setLevel('challenge',this)">👑 مسار التحدي (المتفوقون)</button>
    </div>
    <div class="score-bar">
      <span class="pill">⭐ النقاط: <span id="scoreVal">0</span></span>
      <span class="pill">🏆 أعلى نتيجة: <span id="bestVal">0</span></span>
    </div>
  </div>

  <div class="board" id="arena"></div>
</div>
<script>
const GAME_TYPE = ${JSON.stringify(gameType)};
const BANK = ${JSON.stringify(bank)};
const PAIRS = ${JSON.stringify(matchPairs)};
const STORAGE_KEY = 'yemen_game_best_' + ${JSON.stringify(safeSlug(ctx.lesson))};

let currentLevel = 'support';
let score = 0;
let best = Number(localStorage.getItem(STORAGE_KEY) || 0);
let teamA = 15, teamB = 15, turn = 'A', qIdx = 0;
let openedBoxes = {};
let wheelAngle = 0;
let selTerm = null, matchedIds = {};

document.getElementById('bestVal').textContent = best;

function playTone(type) {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const notes = type === 'win' ? [523, 659, 784, 1046] : type === 'spin' ? [340, 440] : [260, 210];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type === 'win' ? 'triangle' : 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.15, ac.currentTime + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + i * 0.09 + 0.2);
      o.connect(g); g.connect(ac.destination);
      o.start(ac.currentTime + i * 0.09); o.stop(ac.currentTime + i * 0.09 + 0.22);
    });
  } catch (e) {}
}

function addScore(pts) {
  score += pts;
  document.getElementById('scoreVal').textContent = score;
  if (score > best) {
    best = score;
    localStorage.setItem(STORAGE_KEY, String(best));
    document.getElementById('bestVal').textContent = best;
  }
}

function toggleFS() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{});
  else document.exitFullscreen().catch(()=>{});
}

function setLevel(lvl, btn) {
  currentLevel = lvl;
  qIdx = 0;
  openedBoxes = {};
  document.querySelectorAll('.lvl').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  render();
}

function resetGame() {
  score = 0; teamA = 15; teamB = 15; turn = 'A'; qIdx = 0; openedBoxes = {}; selTerm = null; matchedIds = {};
  document.getElementById('scoreVal').textContent = '0';
  render();
}

function renderQuestionCard(qObj, onResult) {
  const container = document.getElementById('qZone');
  if (!container || !qObj) return;
  container.innerHTML = '<div class="q-card"><h2>❓ ' + qObj.q + '</h2>' +
    '<div id="opts"></div>' +
    '<div style="margin-top:8px;"><button class="btn lvl" style="padding:6px 12px;font-size:.86rem;" onclick="document.getElementById(\\'hintBox\\').style.display=\\'block\\'">💡 تلميح</button></div>' +
    '<div id="hintBox" style="display:none;margin-top:8px;color:#8a5609;font-weight:700;">' + qObj.hint + '</div>' +
    '<div id="fb" class="feedback"></div></div>';
  const optsEl = document.getElementById('opts');
  qObj.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.textContent = opt;
    b.onclick = () => {
      optsEl.querySelectorAll('button').forEach(x => x.disabled = true);
      const fb = document.getElementById('fb');
      if (i === qObj.correct) {
        b.classList.add('ok');
        fb.style.background = '#e4f6ee'; fb.style.color = '#1b8a5a';
        fb.textContent = '🎉 أحسنت يا بطل! إجابة صحيحة (+10 نقاط)';
        playTone('win');
        addScore(10);
        if (onResult) onResult(true);
      } else {
        b.classList.add('no');
        fb.style.background = '#fdeaea'; fb.style.color = '#c62828';
        fb.textContent = '💪 محاولة جميلة! الإجابة الصحيحة: ' + qObj.options[qObj.correct];
        playTone('fail');
        if (onResult) onResult(false);
      }
    };
    optsEl.appendChild(b);
  });
}

function drawWheel(angle) {
  const c = document.getElementById('wheel');
  if (!c) return;
  const ctx = c.getContext('2d');
  const qs = BANK[currentLevel];
  const segs = ['سؤال 1', 'نقاط ×2', 'سؤال 2', 'تحدي سريع', 'سؤال 3', 'نجمة عدن'];
  const colors = ['#0f4c5c', '#e09f3e', '#1b7a8c', '#1b8a5a', '#274c77', '#e07a5f'];
  const cx = 150, cy = 150, r = 136;
  ctx.clearRect(0, 0, 300, 300);
  segs.forEach((label, i) => {
    const a0 = angle + i * (Math.PI * 2 / segs.length);
    const a1 = a0 + (Math.PI * 2 / segs.length);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.closePath();
    ctx.fillStyle = colors[i % colors.length]; ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((a0 + a1) / 2);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Cairo, Tahoma'; ctx.textAlign = 'right';
    ctx.fillText(label, r - 18, 6); ctx.restore();
  });
  ctx.fillStyle = '#c62828';
  ctx.beginPath(); ctx.moveTo(150, 6); ctx.lineTo(138, 28); ctx.lineTo(162, 28); ctx.closePath(); ctx.fill();
}

function spinWheel() {
  playTone('spin');
  let step = 0;
  const total = 26;
  const speed = 0.45 + Math.random() * 0.25;
  const iv = setInterval(() => {
    wheelAngle += speed * (1 - step / (total + 6));
    drawWheel(wheelAngle);
    step++;
    if (step >= total) {
      clearInterval(iv);
      const qs = BANK[currentLevel];
      renderQuestionCard(qs[qIdx % qs.length]);
      qIdx++;
    }
  }, 45);
}

function render() {
  const arena = document.getElementById('arena');
  const qs = BANK[currentLevel];
  if (GAME_TYPE === 'wheel') {
    arena.innerHTML = '<div class="wheel-wrap"><canvas id="wheel" width="300" height="300"></canvas><button class="btn btn-main" onclick="spinWheel()">🎡 أدر عجلة الحظ</button></div><div id="qZone"></div>';
    drawWheel(wheelAngle);
  } else if (GAME_TYPE === 'boxes') {
    let html = '<div class="grid-boxes">';
    for (let i = 0; i < 6; i++) {
      const isOpen = openedBoxes[i];
      html += '<div class="box ' + (isOpen ? 'opened' : '') + '" onclick="openBox(' + i + ')">' + (isOpen ? '✅ تم فتحه' : '🎁 صندوق #' + (i + 1)) + '</div>';
    }
    html += '</div><div id="qZone"></div>';
    arena.innerHTML = html;
  } else if (GAME_TYPE === 'race') {
    arena.innerHTML = '<div class="race-track">' +
      '<div class="lane"><strong>🦅 فريق شمسان (أ)</strong><div class="bar" style="width:' + Math.min(100, teamA) + '%;background:#0f4c5c;">' + teamA + '%</div></div>' +
      '<div class="lane"><strong>🌊 فريق ساحل أبين (ب)</strong><div class="bar" style="width:' + Math.min(100, teamB) + '%;background:#e09f3e;color:#132830;">' + teamB + '%</div></div>' +
      '</div><p style="font-weight:800;color:var(--p);">الدور الآن: ' + (turn === 'A' ? '🦅 فريق شمسان (أ)' : '🌊 فريق ساحل أبين (ب)') + '</p><div id="qZone"></div>';
    renderQuestionCard(qs[qIdx % qs.length], (ok) => {
      if (ok) { if (turn === 'A') teamA = Math.min(100, teamA + 28); else teamB = Math.min(100, teamB + 28); }
      turn = turn === 'A' ? 'B' : 'A';
      qIdx++;
      setTimeout(render, 1200);
    });
  } else {
    const shuffled = [...PAIRS].reverse();
    let left = '<div><h3>📌 المصطلحات</h3>';
    PAIRS.forEach(p => {
      left += '<div class="m-card ' + (matchedIds[p.id] ? 'done' : (selTerm === p.id ? 'sel' : '')) + '" onclick="pickTerm(' + p.id + ')">' + p.term + '</div>';
    });
    left += '</div><div><h3>💡 التفسير المناسب</h3>';
    shuffled.forEach(p => {
      left += '<div class="m-card ' + (matchedIds[p.id] ? 'done' : '') + '" onclick="pickDetail(' + p.id + ')">' + p.detail + '</div>';
    });
    left += '</div>';
    arena.innerHTML = '<p style="font-weight:700;margin-top:0;">انقر على المصطلح من اليمين ثم اختر التفسير المطابق من اليسار:</p><div class="match-grid">' + left + '</div><div id="matchFb" class="feedback"></div>';
  }
}

window.openBox = function(i) {
  if (openedBoxes[i]) return;
  openedBoxes[i] = true;
  render();
  const qs = BANK[currentLevel];
  renderQuestionCard(qs[i % qs.length]);
};

window.pickTerm = function(id) {
  if (matchedIds[id]) return;
  selTerm = id;
  render();
};

window.pickDetail = function(id) {
  if (matchedIds[id] || selTerm === null) return;
  const fb = document.getElementById('matchFb');
  if (selTerm === id) {
    matchedIds[id] = true;
    selTerm = null;
    playTone('win');
    addScore(15);
    render();
    document.getElementById('matchFb').textContent = '🎉 مطابقة رائعة! (+15 نقطة)';
  } else {
    playTone('fail');
    fb.style.background = '#fdeaea'; fb.style.color = '#c62828';
    fb.textContent = '💪 حاول مرة أخرى — تأمل معنى المصطلح جيداً!';
  }
};

render();
</script>
</body>
</html>`;
  }

  // ==================== 4. CANVAS EDUCATIONAL VISUALS ====================
  function wrapArabicText(c2d, text, maxWidth) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (c2d.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function roundRectPath(c2d, x, y, w, h, r) {
    c2d.beginPath();
    c2d.moveTo(x + r, y);
    c2d.lineTo(x + w - r, y);
    c2d.quadraticCurveTo(x + w, y, x + w, y + r);
    c2d.lineTo(x + w, y + h - r);
    c2d.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c2d.lineTo(x + r, y + h);
    c2d.quadraticCurveTo(x, y + h, x, y + h - r);
    c2d.lineTo(x, y + r);
    c2d.quadraticCurveTo(x, y, x + r, y);
    c2d.closePath();
  }

  function renderVisualToCanvas(canvas, ctx, visualType) {
    const stage = AGE_STAGES[ctx.stage] || AGE_STAGES.upper;
    const pal = stage.palette;
    const points = parsePoints(ctx.content);
    const c2d = canvas.getContext('2d');
    const W = canvas.width = 1280;
    const H = canvas.height = 720;

    c2d.direction = 'rtl';
    c2d.fillStyle = pal.bg;
    c2d.fillRect(0, 0, W, H);

    // Header gradient bar
    const grad = c2d.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, pal.primary);
    grad.addColorStop(1, pal.primaryLight);
    c2d.fillStyle = grad;
    c2d.fillRect(0, 0, W, 128);

    // Gold accent stripe
    c2d.fillStyle = pal.accent;
    c2d.fillRect(0, 128, W, 8);

    // Title
    c2d.fillStyle = '#FFFFFF';
    c2d.font = '800 40px Cairo, Tajawal, Segoe UI, Tahoma';
    c2d.textAlign = 'right';
    c2d.fillText(ctx.lesson, W - 48, 66);

    c2d.fillStyle = '#F6D58E';
    c2d.font = '700 22px Cairo, Tajawal, Segoe UI, Tahoma';
    c2d.fillText(`${ctx.subject}  •  ${ctx.grade}  •  المنهج اليمني (عدن)`, W - 48, 106);

    // Badge left
    roundRectPath(c2d, 40, 34, 240, 56, 28);
    c2d.fillStyle = 'rgba(255,255,255,0.18)';
    c2d.fill();
    c2d.fillStyle = '#FFFFFF';
    c2d.font = '700 20px Cairo, Tahoma';
    c2d.textAlign = 'center';
    const typeLabels = {
      infographic: 'إنفوجرافيك الدرس',
      'concept-map': 'خريطة مفاهيم',
      poster: 'ملصق صفي تعليمي',
      flashcard: 'بطاقة بصرية ذكية'
    };
    c2d.fillText(typeLabels[visualType] || 'وسيلة بصرية', 160, 70);

    if (visualType === 'concept-map') {
      // Central Node
      roundRectPath(c2d, W / 2 - 190, 210, 380, 96, 24);
      c2d.fillStyle = pal.primary;
      c2d.fill();
      c2d.strokeStyle = pal.accent;
      c2d.lineWidth = 4;
      c2d.stroke();
      c2d.fillStyle = '#FFFFFF';
      c2d.font = '800 28px Cairo, Tahoma';
      c2d.textAlign = 'center';
      c2d.fillText(ctx.lesson, W / 2, 268);

      // Branches
      const list = points.slice(0, 4);
      const cols = list.length;
      const cardW = Math.min(280, (W - 100 - (cols - 1) * 24) / cols);
      const totalW = cols * cardW + (cols - 1) * 24;
      const startX = (W - totalW) / 2;

      list.forEach((pt, idx) => {
        const bx = startX + (cols - 1 - idx) * (cardW + 24);
        const by = 400;
        // Connector line
        c2d.strokeStyle = pal.accent;
        c2d.lineWidth = 4;
        c2d.beginPath();
        c2d.moveTo(W / 2, 306);
        c2d.quadraticCurveTo(W / 2, 355, bx + cardW / 2, by);
        c2d.stroke();

        roundRectPath(c2d, bx, by, cardW, 220, 18);
        c2d.fillStyle = '#FFFFFF';
        c2d.fill();
        c2d.strokeStyle = pal.primaryLight;
        c2d.lineWidth = 2.5;
        c2d.stroke();

        c2d.fillStyle = pal.primary;
        c2d.font = '800 22px Cairo, Tahoma';
        c2d.textAlign = 'center';
        c2d.fillText(pt.term, bx + cardW / 2, by + 46);

        c2d.fillStyle = '#2B3E47';
        c2d.font = '600 18px Cairo, Tahoma';
        const lines = wrapArabicText(c2d, pt.detail, cardW - 28).slice(0, 4);
        lines.forEach((ln, li) => c2d.fillText(ln, bx + cardW / 2, by + 90 + li * 30));
      });
    } else if (visualType === 'flashcard') {
      roundRectPath(c2d, 140, 178, 1000, 450, 28);
      c2d.fillStyle = '#FFFFFF';
      c2d.fill();
      c2d.strokeStyle = pal.accent;
      c2d.lineWidth = 6;
      c2d.stroke();

      const mainPt = points[0];
      c2d.fillStyle = pal.primary;
      c2d.font = '800 44px Cairo, Tahoma';
      c2d.textAlign = 'center';
      c2d.fillText(`📌 ${mainPt.term}`, W / 2, 290);

      c2d.fillStyle = '#1D333C';
      c2d.font = '700 28px Cairo, Tahoma';
      const lines = wrapArabicText(c2d, mainPt.detail, 860).slice(0, 3);
      lines.forEach((ln, i) => c2d.fillText(ln, W / 2, 375 + i * 48));

      roundRectPath(c2d, 260, 520, 760, 68, 18);
      c2d.fillStyle = '#FDF3E1';
      c2d.fill();
      c2d.fillStyle = '#7A4D09';
      c2d.font = '700 22px Cairo, Tahoma';
      c2d.fillText(`🌊 مثال من بيئتنا في عدن: ${ctx.adenContext}`, W / 2, 563);
    } else {
      // Infographic / Classroom Poster grid
      const list = points.slice(0, 4);
      const cardColors = ['#EEF8F2', '#EEF5FB', '#FDF5E6', '#F4EFFA'];
      const badgeColors = ['#1B8A5A', '#1565C0', '#D89028', '#6B4C9A'];
      list.forEach((pt, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cx = col === 0 ? 660 : 50;
        const cy = 175 + row * 225;
        roundRectPath(c2d, cx, cy, 570, 200, 20);
        c2d.fillStyle = cardColors[idx % cardColors.length];
        c2d.fill();
        c2d.strokeStyle = badgeColors[idx % badgeColors.length];
        c2d.lineWidth = 3;
        c2d.stroke();

        // Number circle
        c2d.beginPath();
        c2d.arc(cx + 522, cy + 48, 26, 0, Math.PI * 2);
        c2d.fillStyle = badgeColors[idx % badgeColors.length];
        c2d.fill();
        c2d.fillStyle = '#FFFFFF';
        c2d.font = '800 24px Cairo, Tahoma';
        c2d.textAlign = 'center';
        c2d.fillText(String(idx + 1), cx + 522, cy + 57);

        c2d.fillStyle = '#132830';
        c2d.font = '800 26px Cairo, Tahoma';
        c2d.textAlign = 'right';
        c2d.fillText(pt.term, cx + 482, cy + 57);

        c2d.fillStyle = '#2B3E47';
        c2d.font = '600 20px Cairo, Tahoma';
        const lines = wrapArabicText(c2d, pt.detail, 510).slice(0, 3);
        lines.forEach((ln, li) => c2d.fillText(ln, cx + 540, cy + 106 + li * 34));
      });
    }

    // Bottom footer strip
    c2d.fillStyle = '#E3EEF2';
    c2d.fillRect(0, H - 54, W, 54);
    c2d.fillStyle = pal.primary;
    c2d.font = '700 19px Cairo, Tahoma';
    c2d.textAlign = 'right';
    c2d.fillText(`🌊 الربط البيئي: ${ctx.adenContext}   |   🏫 ${ctx.school}`, W - 40, H - 20);

    const aiPrompt = `Create an educational visual illustration for the lesson "${ctx.lesson}" (${ctx.subject}, ${stage.label}) inspired by the coastal heritage of Aden, Yemen (${ctx.adenContext}).
Style: ${stage.aiArtStyle}.
Composition: Clean balanced educational focal point, modest Yemeni school students (Salim & Arwa) observing the concept in real life, warm daylight, high clarity for smartboard display.
Strict rule: text-free, clean composition, no garbled text, no watermarks, 16:9 widescreen.`;

    return { aiPrompt };
  }

  // ==================== 5. VOICE & SONGS GENERATOR ====================
  function generateAudioScripts(ctx, mode) {
    const stage = AGE_STAGES[ctx.stage] || AGE_STAGES.upper;
    const points = parsePoints(ctx.content);
    let directed = '';
    let clean = '';

    if (mode === 'song') {
      directed = `[إيقاع: إنشادي تعليمي مرح بـ 108 BPM — بدون موسيقى أو بدفّ لطيف حسب رغبة المعلم]\n\n` +
        `[اللازمة — Chorus | بصوت جماعي حماسي]\n` +
        `هَيَّا نَتَعَلَّمْ يَا أَصْحَابْ ** دَرْسَ «${ctx.lesson}» فِي الْكِتَابْ\n` +
        `مِنْ عَدَنَ الْحُلْوَةِ نَنْطَلِقُ ** وَبِنُورِ الْعِلْمِ نَتَأَلَّقُ!\n\n` +
        `[المقطع الأول — Verse 1 | بصوت واضح ومبهج]\n` +
        `أَوَّلُ فِكْرَةٍ نَفْهَمُهَا ** «${points[0].term}» نَتَقَنُهَا\n` +
        `${points[0].detail}\n\n` +
        `[المقطع الثاني — Verse 2 | بإيقاع متصاعد]\n` +
        `ثُمَّ «${(points[1] || points[0]).term}» بَعْدَهَا ** وَ«${(points[2] || points[0]).term}» يُكْمِلُهَا\n` +
        `فِي ${ctx.adenContext} نَرَاهَا ** آيَاتُ عِلْمٍ مَا أَبْهَاهَا!\n\n` +
        `[الختام التحفيزي — Outro | بتشجيع دافئ]\n` +
        `بِالْعِلْمِ نَبْنِي يَمَنَنَا ** وَنُرْفَعُ دَوْماً رَايَتَنَا!`;

      clean = `هَيَّا نَتَعَلَّمْ يَا أَصْحَابْ، دَرْسَ ${ctx.lesson} فِي الْكِتَابْ. مِنْ عَدَنَ الْحُلْوَةِ نَنْطَلِقُ، وَبِنُورِ الْعِلْمِ نَتَأَلَّقُ. ` +
        `أَوَّلُ فِكْرَةٍ نَفْهَمُهَا، ${points[0].term} نُتْقِنُهَا: ${points[0].detail}. ` +
        `ثُمَّ ${(points[1] || points[0]).term} بَعْدَهَا، وَ${(points[2] || points[0]).term} يُكْمِلُهَا. فِي ${ctx.adenContext} نَرَاهَا، آيَاتُ عِلْمٍ مَا أَبْهَاهَا. ` +
        `بِالْعِلْمِ نَبْنِي يَمَنَنَا، وَنَرْفَعُ دَوْماً رَايَتَنَا.`;
    } else if (mode === 'story') {
      directed = `[قصة تعليمية قصيرة من بيئة عدن — مناسبة لـ ${stage.label}]\n\n` +
        `[بداية دافئة وهادئة — وقفة 1 ثانية]\n` +
        `فِي صَبَاحٍ جَمِيلٍ بِمَدِينَةِ عَدَنَ، خَرَجَ سَالِمٌ وَأُخْتُهُ أَرْوَى فِي رِحْلَةٍ مَدْرَسِيَّةٍ قُرْبَ (${ctx.adenContext}).\n\n` +
        `[بنبرة دهشة وتساؤل]\n` +
        `سَأَلَتْ أَرْوَى مُعَلِّمَهَا: كَيْفَ يَرْتَبِطُ هَذَا الْمَشْهَدُ الرَّائِعُ بِدَرْسِنَا «${ctx.lesson}»؟\n\n` +
        `[بنبرة شرح مشوّق]\n` +
        `ابْتَسَمَ الْمُعَلِّمُ وَقَالَ: تَأَمَّلَا جَيِّداً! أَوَّلاً نُلَاحِظُ «${points[0].term}»: ${points[0].detail}. ` +
        `وَبَعْدَ ذَلِكَ يَأْتِي «${(points[1] || points[0]).term}»: ${(points[1] || points[0]).detail}.\n\n` +
        `[خاتمة محفّزة للطلاب]\n` +
        `صَفَّقَ سَالِمٌ وَأَرْوَى بِسَعَادَةٍ، وَوَعَدَا أَنْ يُشَارِكَا زُمَلَاءَهُمَا فِي الصَّفِّ مَا اكْتَشَفَاهُ!`;

      clean = `فِي صَبَاحٍ جَمِيلٍ بِمَدِينَةِ عَدَنَ، خَرَجَ سَالِمٌ وَأُخْتُهُ أَرْوَى فِي رِحْلَةٍ مَدْرَسِيَّةٍ قُرْبَ ${ctx.adenContext}. ` +
        `سَأَلَتْ أَرْوَى مُعَلِّمَهَا: كَيْفَ يَرْتَبِطُ هَذَا الْمَشْهَدُ الرَّائِعُ بِدَرْسِنَا ${ctx.lesson}؟ ` +
        `ابْتَسَمَ الْمُعَلِّمُ وَقَالَ: تَأَمَّلَا جَيِّداً! أَوَّلاً نُلَاحِظُ ${points[0].term}: ${points[0].detail}. ` +
        `وَبَعْدَ ذَلِكَ يَأْتِي ${(points[1] || points[0]).term}: ${(points[1] || points[0]).detail}. ` +
        `صَفَّقَ سَالِمٌ وَأَرْوَى بِسَعَادَةٍ، وَوَعَدَا أَنْ يُشَارِكَا زُمَلَاءَهُمَا فِي الصَّفِّ مَا اكْتَشَفَاهُ.`;
    } else {
      directed = `[تعليق صوتي تعليمي — الفئة: ${stage.label} | السرعة المقترحة: ${stage.ttsRate}x]\n\n` +
        `[افتتاحية حماسية دافئة]\n` +
        `أَهْلاً وَسَهْلاً بِكُمْ أَبْنَاءَنَا الطُّلَّابَ فِي دَرْسِ الْيَوْمِ مِنْ مَادَّةِ ${ctx.subject}: «${ctx.lesson}».\n\n` +
        `[شرح منظّم مع وقفة 0.8 ثانية بين كل مفهوم]\n` +
        points.map((p, i) => `[النقطة ${i + 1}] ${p.term}: ${p.detail}`).join('\n') +
        `\n\n[ربط ببيئة عدن بنبرة قريبة من الطالب]\n` +
        `وَلِكَيْ لَا نَنْسَى هَذَا الدَّرْسَ أَبَداً، تَذَكَّرُوا دَائِماً مَا نَرَاهُ فِي ${ctx.adenContext}.\n\n` +
        `[خاتمة تفاعلية]\n` +
        `وَالْآنَ يَا أَبْطَالَ ${ctx.grade}، هَلْ أَنْتُمْ مُسْتَعِدُّونَ لِتَحَدِّي الْأَسْئِلَةِ؟ هَيَّا نَبْدَأُ!`;

      clean = `أَهْلاً وَسَهْلاً بِكُمْ أَبْنَاءَنَا الطُّلَّابَ فِي دَرْسِ الْيَوْمِ مِنْ مَادَّةِ ${ctx.subject}: ${ctx.lesson}. ` +
        points.map((p) => `${p.term}: ${p.detail}.`).join(' ') +
        ` وَلِكَيْ لَا نَنْسَى هَذَا الدَّرْسَ أَبَداً، تَذَكَّرُوا دَائِماً مَا نَرَاهُ فِي ${ctx.adenContext}. ` +
        `وَالْآنَ يَا أَبْطَالَ ${ctx.grade}، هَلْ أَنْتُمْ مُسْتَعِدُّونَ لِتَحَدِّي الْأَسْئِلَةِ؟ هَيَّا نَبْدَأُ!`;
    }

    return { directed, clean, rate: stage.ttsRate };
  }

  // ==================== 6. VIDEO MONTAGE CANVAS ANIMATOR ====================
  function renderVideoFrame(canvas, ctx, styleObj, progress) {
    const points = parsePoints(ctx.content);
    const c2d = canvas.getContext('2d');
    const W = canvas.width = styleObj.w;
    const H = canvas.height = styleObj.h;
    c2d.direction = 'rtl';

    // Background by style
    c2d.fillStyle = styleObj.bg;
    c2d.fillRect(0, 0, W, H);

    if (styleObj.id === 'grid-motion') {
      c2d.strokeStyle = '#D8D8D8';
      c2d.lineWidth = 1;
      for (let x = 0; x < W; x += 32) { c2d.beginPath(); c2d.moveTo(x, 0); c2d.lineTo(x, H); c2d.stroke(); }
      for (let y = 0; y < H; y += 32) { c2d.beginPath(); c2d.moveTo(0, y); c2d.lineTo(W, y); c2d.stroke(); }
    } else if (styleObj.id === 'cosmic-dark' || styleObj.id === 'cartoon-tech' || styleObj.id === 'heritage-anime') {
      const gr = c2d.createRadialGradient(W * 0.5, H * 0.3, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.7);
      gr.addColorStop(0, styleObj.colors[1]);
      gr.addColorStop(1, styleObj.bg);
      c2d.fillStyle = gr;
      c2d.fillRect(0, 0, W, H);
      // Animated subtle floating orbs
      c2d.fillStyle = styleObj.secondary;
      c2d.globalAlpha = 0.16;
      for (let i = 0; i < 6; i++) {
        const ox = ((i * 170 + progress * 260) % (W + 80)) - 40;
        const oy = (H * 0.18 * (i + 1)) % H;
        c2d.beginPath(); c2d.arc(ox, oy, 22 + (i % 3) * 14, 0, Math.PI * 2); c2d.fill();
      }
      c2d.globalAlpha = 1;
    } else if (styleObj.id === 'whiteboard') {
      c2d.strokeStyle = styleObj.accent;
      c2d.setLineDash([10, 6]);
      c2d.lineWidth = 3;
      c2d.strokeRect(24, 24, W - 48, H - 48);
      c2d.setLineDash([]);
    }

    // Scene selection across timeline (0..1)
    const scenes = [
      { title: ctx.lesson, body: `${ctx.subject} — ${ctx.grade}\nالربط البيئي: ${ctx.adenContext}`, tag: 'مقدمة الدرس' },
      ...points.slice(0, 3).map((p, i) => ({ title: `${i + 1}. ${p.term}`, body: p.detail, tag: `المفهوم ${i + 1}` })),
      { title: 'خلاصة سريعة 🌟', body: `تذكّر دائماً مثالنا في (${ctx.adenContext})\nأنت بطل ${ctx.grade}!`, tag: 'خاتمة' }
    ];
    const sceneIndex = Math.min(scenes.length - 1, Math.floor(progress * scenes.length));
    const localP = (progress * scenes.length) - sceneIndex;
    const ease = Math.min(1, localP * 3.2);
    const scene = scenes[sceneIndex];

    // Tag capsule
    const tagW = Math.min(W - 60, 260);
    roundRectPath(c2d, (W - tagW) / 2, H * 0.12, tagW, 44, 22);
    c2d.fillStyle = styleObj.accent;
    c2d.fill();
    c2d.fillStyle = styleObj.id === 'whiteboard' || styleObj.id === 'grid-motion' || styleObj.id === 'parallax-doc' ? '#FFFFFF' : '#132830';
    c2d.font = '800 20px Cairo, Tahoma';
    c2d.textAlign = 'center';
    c2d.fillText(scene.tag, W / 2, H * 0.12 + 29);

    // Animated Title
    c2d.save();
    c2d.globalAlpha = ease;
    const slideOffset = (1 - ease) * 35;
    c2d.fillStyle = styleObj.text;
    c2d.font = `800 ${W < 600 ? 30 : 42}px Cairo, Tahoma`;
    c2d.textAlign = 'center';
    const titleLines = wrapArabicText(c2d, scene.title, W - 70);
    titleLines.forEach((ln, i) => {
      c2d.fillText(ln, W / 2, H * 0.34 + slideOffset + i * (W < 600 ? 40 : 52));
    });

    // Accent underline
    const barW = Math.min(W * 0.45, 240) * ease;
    c2d.fillStyle = styleObj.accent;
    c2d.fillRect((W - barW) / 2, H * 0.44 + slideOffset, barW, 6);

    // Animated Body Card
    const boxW = W - 72;
    const boxH = H * 0.28;
    const boxY = H * 0.50 + slideOffset * 0.6;
    roundRectPath(c2d, 36, boxY, boxW, boxH, 20);
    c2d.fillStyle = styleObj.id === 'whiteboard' || styleObj.id === 'grid-motion' ? 'rgba(15,76,92,0.08)' : 'rgba(255,255,255,0.12)';
    c2d.fill();
    c2d.strokeStyle = styleObj.secondary;
    c2d.lineWidth = 2;
    c2d.stroke();

    c2d.fillStyle = styleObj.text;
    c2d.font = `700 ${W < 600 ? 20 : 25}px Cairo, Tahoma`;
    const bodyLines = scene.body.split('\n').flatMap((part) => wrapArabicText(c2d, part, boxW - 44)).slice(0, 4);
    bodyLines.forEach((ln, i) => {
      c2d.fillText(ln, W / 2, boxY + 52 + i * (W < 600 ? 32 : 38));
    });
    c2d.restore();

    // Progress bar at bottom
    c2d.fillStyle = 'rgba(128,128,128,0.25)';
    c2d.fillRect(36, H - 36, W - 72, 10);
    c2d.fillStyle = styleObj.accent;
    c2d.fillRect(36, H - 36, (W - 72) * progress, 10);

    // Style & branding watermark
    c2d.fillStyle = styleObj.text;
    c2d.globalAlpha = 0.7;
    c2d.font = '600 15px Cairo, Tahoma';
    c2d.textAlign = 'center';
    c2d.fillText(`أسلوب: ${styleObj.name}  •  المنهج اليمني (عدن)`, W / 2, H - 52);
    c2d.globalAlpha = 1;
  }

  // ==================== 7. CURRICULUM ANALYSIS & ASSESSMENT ====================
  function generateAssessment(ctx) {
    const points = parsePoints(ctx.content);
    const bank = buildQuestionsBank(ctx);
    const allQs = [
      { bloom: 'تذكّر (مسار البداية)', pts: 2, ...bank.support[0] },
      { bloom: 'فهم (مسار الإتقان)', pts: 2, ...bank.core[0] },
      { bloom: 'تطبيق (مسار الإتقان)', pts: 3, ...bank.core[1] },
      { bloom: 'تحليل وإبداع (مسار التحدي)', pts: 3, ...bank.challenge[0] }
    ];

    const analysis = {
      concepts: points.map((p) => p.term),
      difficulties: [
        `الخلط المحتمل بين «${points[0].term}» و«${(points[1] || points[0]).term}» — يُعالج بالمقارنة البصرية.`,
        'الحاجة لتبسيط المصطلحات وربطها بمواقف ملموسة من بيئة الطالب في عدن.'
      ],
      conversionPlan: 'خطة التحويل المقترحة: 1) عرض PPTX متحرك (7 شرائح) ← 2) لعبة عجلة الحظ (3 مستويات) ← 3) فيديو قصير (60 ثانية) ← 4) اختبار ذاتي التصحيح.'
    };

    const docxSpec = {
      title: `ورقة عمل واختبار تقويمي: ${ctx.lesson}`,
      subtitle: `${ctx.school} | ${ctx.subject} — ${ctx.grade} | المنهج اليمني (عدن) | الدرجة الكلية: 10 درجات`,
      sections: [
        {
          heading: 'أولاً: نسخة الطالب (أجب عن جميع الأسئلة التالية)',
          table: {
            headers: ['#', 'السؤال والخيارات', 'مستوى بلوم', 'الدرجة'],
            rows: allQs.map((q, idx) => [
              String(idx + 1),
              `${q.q}\n${q.options.map((o, oi) => `(${['أ', 'ب', 'ج'][oi] || oi + 1}) ${o}`).join('   |   ')}`,
              q.bloom,
              `${q.pts} درجات`
            ])
          }
        },
        {
          heading: 'ثانياً: سؤال مفتوح للتفكير الناقد (مسار التحدي)',
          paragraphs: [
            `اشرح بأسلوبك كيف نلاحظ تطبيق درس «${ctx.lesson}» في (${ctx.adenContext})، واقترح فكرة عملية يستفيد منها زملاؤك في الصف.`
          ]
        },
        {
          heading: 'ثالثاً: نموذج الإجابة وتوزيع الدرجات (خاص بالمعلم)',
          table: {
            headers: ['رقم السؤال', 'الإجابة النموذجية الصحيحة', 'الدرجة'],
            rows: allQs.map((q, idx) => [String(idx + 1), q.options[q.correct], `${q.pts}`]),
            headerFill: '1B8A5A'
          }
        }
      ]
    };

    const quizHtml = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>اختبار إلكتروني — ${ctx.lesson}</title>
<style>
  body{font-family:'Cairo','Segoe UI',Tahoma,sans-serif;background:#f4f7f8;color:#16242b;margin:0;padding:18px;}
  .card{max-width:820px;margin:0 auto;background:#fff;border-radius:18px;padding:24px;border:1px solid #d7e2e7;box-shadow:0 8px 24px rgba(15,76,92,.08);}
  .hdr{background:linear-gradient(135deg,#0f4c5c,#1b7a8c);color:#fff;padding:18px 22px;border-radius:14px;margin-bottom:18px;}
  .q{border:1.5px solid #d7e2e7;border-radius:14px;padding:16px;margin-bottom:14px;}
  .q label{display:block;padding:9px 12px;margin:6px 0;border-radius:10px;border:1px solid #d7e2e7;cursor:pointer;}
  .q label:hover{background:#edf5f7;}
  .btn{background:#0f4c5c;color:#fff;border:none;padding:12px 24px;border-radius:12px;font-family:inherit;font-size:1rem;font-weight:700;cursor:pointer;}
  .res{margin-top:16px;padding:16px;border-radius:14px;font-size:1.1rem;font-weight:800;display:none;}
</style></head><body>
<div class="card">
  <div class="hdr"><h1 style="margin:0 0 6px;font-size:1.4rem;">📝 اختبار إلكتروني ذاتي التصحيح: ${ctx.lesson}</h1>
  <div>${ctx.subject} — ${ctx.grade} | المنهج اليمني (عدن)</div></div>
  <div id="qs"></div>
  <button class="btn" onclick="grade()">✅ تصحيح الاختبار وإظهار النتيجة</button>
  <div id="res" class="res"></div>
</div>
<script>
const QS = ${JSON.stringify(allQs)};
const box = document.getElementById('qs');
QS.forEach((q, idx) => {
  const div = document.createElement('div');
  div.className = 'q';
  div.innerHTML = '<strong>س' + (idx + 1) + ' (' + q.bloom + ' — ' + q.pts + ' درجات): ' + q.q + '</strong>' +
    q.options.map((o, oi) => '<label><input type="radio" name="q' + idx + '" value="' + oi + '"> ' + o + '</label>').join('');
  box.appendChild(div);
});
function grade() {
  let got = 0, total = 0;
  QS.forEach((q, idx) => {
    total += q.pts;
    const sel = document.querySelector('input[name="q' + idx + '"]:checked');
    if (sel && Number(sel.value) === q.correct) got += q.pts;
  });
  const r = document.getElementById('res');
  r.style.display = 'block';
  r.style.background = got >= total * 0.7 ? '#e4f6ee' : '#fdf3e1';
  r.style.color = got >= total * 0.7 ? '#1b8a5a' : '#8a5609';
  r.textContent = 'النتيجة النهائية: ' + got + ' من ' + total + ' (' + Math.round((got / total) * 100) + '%) — ' + (got >= total * 0.8 ? 'ممتاز يا بطل!' : 'أحسنت، راجع الإجابات وحاول مجدداً!');
}
</script></body></html>`;

    return { analysis, allQs, docxSpec, quizHtml };
  }

  function buildAntigravityPrompt(ctx) {
    const stage = AGE_STAGES[ctx.stage] || AGE_STAGES.upper;
    return `باستخدام إضافة مساعد المعلم الذكي (المنهج اليمني — عدن)، أنشئ حزمة درس متكاملة ومتناغمة بصرياً للدرس التالي:
- المادة: ${ctx.subject} | الصف: ${ctx.grade} | المرحلة: ${stage.label}
- الوحدة: ${ctx.unit} | عنوان الدرس: ${ctx.lesson} | الزمن: ${ctx.duration} دقيقة
- الربط البيئي (عدن/اليمن): ${ctx.adenContext}
- المفاهيم الأساسية:
${ctx.content}

المخرجات المطلوبة:
1. خطة درس رسمية (.docx) وفق المنهج اليمني (عدن) في outputs/lessons/
2. عرض PPTX متحرك بالتتابع (RTL) في outputs/presentations/
3. لعبة تفاعلية HTML5 بـ 3 مستويات فروق فردية في outputs/activities/
4. اختبار وورقة عمل مع نموذج الإجابة في outputs/assessments/`;
  }

  global.TeacherGenerators = {
    AGE_STAGES,
    SAMPLE_LESSONS,
    VIDEO_STYLES,
    parsePoints,
    safeSlug,
    generateLessonPlan,
    generateSlideDeck,
    generateStandaloneGameHtml,
    renderVisualToCanvas,
    generateAudioScripts,
    renderVideoFrame,
    generateAssessment,
    buildAntigravityPrompt
  };
})(window);
