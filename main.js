(function () {
  "use strict";
  var A = "#a78bfa", B = "#22d3ee";
  var SVGNS = "http://www.w3.org/2000/svg";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- hero network ---------- */
  var L1 = [90, 150, 210, 270], L2 = [70, 130, 190, 250, 290], L3 = [120, 180, 240];
  var X1 = 80, X2 = 210, X3 = 340;
  var wires = document.getElementById("wires"), nodes = document.getElementById("nodes");
  var d = [];
  L1.forEach(function (a) { L2.forEach(function (b) { d.push("M" + X1 + " " + a + " L" + X2 + " " + b); }); });
  L2.forEach(function (a) { L3.forEach(function (b) { d.push("M" + X2 + " " + a + " L" + X3 + " " + b); }); });
  var p = document.createElementNS(SVGNS, "path"); p.setAttribute("d", d.join(" ")); wires.appendChild(p);
  function node(x, y, r, on, col, delay) {
    var c = document.createElementNS(SVGNS, "circle");
    c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", r);
    c.setAttribute("stroke", on ? col : "#8b93a7"); c.setAttribute("fill", on ? col : "#0b0f16");
    if (on) { c.setAttribute("class", "pulse"); c.style.animationDelay = delay + "s"; }
    nodes.appendChild(c);
  }
  L1.forEach(function (y, i) { node(X1, y, 6, i === 1 || i === 2, A, i * 0.3); });
  L2.forEach(function (y, i) { node(X2, y, 6, i === 1 || i === 2, B, 0.4 + i * 0.2); });
  L3.forEach(function (y, i) { node(X3, y, i === 1 ? 9 : 6, i === 1, B, 0); });

  /* ---------- toolkit ---------- */
  var stack = [
    ["ml / dl", ["TensorFlow", "Keras", "PyTorch", "scikit-learn", "XGBoost"]],
    ["llm / nlp", ["LangChain", "OpenAI", "Pinecone", "FAISS"]],
    ["vision", ["OpenCV", "YOLOv8", "EfficientNet"]],
    ["data", ["Python", "SQL", "Pandas", "NumPy", "Plotly"]],
    ["ship", ["FastAPI", "Streamlit", "Gradio", "Docker", "MLflow"]]
  ];
  document.getElementById("kit").innerHTML = stack.map(function (r, i) {
    return '<div class="srow"><div class="slab" style="color:' + (i % 2 ? B : A) + '">' + r[0] + '</div><div class="tags">' +
      r[1].map(function (t) { return '<span class="tag">' + t + "</span>"; }).join("") + "</div></div>";
  }).join("");

  /* ---------- projects ---------- */
  var wave = "M0 76 L40 76 L50 70 L58 76 L74 76 L80 40 L88 98 L94 76 L130 76 L140 70 L148 76 L164 76 L170 44 L178 96 L184 76 L200 76 L206 68 L212 76 L218 76 L222 28 L228 104 L234 76 L244 76 L250 66 L256 76 L262 76 L266 24 L272 106 L278 76 L290 76 L296 68 L302 76 L316 76 L322 46 L330 96 L336 76 L372 76 L380 70 L388 76 L412 76";
  var tiles = "", pos = [[40,22],[72,22],[104,22],[136,22],[40,54],[72,54],[104,54],[136,54],[40,86],[72,86],[104,86]];
  pos.forEach(function (q, i) {
    tiles += '<rect x="' + q[0] + '" y="' + q[1] + '" width="26" height="26" rx="5" fill="#8b93a7" fill-opacity=".16"/>' +
      '<rect class="tile-hl" style="animation-delay:' + (i * 0.4) + 's" x="' + q[0] + '" y="' + q[1] + '" width="26" height="26" rx="5" fill="' + A + '"/>';
  });
  var V = 'viewBox="0 0 412 130" preserveAspectRatio="xMidYMid meet" aria-hidden="true"';
  var projects = [
    { url: "https://github.com/byshaden/childtrack", name: "ChildTrack", meta: { en: "team of 3", ar: "فريق من 3" },
      desc: { en: "Real-time detection and tracking of adults and children, with alerts when a child is left alone.", ar: "كشف وتتبع البالغين والأطفال في الفيديو لحظيًا، مع تنبيه عند بقاء الطفل وحده." },
      stack: "yolo · tracking · re-id · gradio",
      bg: "radial-gradient(70% 100% at 50% 100%,rgba(34,211,238,.14),transparent),#0b0f16",
      vis: '<svg ' + V + '><line x1="0" y1="112" x2="412" y2="112" stroke="#262c38"/><g class="walk"><circle cx="150" cy="44" r="10" fill="#8b93a7" fill-opacity=".5"/><rect x="138" y="58" width="24" height="44" rx="10" fill="#8b93a7" fill-opacity=".5"/><rect x="124" y="26" width="52" height="84" rx="4" fill="none" stroke="' + B + '" stroke-width="1.5"/><rect x="124" y="14" width="40" height="13" rx="2" fill="' + B + '"/><text x="128" y="24" fill="#0b0f16" font-family="JetBrains Mono" font-size="9">adult</text><circle cx="236" cy="70" r="8" fill="#8b93a7" fill-opacity=".5"/><rect x="226" y="81" width="20" height="24" rx="8" fill="#8b93a7" fill-opacity=".5"/><rect x="216" y="56" width="40" height="54" rx="4" fill="none" stroke="' + A + '" stroke-width="1.5"/><rect x="216" y="44" width="40" height="13" rx="2" fill="' + A + '"/><text x="220" y="54" fill="#0b0f16" font-family="JetBrains Mono" font-size="9">child</text><path class="ants" d="M176 84 Q196 74 216 84" fill="none" stroke="#f0f6fc" stroke-opacity=".6"/></g><text x="300" y="100" fill="#3fb950" font-family="JetBrains Mono" font-size="10">● group G1</text></svg>' },
    { url: "https://github.com/byshaden/Wesad", name: { en: "Stress Detection", ar: "كشف التوتر" }, meta: { en: "team of 4", ar: "فريق من 4" },
      desc: { en: "Classifies stress from wearable signals (WESAD) and compares four tuned models in a Streamlit app.", ar: "تصنيف التوتر من إشارات الأجهزة القابلة للارتداء (WESAD) ومقارنة أربعة نماذج في تطبيق Streamlit." },
      stack: "xgboost · svm · streamlit", bg: "#0b0f16",
      vis: '<svg ' + V + '><rect x="196" y="16" width="110" height="98" fill="' + A + '" fill-opacity=".10"/><text x="204" y="30" fill="' + A + '" font-family="JetBrains Mono" font-size="9">stress</text><text x="16" y="30" fill="#6e7681" font-family="JetBrains Mono" font-size="9">BVP · EDA · RESP · TEMP</text><path d="' + wave + '" fill="none" stroke="' + B + '" stroke-opacity=".18" stroke-width="1.6"/><path class="ecg" d="' + wave + '" fill="none" stroke="' + B + '" stroke-width="1.8" stroke-linejoin="round"/></svg>' },
    { url: "https://github.com/byshaden/RAG-System", name: "RAG System", meta: { en: "solo", ar: "فردي" },
      desc: { en: "Answers questions grounded strictly in a PDF, with diverse retrieval and conversation memory.", ar: "يجيب على الأسئلة اعتمادًا على ملف PDF فقط، مع استرجاع متنوع وذاكرة للمحادثة." },
      stack: "langchain · cohere · faiss · llama 3.3",
      bg: "radial-gradient(60% 100% at 80% 50%,rgba(167,139,250,.14),transparent),#0b0f16",
      vis: '<svg ' + V + '><rect x="34" y="30" width="54" height="70" rx="6" fill="none" stroke="#8b93a7"/><text x="61" y="70" fill="#a5adbb" font-family="JetBrains Mono" font-size="11" text-anchor="middle">PDF</text><path class="ants" d="M98 65 L130 65" stroke="' + A + '" stroke-width="1.5"/><rect x="140" y="30" width="70" height="14" rx="3" fill="#8b93a7" fill-opacity=".25"/><rect class="hit" x="140" y="50" width="70" height="14" rx="3" fill="' + A + '"/><rect x="140" y="70" width="70" height="14" rx="3" fill="#8b93a7" fill-opacity=".25"/><rect class="hit" style="animation-delay:.6s" x="140" y="90" width="70" height="14" rx="3" fill="' + A + '"/><text x="175" y="122" fill="#6e7681" font-family="JetBrains Mono" font-size="9" text-anchor="middle">top-k · MMR</text><path class="ants" d="M220 65 L252 65" stroke="' + A + '" stroke-width="1.5"/><rect x="262" y="38" width="120" height="54" rx="12" fill="#161d29" stroke="' + A + '" stroke-opacity=".6"/><rect x="276" y="54" width="90" height="5" rx="2.5" fill="#d0d7de"/><rect x="276" y="64" width="70" height="5" rx="2.5" fill="#d0d7de" fill-opacity=".6"/><text x="276" y="84" fill="' + A + '" font-family="JetBrains Mono" font-size="8">[source: p.4]</text></svg>' },
    { url: "https://github.com/byshaden/Saudi-Culinary-Chatbot", name: { en: "Norah · نورة", ar: "نورة · Norah" }, meta: { en: "team of 4", ar: "فريق من 4" },
      desc: { en: "A bilingual chatbot that introduces Saudi cuisine through conversation and step-by-step recipes.", ar: "شات بوت ثنائي اللغة يعرّف بالمطبخ السعودي عبر المحادثة ووصفات خطوة بخطوة." },
      stack: "python · nlp · streamlit",
      bg: "radial-gradient(60% 100% at 20% 50%,rgba(34,211,238,.12),transparent),#0b0f16",
      vis: '<div class="chat" aria-hidden="true"><div class="q" dir="ltr">What\'s a traditional Saudi dish?</div><div class="a" dir="rtl" lang="ar">أهلًا! جرّب الكبسة، أعلمك طريقتها؟</div></div>' },
    { url: "https://github.com/byshaden/Transfer-learning-and-finetuning", name: { en: "Food11 Classifier", ar: "مصنّف Food11" }, meta: { en: "solo", ar: "فردي" },
      desc: { en: "EfficientNetB0 on 11 food classes, comparing feature extraction with fine-tuning.", ar: "EfficientNetB0 على 11 فئة طعام، مع مقارنة استخراج الخصائص بالضبط الدقيق." },
      stack: "tensorflow · efficientnet · mlflow", bg: "#0b0f16",
      vis: '<svg ' + V + '>' + tiles + '<path d="M180 67 L214 67" stroke="#3d4451" stroke-width="1.5"/><text x="232" y="40" fill="#6e7681" font-family="JetBrains Mono" font-size="9">test accuracy</text><text x="232" y="80" fill="#f0f6fc" font-family="Space Grotesk" font-size="38" font-weight="700">91.6%</text><rect x="232" y="94" width="140" height="5" rx="2.5" fill="#262c38"/><rect class="growbar" x="232" y="94" width="128" height="5" rx="2.5" fill="' + A + '"/></svg>' }
  ];

  var I18N = {
    en: {
      logo: "Shaden Abdullah", nav_about: "About", nav_work: "Work", nav_contact: "Contact",
      name1: "Shaden", name2: "Abdullah", altname: "شادن عبدالله",
      role: "AI Specialist · NLP · RAG & LLMs · Computer Vision",
      cta_work: "View my work", cta_contact: "Get in touch",
      l_about: "01 · ABOUT", lead: 'I turn data into <span class="vi">AI products</span> that solve real problems.',
      about_p: "AI Specialist with a Bachelor's in Artificial Intelligence. I work across machine learning, computer vision and NLP, from data and models to APIs and interfaces, with a focus on healthcare and legal tech.",
      about_alt: "أحوّل البيانات إلى حلول ذكية تصنع أثرًا حقيقيًا",
      l_edu: "02 · EDUCATION", deg: "Artificial Intelligence", deg_y: "graduated 2025", boot: "AI Models Bootcamp", boot_y: "Tuwaiq Academy · 2026",
      l_kit: "03 · TOOLKIT", l_work: "04 · SELECTED WORK", work_t: "Things I've built",
      featured: "FEATURED", b_meta: "capstone · team of 4",
      b_desc: "AI legal contract analyzer for Saudi law. Upload a contract, get a risk verdict, clause-by-clause explanations, and a legal-advisor chat that knows your contract.",
      live: "Live demo ↗", code: "Code ↗", view: "View repo", more: "+ 8 MORE", j_t: "AI Bootcamp Journey",
      j_d: "Hands-on tasks from regression to autoencoders: classical ML, deep learning, computer vision and data analysis.", j_go: "Explore the collection",
      l_contact: "05 · CONTACT", contact_t: "Let's build something smart.", contact_p: "Open to AI and ML roles, collaborations and interesting problems.",
      foot: "Designed & built in Saudi Arabia", lang: "عربي", title: "Shaden Abdullah · AI Specialist"
    },
    ar: {
      logo: "شادن عبدالله", nav_about: "نبذة", nav_work: "أعمالي", nav_contact: "تواصل",
      name1: "شادن", name2: "عبدالله", altname: "Shaden Abdullah",
      role: "أخصائية ذكاء اصطناعي · معالجة اللغة · RAG ونماذج اللغة · الرؤية الحاسوبية",
      cta_work: "شاهد أعمالي", cta_contact: "تواصل معي",
      l_about: "01 · نبذة", lead: 'أحوّل البيانات إلى <span class="vi">منتجات ذكاء اصطناعي</span> تحل مشكلات حقيقية.',
      about_p: "أخصائية ذكاء اصطناعي حاصلة على بكالوريوس الذكاء الاصطناعي. أعمل في تعلّم الآلة والرؤية الحاسوبية ومعالجة اللغة الطبيعية، من البيانات والنماذج إلى واجهات البرمجة والتطبيقات، مع تركيز على الرعاية الصحية والتقنية القانونية.",
      about_alt: "I turn data into smart solutions with real impact.",
      l_edu: "02 · التعليم", deg: "الذكاء الاصطناعي", deg_y: "تخرّجت 2025", boot: "معسكر نماذج الذكاء الاصطناعي", boot_y: "أكاديمية طويق · 2026",
      l_kit: "03 · الأدوات", l_work: "04 · أعمال مختارة", work_t: "مشاريع بنيتها",
      featured: "مميّز", b_meta: "مشروع التخرج · فريق من 4",
      b_desc: "محلّل عقود قانونية بالذكاء الاصطناعي وفق الأنظمة السعودية. ارفع العقد واحصل على تقييم للمخاطر، وشرح لكل بند، ومستشار قانوني ذكي يعرف عقدك.",
      live: "العرض المباشر ↗", code: "الكود ↗", view: "عرض المشروع", more: "+ 8 مهام أخرى", j_t: "رحلة معسكر الذكاء الاصطناعي",
      j_d: "مهام عملية من الانحدار إلى المشفّرات التلقائية: تعلّم آلة، تعلّم عميق، رؤية حاسوبية وتحليل بيانات.", j_go: "استكشف المجموعة",
      l_contact: "05 · تواصل", contact_t: "لنبنِ شيئًا ذكيًا معًا.", contact_p: "متاحة لفرص العمل في الذكاء الاصطناعي وتعلّم الآلة، وللتعاون والمشكلات المثيرة.",
      foot: "صُمّم وبُني في المملكة العربية السعودية", lang: "English", title: "شادن عبدالله · أخصائية ذكاء اصطناعي"
    }
  };

  function pick(v, lang) { return typeof v === "string" ? v : v[lang]; }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  function renderProjects(lang) {
    var t = I18N[lang];
    var html = projects.map(function (p) {
      return '<a class="pc reveal in" href="' + p.url + '" target="_blank" rel="noopener">' +
        '<div class="vis" style="background:' + p.bg + '">' + p.vis + "</div>" +
        '<div class="pt"><div class="ph"><h3 class="pn">' + esc(pick(p.name, lang)) + '</h3><span class="pm">' + esc(pick(p.meta, lang)) + "</span></div>" +
        '<p class="pd">' + esc(pick(p.desc, lang)) + '</p><div class="ps" dir="ltr">' + p.stack + "</div>" +
        '<div class="go">' + t.view + ' <span class="arrow">→</span></div></div></a>';
    }).join("");
    html += '<a class="pc journey reveal in" href="https://github.com/byshaden/ai-bootcamp-journey" target="_blank" rel="noopener">' +
      '<div class="label">' + t.more + '</div><div><h3 class="jt">' + t.j_t + '</h3><p class="pd" style="margin-top:10px">' + t.j_d + "</p></div>" +
      '<div class="go">' + t.j_go + ' <span class="arrow">→</span></div></a>';
    document.getElementById("projects").innerHTML = html;
  }

  function setLang(lang) {
    var t = I18N[lang], root = document.documentElement;
    root.lang = lang; root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t.title;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n"); if (t[k] != null) el.textContent = t[k];
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var k = el.getAttribute("data-i18n-html"); if (t[k] != null) el.innerHTML = t[k];
    });
    // the "other language" lines flip direction
    ["altname", "about_alt"].forEach(function (k) {
      var el = document.querySelector('[data-i18n="' + k + '"]');
      var other = lang === "ar" ? "en" : "ar";
      el.lang = other; el.dir = other === "ar" ? "rtl" : "ltr";
      el.style.fontFamily = other === "ar" ? "var(--ar)" : "var(--sans)";
    });
    document.getElementById("lang").textContent = t.lang;
    document.getElementById("lang").setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
    renderProjects(lang);
    try { localStorage.setItem("lang", lang); } catch (e) {}
  }

  var saved = "en";
  try { saved = localStorage.getItem("lang") || "en"; } catch (e) {}
  setLang(saved === "ar" ? "ar" : "en");
  document.getElementById("lang").addEventListener("click", function () {
    setLang(document.documentElement.lang === "ar" ? "en" : "ar");
  });

  /* ---------- terminal ---------- */
  var lines = [
    ["cmd", "whoami"], ["out", "shaden · ai specialist"],
    ["cmd", "cat focus.txt"], ["out", "rag · arabic llms · computer vision"],
    ["cmd", "status"], ["gr", "● open to ai roles"]
  ];
  var term = document.getElementById("term");
  function lineEl(kind) {
    var div = document.createElement("div"); div.className = "ln " + kind;
    if (kind === "cmd") { var pr = document.createElement("span"); pr.className = "pr"; pr.textContent = "$ "; div.appendChild(pr); }
    var txt = document.createElement("span"); if (kind !== "cmd") txt.className = kind; div.appendChild(txt);
    term.appendChild(div); return txt;
  }
  function finish() {
    var div = document.createElement("div"); div.className = "ln cmd";
    div.innerHTML = '<span class="pr">$ </span><span class="cur"></span>'; term.appendChild(div);
  }
  if (reduced) {
    lines.forEach(function (l) { lineEl(l[0]).textContent = l[1]; }); finish();
  } else {
    var li = 0;
    (function next() {
      if (li >= lines.length) return finish();
      var l = lines[li++], el = lineEl(l[0]);
      if (l[0] !== "cmd") { el.textContent = l[1]; return setTimeout(next, 350); }
      var i = 0;
      (function type() {
        el.textContent = l[1].slice(0, ++i);
        if (i < l[1].length) setTimeout(type, 55); else setTimeout(next, 300);
      })();
    })();
  }

  /* ---------- reveal on scroll ---------- */
  var els = document.querySelectorAll(".reveal:not(.in)");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }
})();
