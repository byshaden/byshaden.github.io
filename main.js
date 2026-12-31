(function () {
  "use strict";
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  /* the page refuses to run inside someone else's frame (clickjacking) */
  if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch (e) { document.documentElement.style.display = "none"; return; } }
  var lang = "en";

  /* ---------- page loader: nodes appear and wire together as real progress (images + fonts) comes in, then the screen lifts ---------- */
  var revealed = new Promise(function (done) {
    var box = $("#loader");
    if (!box) { done(); return; }
    var bar = $("#loBar"), pctEl = $("#loPct"), cv = $("#loNet"), ctx = cv.getContext("2d");
    var t0 = performance.now(), shown = 0, target = 0, finished = false, closing = 0;
    var seen = false; try { seen = sessionStorage.getItem("sh-seen") === "1"; sessionStorage.setItem("sh-seen", "1"); } catch (e) {}
    var minShow = reduced ? 200 : (seen ? 300 : 900);
    /* real progress: every image on the page (lazy ones are fetched now too, so nothing pops in later),
       the fonts, and the browser's own load event. The loader opens only when all of them are in. */
    var srcs = $$("img").map(function (i) { return i.currentSrc || i.src; }).filter(function (u, k, a) { return u && a.indexOf(u) === k; });
    var total = srcs.length + 2, got = 0, keep = [];
    function bump() { got++; target = got / total * 100; if (got >= total) finish(); }
    srcs.forEach(function (u) { var im = new Image(); keep.push(im); im.onload = im.onerror = function () { (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(bump); }; im.src = u; });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(bump);
    if (document.readyState === "complete") bump(); else addEventListener("load", bump, { once: true });

    /* the network: nodes scattered round the centre, each with the progress value at which it lights up */
    var W, H, dpr = Math.min(2, devicePixelRatio || 1), nodes = [], edges = [];
    function build() {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = 26, cx = W / 2, cy = H / 2 - 18, R = Math.min(W, H) * 0.09 + 34;
      nodes = []; edges = [];
      for (var i = 0; i < n; i++) {
        var a = i * 2.399963 + 0.3, r = R * Math.sqrt((i + 0.5) / n);
        nodes.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, at: (r / R) * 80 + Math.random() * 8, ph: Math.random() * 6.28, s: 0.9 + Math.random() * 0.9 });
      }
      nodes.forEach(function (p, i) {
        var near = nodes.map(function (q, j) { return { j: j, d: Math.hypot(p.x - q.x, p.y - q.y) }; }).filter(function (o) { return o.j > i; }).sort(function (u, v) { return u.d - v.d; }).slice(0, 2);
        near.forEach(function (o) { edges.push({ a: i, b: o.j, at: Math.max(p.at, nodes[o.j].at) + 4 }); });
      });
    }
    build();
    var rz; addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(build, 120); });

    function draw(now) {
      var t = now - t0;
      shown += ((finished ? 100 : target) - shown) * (reduced ? 1 : 0.08);
      var v = shown;
      bar.style.transform = "scaleX(" + (v / 100).toFixed(4) + ")";
      pctEl.textContent = Math.round(v);
      ctx.clearRect(0, 0, W, H);
      /* the whole network is there from the first frame as a faint outline; loading lights it up */
      ctx.strokeStyle = "rgba(151,57,63,.08)"; ctx.lineWidth = 0.6; ctx.beginPath();
      edges.forEach(function (e) { var A = nodes[e.a], B = nodes[e.b]; ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); }); ctx.stroke();
      ctx.fillStyle = "rgba(151,57,63,.18)";
      nodes.forEach(function (p) { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 0.8, 0, 6.29); ctx.fill(); });
      /* signals travel the wired edges */
      edges.forEach(function (e, k) {
        var k1 = Math.min(1, Math.max(0, (v - e.at) / 10)); if (!k1) return;
        var A = nodes[e.a], B = nodes[e.b], ex = A.x + (B.x - A.x) * k1, ey = A.y + (B.y - A.y) * k1;
        ctx.strokeStyle = "rgba(151,57,63," + (0.22 + closing * 0.4) + ")"; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(ex, ey); ctx.stroke();
        if (k1 === 1 && !reduced) {
          var f = ((now / 1400) + k * 0.137) % 1;
          ctx.fillStyle = "rgba(184,96,95,.75)"; ctx.beginPath(); ctx.arc(A.x + (B.x - A.x) * f, A.y + (B.y - A.y) * f, 0.9, 0, 6.29); ctx.fill();
        }
      });
      nodes.forEach(function (p) {
        var k2 = Math.min(1, Math.max(0, (v - p.at) / 6)); if (!k2) return;
        var pulse = reduced ? 1 : 1 + Math.sin(now / 600 + p.ph) * 0.18;
        var glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 4);
        glow.addColorStop(0, "rgba(234,184,178," + (0.55 * k2) + ")"); glow.addColorStop(1, "rgba(234,184,178,0)");
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 4, 0, 6.29); ctx.fill();
        ctx.fillStyle = "rgba(151,57,63," + k2 + ")"; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * k2 * pulse * (1 + closing * 0.5), 0, 6.29); ctx.fill();
      });
      if (finished && closing < 1) closing = Math.min(1, closing + 0.05);
      if (!box.classList.contains("gone")) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);

    function finish() {
      if (finished) return;
      var wait = Math.max(0, minShow - (performance.now() - t0));
      setTimeout(function () {
        finished = true;
        setTimeout(function () {
          box.classList.add("out"); box.setAttribute("aria-hidden", "true"); done();
          setTimeout(function () { box.classList.add("gone"); }, 1050);
        }, reduced ? 0 : 650);
      }, wait);
    }
    setTimeout(finish, 20000); /* only if something never answers at all */
  });

  /* ---------- data ---------- */
  var more = [
    { url: "https://github.com/byshaden/Wesad", name: { en: "Stress Detection", ar: "كشف التوتر" }, meta: { en: "team of 4 · machine learning", ar: "فريق من 4 · تعلّم آلة" },
      desc: { en: "Classifies stress from wearable signals (WESAD) and compares four tuned models in a Streamlit app.", ar: "تصنيف التوتر من إشارات الأجهزة القابلة للارتداء (WESAD) ومقارنة أربعة نماذج في تطبيق Streamlit." }, stack: "xgboost · svm · streamlit", fig: "stress" },
    { url: "https://github.com/byshaden/RAG-System", name: { en: "RAG System", ar: "نظام RAG" }, meta: { en: "solo · LLM", ar: "فردي · نماذج لغوية" },
      desc: { en: "Answers questions grounded strictly in a PDF, with diverse retrieval and conversation memory.", ar: "يجيب على الأسئلة اعتمادًا على ملف PDF فقط، مع استرجاع متنوع وذاكرة للمحادثة." }, stack: "langchain · cohere · faiss · llama 3.3", fig: "rag" },
    { url: "https://github.com/byshaden/Saudi-Culinary-Chatbot", name: { en: "Norah · نورة", ar: "نورة · Norah" }, meta: { en: "team of 4 · NLP", ar: "فريق من 4 · لغة" },
      desc: { en: "A bilingual chatbot that introduces Saudi cuisine through conversation and step-by-step recipes.", ar: "شات بوت ثنائي اللغة يعرّف بالمطبخ السعودي عبر المحادثة ووصفات خطوة بخطوة." }, stack: "python · nlp · streamlit", fig: "norah" },
    { url: "https://github.com/byshaden/Transfer-learning-and-finetuning", name: { en: "Food11 Classifier", ar: "مصنّف Food11" }, meta: { en: "solo · vision", ar: "فردي · رؤية" },
      desc: { en: "EfficientNetB0 on 11 food classes, comparing feature extraction with fine-tuning.", ar: "EfficientNetB0 على 11 فئة طعام، مع مقارنة استخراج الخصائص بالضبط الدقيق." }, stack: "tensorflow · efficientnet · mlflow", fig: "food" },
    { url: "https://github.com/byshaden/ai-bootcamp-journey", name: { en: "Riyadh Real Estate EDA", ar: "تحليل عقارات الرياض" }, meta: { en: "data analysis", ar: "تحليل بيانات" },
      desc: { en: "Cleaned and analyzed Riyadh property listings: premium districts show 2–3× higher median prices.", ar: "تنظيف وتحليل عروض العقارات في الرياض: الأحياء المميزة أعلى بمرتين إلى ثلاث في متوسط السعر." }, stack: "pandas · matplotlib · seaborn", fig: "eda" },
    { url: "https://github.com/byshaden/ai-bootcamp-journey", dark: true, name: { en: "AI Bootcamp Journey", ar: "رحلة المعسكر" }, meta: { en: "+ 8 more tasks", ar: "+ 8 مهام أخرى" },
      desc: { en: "From regression to autoencoders: CNN 89.2%, LSTM 86.5%, breast-cancer classifier with 98.6% recall.", ar: "من الانحدار إلى المشفّرات التلقائية: CNN بدقة 89.2٪، LSTM بدقة 86.5٪، ومصنّف سرطان الثدي باستدعاء 98.6٪." }, stack: "classical ml · deep learning · cv · data", fig: "camp" }
  ];
  var path = [
    { now: true, w: { en: "2026 —", ar: "2026 —" }, t: { en: "Founder & Developer", ar: "مؤسِّسة ومطوّرة" }, o: { en: "Luqya · getluqya.com", ar: "لُقيا · getluqya.com" }, d: { en: "Building a Saudi digital-invitation platform, now in pre-launch: product, design and development.", ar: "أبني منصة دعوات رقمية سعودية، قبل الإطلاق: المنتج والتصميم والتطوير." } },
    { w: { en: "Feb–Apr 2026", ar: "فبراير–أبريل 2026" }, t: { en: "Building and Developing AI Models Bootcamp", ar: "معسكر بناء وتطوير نماذج الذكاء الاصطناعي" }, o: { en: "Tuwaiq Academy", ar: "أكاديمية طويق" }, d: { en: "ML, deep learning, computer vision, NLP and LLMs through team projects. Capstone: Basira.", ar: "تعلّم آلة وتعلّم عميق ورؤية حاسوبية ولغة ونماذج لغوية عبر مشاريع جماعية. المشروع الختامي: بصيرة." } },
    { w: { en: "Jan–Jun 2025", ar: "يناير–يونيو 2025" }, t: { en: "Intern, Digital Transformation", ar: "متدرّبة، التحول الرقمي" }, o: { en: "Aseer Municipality", ar: "أمانة منطقة عسير" }, d: { en: "Data analysis and reporting for digital transformation initiatives; support for the municipality's digital systems.", ar: "تحليل بيانات وإعداد تقارير لمبادرات التحول الرقمي، ودعم الأنظمة الرقمية في الأمانة." } },
    { w: { en: "2021–2025", ar: "2021–2025" }, t: { en: "B.Sc. Artificial Intelligence", ar: "بكالوريوس الذكاء الاصطناعي" }, o: { en: "University of Bisha", ar: "جامعة بيشة" }, d: { en: "Graduation project: breast-cancer detection in mammograms with YOLOv8.", ar: "مشروع التخرج: كشف سرطان الثدي في صور الماموجرام باستخدام YOLOv8." } }
  ];
  var kit = [
    ["ml / dl", "TensorFlow · Keras · PyTorch · scikit-learn · XGBoost"],
    ["llm / nlp", "LangChain · OpenAI · Pinecone · FAISS"],
    ["vision", "OpenCV · YOLOv8 · EfficientNet"],
    ["data", "Python · SQL · Pandas · NumPy · Plotly"],
    ["ship", "FastAPI · Streamlit · Gradio · Docker · MLflow"]
  ];

  /* ---------- small line drawings, one per project card ---------- */
  var FIG = {
    stress: '<svg viewBox="0 0 240 90"><path class="f-soft" d="M6 62H234"/><path class="f-line" pathLength="1" d="M6 52 H40 l6-10 6 18 6-26 6 18 H96 q8 0 12-8 l5-26 6 50 6-40 5 24 q4 12 14 12 H234"/><rect class="f-band" x="104" y="8" width="48" height="66" rx="8"/><circle class="f-dot" r="3.6"><animateMotion dur="4.2s" repeatCount="indefinite" path="M6 52 H40 l6-10 6 18 6-26 6 18 H96 q8 0 12-8 l5-26 6 50 6-40 5 24 q4 12 14 12 H234"/></circle><text x="128" y="86" class="f-t">stress</text></svg>',
    rag: '<svg viewBox="0 0 240 90"><path class="f-box" d="M14 14h30l10 10v50H14z"/><path class="f-soft" d="M44 14v10h10"/><path class="f-ink" d="M22 34h22M22 44h26M22 54h18M22 64h24"/><path class="f-arr" d="M64 46h28"/><g class="f-cells"><rect x="100" y="22" width="14" height="14" rx="3"/><rect x="118" y="22" width="14" height="14" rx="3" class="hot"/><rect x="136" y="22" width="14" height="14" rx="3"/><rect x="100" y="40" width="14" height="14" rx="3"/><rect x="118" y="40" width="14" height="14" rx="3"/><rect x="136" y="40" width="14" height="14" rx="3" class="hot"/><rect x="100" y="58" width="14" height="14" rx="3" class="hot"/><rect x="118" y="58" width="14" height="14" rx="3"/><rect x="136" y="58" width="14" height="14" rx="3"/></g><path class="f-arr" d="M158 46h20"/><path class="f-box" d="M184 26h46a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-30l-10 10v-10h-6a8 8 0 0 1-8-8V34a8 8 0 0 1 8-8z"/><path class="f-ink" d="M192 40h30M192 49h20"/></svg>',
    norah: '<svg viewBox="0 0 240 90"><path class="f-box f-fill" d="M134 8h92a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8h-84l-10 8V16a8 8 0 0 1 8-8z"/><path class="f-ink" d="M146 24h56"/><path class="f-box" d="M14 46h112a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H24l-10 6V54a8 8 0 0 1 8-8z" transform="translate(-6 -2)"/><g class="f-steps"><circle cx="22" cy="58" r="5"/><path class="f-ink" d="M32 58h56"/><circle cx="22" cy="72" r="5"/><path class="f-ink" d="M32 72h40"/></g><g class="f-type"><circle cx="150" cy="70" r="3"/><circle cx="160" cy="70" r="3"/><circle cx="170" cy="70" r="3"/></g></svg>',
    food: '<svg viewBox="0 0 240 90"><g class="f-plates"></g><path class="f-arr" d="M128 46h22"/><g class="f-bars"><rect x="160" y="22" width="70" height="9" rx="4.5" class="b1"/><rect x="160" y="41" width="34" height="9" rx="4.5"/><rect x="160" y="60" width="18" height="9" rx="4.5"/></g></svg>',
    eda: '<svg viewBox="0 0 240 90"><path class="f-soft" d="M12 80H232M12 80V8"/><g class="f-cols"></g><path class="f-mid" d="M12 44H232"/><text x="232" y="38" class="f-t" text-anchor="end">median</text></svg>',
    camp: '<svg viewBox="0 0 240 90"><path class="f-route" pathLength="1" d="M14 70 C50 70 46 26 84 30 S122 70 156 56 S196 14 226 18"/><g class="f-stops"><circle cx="14" cy="70" r="5"/><circle cx="84" cy="30" r="5"/><circle cx="156" cy="56" r="5"/><circle cx="226" cy="18" r="7" class="last"/></g><text x="14" y="88" class="f-t">regression</text><text x="212" y="10" class="f-t" text-anchor="end">autoencoders</text></svg>'
  };
  /* Food11: eleven classes, one picked */
  (function () { var g = ""; for (var i = 0; i < 11; i++) { var cx = 18 + (i % 4) * 28, cy = 18 + Math.floor(i / 4) * 27; g += '<circle cx="' + cx + '" cy="' + cy + '" r="10"' + (i === 6 ? ' class="hot"' : "") + "/>"; } FIG.food = FIG.food.replace('<g class="f-plates"></g>', '<g class="f-plates">' + g + "</g>"); })();
  /* Riyadh: median price by district, same shape as the analysis chart (top districts 2-3x the rest) */
  (function () { var h = [1.45, 0.92, 0.9, 0.8, 0.77, 0.76, 0.76, 0.6, 0.6, 0.58], g = ""; h.forEach(function (v, i) { var bh = v / 1.45 * 68; g += '<rect x="' + (22 + i * 21) + '" y="' + (80 - bh) + '" width="13" height="' + bh + '" rx="3"' + (i < 3 ? ' class="hot"' : "") + ' style="--d:' + i * 60 + 'ms"/>'; }); FIG.eda = FIG.eda.replace('<g class="f-cols"></g>', '<g class="f-cols">' + g + "</g>"); })();
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function render() {
    var go = lang === "ar" ? "عرض المشروع <b>←</b>" : "View repo <b>→</b>";
    $("#grid").innerHTML = more.map(function (p, i) {
      var body = (p.fig ? '<div class="fig" aria-hidden="true">' + FIG[p.fig] + "</div>" : "") + '<span class="cm">' + esc(p.meta[lang]) + "</span><h4>" + esc(p.name[lang]) + "</h4><p>" + esc(p.desc[lang]) + '</p><span class="cs" dir="ltr">' + p.stack + '</span><span class="go">' + go + "</span>";
      var cls = "card rv" + (p.dark ? " dark" : "") + (p.img ? " img" : "");
      return '<a class="' + cls + '" style="--i:' + (i % 3) + '" href="' + p.url + '" target="_blank" rel="noopener">' + (p.img ? '<div class="ci"><img src="' + p.img + '" alt="" loading="lazy"></div><div class="cb">' + body + "</div>" : body) + "</a>";
    }).join("");
    $("#timeline").innerHTML = path.map(function (p, i) {
      return '<li class="tl rv' + (p.now ? " now" : "") + '" style="--i:' + i + '"><span class="w">' + esc(p.w[lang]) + '</span><div><b>' + esc(p.t[lang]) + '</b><span class="o">' + esc(p.o[lang]) + '</span><span class="d">' + esc(p.d[lang]) + "</span></div></li>";
    }).join("");
    observe();
  }

  /* ---------- reveal + counters ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target; t.classList.add("in"); io.unobserve(t);
    });
  }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
  function observe() { $$(".rv:not(.in),.vis:not(.in)").forEach(function (el) { if (reduced) el.classList.add("in"); else io.observe(el); }); }
  function count(el) {
    var to = parseFloat(el.dataset.count), pre = el.dataset.pre || "", suf = el.dataset.suf || "", dec = (el.dataset.count.split(".")[1] || "").length, t0 = performance.now();
    if (reduced) { el.textContent = pre + to + suf; return; }
    (function f(t) { var k = Math.min(1, (t - t0) / 1800), v = to * (1 - Math.pow(1 - k, 4)); el.textContent = pre + v.toFixed(dec) + suf; if (k < 1) requestAnimationFrame(f); })(t0);
  }
  revealed.then(function () { setTimeout(function () { $$("[data-count]").forEach(count); }, 700); });

  /* ---------- nav ---------- */
  var nav = $("#nav");
  function onScroll() { nav.classList.toggle("solid", scrollY > 40); }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- hero showcase: depth parallax ---------- */
  var hero = $(".hero"), scs = $$(".showcase .sc");
  if (!reduced && matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      scs.forEach(function (s) { var d = +s.dataset.d || 16; s.style.transform = "translate3d(" + (-x * d).toFixed(1) + "px," + (-y * d).toFixed(1) + "px,0) rotateY(" + (x * 4).toFixed(2) + "deg) rotateX(" + (-y * 4).toFixed(2) + "deg)"; });
    });
    hero.addEventListener("pointerleave", function () { scs.forEach(function (s) { s.style.transform = ""; }); });
  }

  /* ---------- selected work: sticky panel follows the visual in view ---------- */
  var pjs = $$(".pj"), dots = $$(".pager i"), visEls = $$(".visuals .vis"), mobile = matchMedia("(max-width: 900px)");
  function setActive(k) { pjs.forEach(function (p, i) { p.classList.toggle("on", i === k); }); dots.forEach(function (d, i) { d.classList.toggle("on", i === k); }); var v = visEls[k]; if (v) { v.classList.remove("scan"); void v.offsetWidth; v.classList.add("scan"); } }
  var io3 = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) setActive(+e.target.dataset.k); });
  }, { rootMargin: "-45% 0px -45% 0px" });
  visEls.forEach(function (v) { io3.observe(v); });
  var io4 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && mobile.matches) { e.target.classList.add("scan"); io4.unobserve(e.target); } }); }, { threshold: 0.5 }); visEls.forEach(function (v) { io4.observe(v); });
  function placeVisuals() {
    visEls.forEach(function (v, i) {
      if (mobile.matches) { if (v.parentNode !== pjs[i]) pjs[i].insertBefore(v, pjs[i].firstChild); }
      else if (v.parentNode !== $(".visuals")) $(".visuals").appendChild(v);
    });
  }
  placeVisuals(); mobile.addEventListener ? mobile.addEventListener("change", placeVisuals) : mobile.addListener(placeVisuals);

  /* ---------- live confidences ---------- */
  var ems = $$(".cctv .bx em");
  setInterval(function () { ems.forEach(function (e, i) { e.setAttribute("data-c", (0.9 + Math.random() * 0.06 - i * 0.03).toFixed(2)); }); }, 700);

  /* ---------- pearl dust: the Arabic name, and the contact field ---------- */
  var COLS = ["#b8605f", "#b8605f", "#c97f78", "#97393f", "#eab8b2", "#fff8f5"];
  var COARSE = matchMedia("(pointer: coarse)").matches;
  var LOW = COARSE || innerWidth < 760;
  var DPR = devicePixelRatio || 1;
  var dpr = LOW ? 1 : Math.min(2, DPR);
  var SHARP = Math.min(2, DPR); /* small canvases on phones render at retina sharpness */
  /* random subsample: a strided pick of a grid makes moire stripes */
  function cap(a, n) { if (a.length <= n) return a; a = a.slice(); for (var i = 0; i < n; i++) { var j = i + ((Math.random() * (a.length - i)) | 0), t = a[i]; a[i] = a[j]; a[j] = t; } return a.slice(0, n); }
  function byColor(a) { return a.sort(function (p, q) { return p.c < q.c ? -1 : p.c > q.c ? 1 : 0; }); }
  function Field(canvas, host, opts) {
    this.c = canvas; this.x = canvas.getContext("2d"); this.host = host; this.o = opts || {}; this.parts = []; this.m = { x: -1e4, y: -1e4 }; this.vis = true;
    this.d = this.o.d || dpr; this.pad = this.o.pad || 0; this.mt = 0; this.touch = false; this.kick = false; this.lt = 0;
    var self = this;
    function at(e) { var r = host.getBoundingClientRect(); self.m.x = e.clientX - r.left + self.pad; self.m.y = e.clientY - r.top + self.pad; self.mt = performance.now(); self.touch = e.pointerType !== "mouse"; }
    host.addEventListener("pointermove", at, { passive: true });
    host.addEventListener("pointerdown", function (e) { at(e); if (self.touch) self.kick = true; }, { passive: true });
    host.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") self.m.x = self.m.y = -1e4; });
    new IntersectionObserver(function (es) { self.vis = es[0].isIntersecting; }).observe(host);
  }
  Field.prototype.size = function () { var r = this.host.getBoundingClientRect(); if (!this.o.shared) { this.c.width = Math.round((r.width + this.pad * 2) * this.d); this.c.height = Math.round((r.height + this.pad * 2) * this.d); } return r; };
  Field.prototype.fromText = function (el) {
    var d0 = this.d, hr = this.size(); el.classList.remove("dusted");
    var range = document.createRange(), tn = [].filter.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); })[0]; if (!tn) return; range.selectNodeContents(tn);
    var tr = range.getBoundingClientRect(), cs = getComputedStyle(el); if (!tr.width) return;
    var tp = tr.height * 0.4, w = Math.ceil((tr.width + 20) * d0), h = Math.ceil((tr.height + tp * 2) * d0);
    var o = document.createElement("canvas"); o.width = w; o.height = h; var x = o.getContext("2d", { willReadFrequently: true });
    x.font = cs.fontStyle + " " + cs.fontWeight + " " + parseFloat(cs.fontSize) * d0 + "px " + cs.fontFamily; x.textBaseline = "middle"; x.fillStyle = "#000";
    var txt = tn.textContent.trim(), ar = /[؀-ۿ]/.test(txt);
    if (ar) { x.direction = "rtl"; x.textAlign = "right"; x.fillText(txt, w - 10 * d0, h / 2); } else { x.direction = "ltr"; x.textAlign = "left"; x.fillText(txt, 0, h / 2); }
    var dd = x.getImageData(0, 0, w, h).data, st = Math.max(2, Math.round((LOW ? 1.6 : 2.3) * d0)), pts = [];
    /* jittered (stippled) sampling: one random point per cell, so the name reads as ink, not a dot grid */
    for (var yy = 0; yy < h; yy += st) for (var xx = 0; xx < w; xx += st) {
      var sx = LOW ? Math.min(w - 1, xx + ((Math.random() * st * 0.7) | 0)) : xx, sy = LOW ? Math.min(h - 1, yy + ((Math.random() * st * 0.7) | 0)) : yy;
      if (dd[(sy * w + sx) * 4 + 3] > 140) pts.push([sx, sy]);
    }
    if (LOW) pts = cap(pts, 1100);
    var ox = (tr.left - hr.left + this.pad) * d0, oy = (tr.top - tp - hr.top + this.pad) * d0, old = this.parts, CW = this.c.width, CH = this.c.height;
    this.parts = pts.map(function (q, i) {
      var p0 = old[i], tx = ox + q[0], ty = oy + q[1];
      /* phones: grains rise a little into place instead of flying in from everywhere */
      var sx0 = p0 ? p0.x : LOW ? tx + (Math.random() - 0.5) * 10 * d0 : Math.random() * CW, sy0 = p0 ? p0.y : LOW ? ty + (8 + Math.random() * 18) * d0 : Math.random() * CH;
      return { tx: tx, ty: ty, x: sx0, y: sy0, vx: 0, vy: 0, c: COLS[(Math.random() * COLS.length) | 0], r: (LOW ? Math.random() * 0.35 + 0.65 : Math.random() * 0.6 + 1.2) * d0 };
    });
    byColor(this.parts); this.still = false;
    el.classList.add("dusted");
  };
  Field.prototype.drift = function (n) {
    var r = this.size(), c = this.c, d0 = this.d;
    this.parts = []; for (var i = 0; i < n; i++) { var x = Math.random() * c.width, y = Math.random() * c.height; this.parts.push({ tx: x, ty: y, x: x, y: y, vx: 0, vy: 0, ph: Math.random() * 6.28, c: i % 5 ? "rgba(234,184,178,.55)" : "rgba(255,248,245,.8)", r: (Math.random() * 1.4 + 0.6) * d0 }); }
    byColor(this.parts); this.still = false;
    this.o.drift = true;
  };
  Field.prototype.step = function (t) {
    /* time-based: same feel at 120, 60 or a throttled 30 fps (iOS Low Power Mode) */
    var dt = this.lt ? Math.min(2.5, Math.max(0.5, (t - this.lt) / 16.67)) : 1; this.lt = t;
    if (!this.vis) return;
    var d0 = this.d, x = this.x, c = this.c, mx = this.m.x * d0, my = this.m.y * d0, R = (this.touch ? 70 : 90) * d0, P = this.parts;
    /* a finger is not a hovering mouse: its push fades out by itself instead of staying where the touch ended */
    var now = performance.now(), force = 6;
    if (this.touch) { var age = now - this.mt; force = age > 450 ? 0 : 5 * (1 - age / 450); }
    var kick = this.kick; this.kick = false;
    /* a settled field (the name, once formed) is not redrawn until a touch or the mouse wakes it */
    if (this.still && !this.o.shared && !kick && !(force > 0 && this.m.x > -1e3) && !this.morph && !this.o.drift) return;
    var damp = Math.pow(0.8, dt), kk = 0.06 * dt;
    if (!this.o.shared) x.clearRect(0, 0, c.width, c.height);
    var cur = null, moving = false;
    var mt = this.morph ? (now - morphStart) / MORPH_MS : 0;
    /* the eye blinks: lids close to a line and open again, now and then twice */
    var blink = 0;
    if (this.morph && eyeC && WORDS[morphK].k === "eye" && mt > 1.15) { var bt = (now - morphStart - MORPH_MS * 1.15) % 2600, one = function (a) { return a > 0 && a < 380 ? Math.sin(Math.PI * a / 380) : 0; }; blink = Math.max(one(bt - 500), one(bt - 2050)); }
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (this.morph && p.nx != null) { var u = Math.min(1, Math.max(0, (mt - p.dl) / (1 - 0.5))); var e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; var bow = Math.sin(Math.PI * e) * (LOW ? 10 : 18) * d0; p.tx = p.fx + (p.nx - p.fx) * e; p.ty = p.fy + (p.ny - p.fy) * e - bow; if (blink && p.bl) { p.ty = eyeC.y + (p.ty - eyeC.y) * (1 - 0.94 * blink); p.y += (p.ty - p.y) * 0.6; } }
      if (this.o.drift) { p.tx += Math.sin(t / 3000 + p.ph) * 0.15 * d0 * dt; p.ty -= 0.12 * d0 * dt; if (p.ty < -5) { p.ty = c.height + 5; p.y = p.ty; } }
      if (force > 0) {
        var dx = p.x - mx, dy = p.y - my, dd = dx * dx + dy * dy;
        if (dd < R * R) { var dist = Math.sqrt(dd) + 1, f = (1 - dist / R) * force * dt + (kick ? (1 - dist / R) * 9 * d0 : 0); p.vx += dx / dist * f; p.vy += dy / dist * f; }
      }
      p.vx += (p.tx - p.x) * kk; p.vy += (p.ty - p.y) * kk; p.vx *= damp; p.vy *= damp; p.x += p.vx * dt; p.y += p.vy * dt;
      var ex = p.tx - p.x, ey = p.ty - p.y; if (ex * ex + ey * ey > 0.04 || p.vx * p.vx + p.vy * p.vy > 0.0004) moving = true;
      if (p.c !== cur) { if (cur !== null) x.fill(); cur = p.c; x.fillStyle = cur; x.beginPath(); }
      if (LOW) x.rect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); else { x.moveTo(p.x + p.r, p.y); x.arc(p.x, p.y, p.r, 0, 6.283); }
    }
    if (cur !== null) x.fill();
    this.still = !moving;
    if (this.pulse) this.pulse(x, t);
  };

  /* ---------- hero morph: particles cycle through words ---------- */
  /* AI shapes drawn in particles: network -> vision -> RAG -> attention */
  var WORDS = [
    { k: "net", cap: { en: "Neural network", ar: "شبكة عصبية" } },
    { k: "ml", cap: { en: "Machine learning", ar: "تعلّم الآلة" } },
    { k: "data", cap: { en: "Data analysis", ar: "تحليل البيانات" } },
    { k: "eye", cap: { en: "Computer vision", ar: "رؤية حاسوبية" } },
    { k: "rag", cap: { en: "Retrieval (RAG)", ar: "الاسترجاع (RAG)" } },
    { k: "att", cap: { en: "Language models", ar: "النماذج اللغوية" } }
  ];
  var morphSets = [], morphK = 0, morphTimer = null, netEdges = [], pulses = [];
  /* phones: draw each scene at the spacing that fits the particle budget, so the whole drawing stays intact instead of losing random pieces */
  function shapeFit(kind, W, H, d0) {
    var st = Math.max(2.6, 3.1 * d0), P = shapePoints(kind, W, H, st), k = 0;
    while (LOW && P.length > 900 && k++ < 5) { st *= Math.sqrt(P.length / 900) * 1.03; P = shapePoints(kind, W, H, st); }
    if (!LOW) return P;
    P = P.map(function (q) { return [q[0] + (Math.random() - 0.5) * st * 0.3, q[1] + (Math.random() - 0.5) * st * 0.3]; });
    return cap(P, 900);
  }
  function shapePoints(kind, W, H, st) {
    var P = [], cx = W / 2, cy = H * 0.47, s = Math.min(W, H * 1.15) * 0.36;
    function disc(x, y, r) {
      /* phones: a sunflower spiral, so small dots stay round instead of turning into little squares */
      if (LOW) { var n = Math.max(5, Math.round(Math.PI * r * r / (st * st * 0.75))); for (var i = 0; i < n; i++) { var rr = r * Math.sqrt((i + 0.5) / n), a = i * 2.39996; P.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } return; }
      for (var yy = -r; yy <= r; yy += st) for (var xx = -r; xx <= r; xx += st) if (xx * xx + yy * yy <= r * r) P.push([x + xx, y + yy]);
    }
    function ring(x, y, r, th) { var n = Math.ceil(2 * Math.PI * r / st); for (var t = 0; t < th; t += st * 0.8) for (var i = 0; i < n; i++) { var a = i / n * 6.283; P.push([x + Math.cos(a) * (r + t), y + Math.sin(a) * (r + t)]); } }
    function line(x1, y1, x2, y2, gap) { var d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.floor(d / (gap || st))); for (var i = 0; i <= n; i++) P.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]); }
    function rect(x, y, w, h, th) { for (var t = 0; t < th; t += st * 0.8) { line(x + t, y + t, x + w - t, y + t); line(x + w - t, y + t, x + w - t, y + h - t); line(x + w - t, y + h - t, x + t, y + h - t); line(x + t, y + h - t, x + t, y + t); } }
    function box(x, y, w, h) { for (var yy = 0; yy < h; yy += st) for (var xx = 0; xx < w; xx += st) P.push([x + xx, y + yy]); }
    if (kind === "net") {
      /* phones: a smaller network so every connection reads as a line, not as loose dots */
      var L = LOW ? [3, 4, 4, 2] : [4, 6, 6, 3], xs = [-1.25, -0.42, 0.42, 1.25], nodes = [], eg = LOW ? 1.5 : 3.4;
      L.forEach(function (n, li) { var col = []; for (var i = 0; i < n; i++) { var y = cy + (i - (n - 1) / 2) * s * (LOW ? 0.5 : 0.36); col.push([cx + xs[li] * s, y]); } nodes.push(col); });
      netEdges = [];
      for (var li = 0; li < 3; li++) nodes[li].forEach(function (a) { nodes[li + 1].forEach(function (b) { line(a[0], a[1], b[0], b[1], st * eg); netEdges.push([a, b]); }); });
      nodes.forEach(function (col) { col.forEach(function (q) { disc(q[0], q[1], s * (LOW ? 0.09 : 0.075)); }); });
    } else if (kind === "ml") {
      /* two classes and the boundary a model learns between them */
      var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
      for (var i = 0; i < 26; i++) { var a1 = rnd() * 6.283, r1 = Math.sqrt(rnd()) * s * 0.55; disc(cx - s * 0.75 + Math.cos(a1) * r1 * 0.8, cy - s * 0.25 + Math.sin(a1) * r1 * 0.8, s * 0.045); }
      for (var j = 0; j < 26; j++) { var a2 = rnd() * 6.283, r2 = Math.sqrt(rnd()) * s * 0.55, X2 = cx + s * 0.82 + Math.cos(a2) * r2 * 0.8, Y2 = cy + s * 0.3 + Math.sin(a2) * r2 * 0.8, q2 = s * 0.05; line(X2 - q2, Y2 - q2, X2 + q2, Y2 + q2); line(X2 - q2, Y2 + q2, X2 + q2, Y2 - q2); }
      for (var t = 0; t <= 1; t += st / (s * 3.2)) { var X = cx - s * 0.45 + t * s * 1.0 + Math.sin(t * 3.14) * s * 0.15, Y = cy - s * 1.05 + t * s * 2.1; for (var k = 0; k < 3; k++) P.push([X + k * st * 0.8, Y]); }
    } else if (kind === "data") {
      /* axes, bars and a trend line */
      var ox = cx - s * 1.3, oy = cy + s * 0.8, aw = s * 2.6, ah = s * 1.6;
      for (var k = 0; k < 3; k++) { line(ox, oy + k * st * 0.8, ox + aw, oy + k * st * 0.8); line(ox - k * st * 0.8, oy, ox - k * st * 0.8, oy - ah); }
      var hs = [0.35, 0.55, 0.42, 0.7, 0.62, 0.88], bw = aw / hs.length * 0.55, pts = [];
      hs.forEach(function (h, i) { var bx = ox + aw / hs.length * (i + 0.22); box(bx, oy - ah * h * 0.85, bw, ah * h * 0.85 - st); pts.push([bx + bw / 2, oy - ah * h * 0.85 - s * 0.16]); });
      for (var i = 0; i < pts.length - 1; i++) { for (var k = 0; k < 2; k++) line(pts[i][0], pts[i][1] + k * st * 0.8, pts[i + 1][0], pts[i + 1][1] + k * st * 0.8); }
      pts.forEach(function (q) { disc(q[0], q[1], s * 0.05); });
    } else if (kind === "eye") {
      var ew = s * 1.25, eh = s * 0.62;
      for (var t = 0; t <= 1.0001; t += st / (ew * 2.2)) { var x = cx - ew + 2 * ew * t, yo = Math.sin(Math.PI * t) * eh; for (var k = 0; k < 3; k++) { P.push([x, cy - yo + k * st * 0.8]); P.push([x, cy + yo - k * st * 0.8]); } }
      ring(cx, cy, s * 0.36, st * 3); disc(cx, cy, s * 0.16);
      var bx = s * 1.5, by = s * 0.95, c = s * 0.32;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var X = cx + q[0] * bx, Y = cy + q[1] * by; for (var k = 0; k < 3; k++) { line(X, Y + q[1] * -k * st * .8, X - q[0] * c, Y + q[1] * -k * st * .8); line(X + q[0] * -k * st * .8, Y, X + q[0] * -k * st * .8, Y - q[1] * c); } });
    } else if (kind === "rag") {
      var dx = cx - s * 1.45, dw = s * 0.75, dh = s * 1.0, dy = cy - dh / 2;
      rect(dx, dy, dw, dh, st * 2.4);
      for (var i = 0; i < 5; i++) line(dx + dw * 0.15, dy + dh * (0.2 + i * 0.15), dx + dw * (i % 2 ? 0.7 : 0.85), dy + dh * (0.2 + i * 0.15));
      line(dx + dw + s * 0.12, cy, cx - s * 0.42, cy, st * 1.4);
      for (var r = 0; r < 3; r++) for (var c2 = 0; c2 < 3; c2++) box(cx - s * 0.33 + c2 * s * 0.24, cy - s * 0.33 + r * s * 0.24, s * 0.16, s * 0.16);
      line(cx + s * 0.45, cy, cx + s * 0.72, cy, st * 1.4);
      var bw = s * 0.78, bh = s * 0.6, bxx = cx + s * 0.78, byy = cy - bh / 2;
      rect(bxx, byy, bw, bh, st * 2.4); line(bxx + bw * 0.2, byy + bh, bxx + bw * 0.08, byy + bh + s * 0.2); line(bxx + bw * 0.08, byy + bh + s * 0.2, bxx + bw * 0.38, byy + bh);
      [0.3, 0.5, 0.7].forEach(function (f) { disc(bxx + bw * f, byy + bh / 2, s * 0.05); });
    } else {
      /* language: one sentence of word-shaped pills, attention arcs above, a reply line below */
      var ws = [0.32, 0.46, 0.26, 0.54, 0.38], gapW = s * 0.09, hgt = s * 0.2, tot = 0;
      ws.forEach(function (w) { tot += w * s; }); tot += gapW * (ws.length - 1);
      var x = cx - tot / 2, ybase = cy + s * 0.12, centers = [];
      ws.forEach(function (w) { var ww = w * s; box(x, ybase - hgt / 2, ww, hgt); centers.push(x + ww / 2); x += ww + gapW; });
      [[1, 3], [0, 1], [3, 4], [1, 4], [2, 3]].forEach(function (e, i) {
        var a = centers[e[0]], b = centers[e[1]], top = ybase - hgt / 2 - st * 2, rise = s * (0.28 + Math.abs(e[1] - e[0]) * 0.13);
        var n = Math.ceil(Math.abs(b - a) * 1.6 / (st * 1.3));
        for (var k = 0; k <= n; k++) { var t = k / n; P.push([a + (b - a) * t, top - Math.sin(Math.PI * t) * rise]); }
      });
      var rw = tot * 0.62, ry = ybase + hgt + s * 0.3;
      for (var k = 0; k < 3; k++) line(cx - tot / 2, ry + k * st * 0.9, cx - tot / 2 + rw, ry + k * st * 0.9);
      box(cx - tot / 2 + rw + s * 0.06, ry - st, st * 2.2, st * 4);
    }
    return P;
  }
  var morphOX = 0, morphOY = 0, eyeC = null;
  function buildMorph() {
    if (!heroField) return;
    var d0 = heroField.d, hr = heroField.size(), mb = $("#morph").getBoundingClientRect();
    var W = mb.width * d0, H = (mb.height - 56) * d0; morphOX = (mb.left - hr.left + heroField.pad) * d0; morphOY = (mb.top - hr.top + heroField.pad) * d0;
    morphSets = WORDS.map(function (it) { return shapeFit(it.k, W, H, d0).map(function (q) { return [q[0] + morphOX, q[1] + morphOY]; }); });
    netEdges = netEdges.map(function (e) { return [[e[0][0] + morphOX, e[0][1] + morphOY], [e[1][0] + morphOX, e[1][1] + morphOY]]; });
    eyeC = { x: morphOX + W / 2, y: morphOY + H * 0.47, s: Math.min(W, H * 1.15) * 0.36 };
    var n = Math.max.apply(null, morphSets.map(function (a) { return a.length; })), c = heroField.c, old = heroField.parts;
    var cx0 = morphOX + W / 2, cy0 = morphOY + H * 0.47;
    heroField.parts = [];
    for (var i = 0; i < n; i++) {
      var p0 = old[i], a = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * 26 * d0;
      /* phones: first load blooms out of the ring's centre instead of starting scattered over the screen */
      var sx = p0 ? p0.x : LOW ? cx0 + Math.cos(a) * rr : Math.random() * c.width, sy = p0 ? p0.y : LOW ? cy0 + Math.sin(a) * rr : Math.random() * c.height;
      heroField.parts.push({ tx: sx, ty: sy, x: sx, y: sy, vx: 0, vy: 0, c: COLS[(Math.random() * COLS.length) | 0], r: (LOW ? Math.random() * 0.45 + 0.8 : Math.random() * 0.6 + 1.1) * d0 });
    }
    byColor(heroField.parts);
    heroField.pulse = drawPulses;
    morphTo(morphK);
  }
  function drawPulses(x, t) {
    if (morphK !== 0 || !netEdges.length) return;
    if (pulses.length < 14 && Math.random() < 0.25) { var e = netEdges[(Math.random() * netEdges.length) | 0]; pulses.push({ e: e, t: 0, v: 0.012 + Math.random() * 0.012 }); }
    pulses = pulses.filter(function (p) {
      p.t += p.v; if (p.t > 1) return false;
      var X = p.e[0][0] + (p.e[1][0] - p.e[0][0]) * p.t, Y = p.e[0][1] + (p.e[1][1] - p.e[0][1]) * p.t;
      x.fillStyle = "rgba(151,57,63,.25)"; x.beginPath(); x.arc(X, Y, 7 * heroField.d, 0, 6.283); x.fill();
      x.fillStyle = "#97393f"; x.beginPath(); x.arc(X, Y, 3 * heroField.d, 0, 6.283); x.fill();
      return true;
    });
  }
  var morphStart = 0, MORPH_MS = 2200;
  function morphTo(k) {
    morphK = k % WORDS.length; var set = morphSets[morphK]; if (!set || !set.length) return; pulses = [];
    var W = heroField.c.width || 1;
    heroField.parts.forEach(function (p, i) {
      var q = set[i % set.length], extra = i >= set.length;
      p.fx = p.nx != null ? p.nx : p.x; p.fy = p.ny != null ? p.ny : p.y;
      p.nx = q[0] + (extra ? (Math.random() - 0.5) * 2 * heroField.d : 0); p.ny = q[1] + (extra ? (Math.random() - 0.5) * 2 * heroField.d : 0);
      p.dl = (p.fx / W) * 0.35 + Math.random() * 0.15;
      p.bl = 0; if (WORDS[morphK].k === "eye" && eyeC) { var ex = Math.abs(q[0] - eyeC.x), ey = Math.abs(q[1] - eyeC.y); if (ex < eyeC.s * 1.3 && ey < eyeC.s * 0.72) p.bl = 1; }
    });
    morphStart = performance.now(); heroField.morph = true;
    var cap = $("#mcap"); cap.style.opacity = 0;
    setTimeout(function () { cap.textContent = WORDS[morphK].cap[lang]; cap.style.opacity = 1; }, 700);
  }
  function startMorph() { clearInterval(morphTimer); morphTimer = setInterval(function () { morphTo(morphK + 1); }, 5200); }

  /* ---------- tools ticker ---------- */
  var T1 = ["Python", "PyTorch", "TensorFlow", "Keras", "scikit-learn", "XGBoost", "OpenCV", "YOLOv8", "EfficientNet", "ByteTrack"];
  var T2 = ["LangChain", "OpenAI API", "GPT-4o", "Pinecone", "FAISS", "RAG", "FastAPI", "Docker", "Streamlit", "Gradio", "MLflow", "SQL", "Pandas", "NumPy", "Plotly", "Git"];
  function fillTicker(el, list, label) {
    var one = '<span class="tk k">' + label + "</span>" + list.map(function (t) { return '<span class="tk"><i></i>' + t + "</span>"; }).join("");
    el.innerHTML = one + one; el.setAttribute("aria-hidden", "true");
  }
  function tickers() { fillTicker($("#tk1"), T1, lang === "ar" ? "النماذج والرؤية" : "models & vision"); fillTicker($("#tk2"), T2, lang === "ar" ? "النماذج اللغوية والإطلاق" : "LLMs & shipping"); }
  tickers();

  var heroField = null, contactField = null, nameField = null;
  function ownCanvas(parent, pad) { var cv = document.createElement("canvas"); cv.className = "pdust"; cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "left:" + -pad + "px;top:" + -pad + "px;width:calc(100% + " + pad * 2 + "px);height:calc(100% + " + pad * 2 + "px)"; parent.insertBefore(cv, parent.firstChild); return cv; }
  if (!reduced) {
    if (LOW) {
      /* phones: the morph and the name each get a small canvas at retina sharpness, the big hero canvas is not drawn */
      $("#dust").style.display = "none";
      heroField = new Field(ownCanvas($("#morph"), 0), $("#morph"), { d: SHARP });
      nameField = new Field(ownCanvas($(".ar-name"), 22), $(".ar-name"), { d: SHARP, pad: 22 });
    } else {
      heroField = new Field($("#dust"), hero);
      nameField = new Field($("#dust"), hero, { shared: true });
    }
    contactField = new Field($("#dust2"), $("#contact"));
    Promise.all([document.fonts ? document.fonts.ready : Promise.resolve(), revealed]).then(function () {
      setTimeout(function () { buildMorph(); startMorph(); nameField.fromText($(".ar-name")); contactField.drift(LOW ? 50 : 160); requestAnimationFrame(function loop(t) { heroField.step(t); nameField.step(t); contactField.step(t); requestAnimationFrame(loop); }); }, 250);
    });
    /* iOS fires resize when the address bar shows or hides while scrolling: only a width change rebuilds */
    var rt, lastW = innerWidth; addEventListener("resize", function () { if (LOW && innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(function () { buildMorph(); startMorph(); nameField.fromText($(".ar-name")); contactField.drift(LOW ? 50 : 160); }, 200); });
  }

  /* ---------- cursor ---------- */
  var cur = $(".cur");
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !reduced) {
    var cx = 0, cy = 0, tx = 0, ty = 0;
    addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; cur.classList.toggle("big", !!e.target.closest("a,button")); });
    (function mv() { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; cur.style.transform = "translate(" + cx + "px," + cy + "px)"; requestAnimationFrame(mv); })();
  }


  /* ---------- v5: typer, word reveal, sweep, progress ---------- */
  var PH = {
    en: ["building RAG pipelines over Saudi law", "training YOLOv8 detectors", "shipping Arabic-first AI apps", "evaluating models honestly: F1, recall, CV"],
    ar: ["أبني أنظمة RAG على الأنظمة السعودية", "أدرّب نماذج كشف YOLOv8", "أطلق تطبيقات ذكاء اصطناعي بالعربية أولًا", "أقيّم النماذج بأمانة: F1 والاستدعاء"]
  };
  var typerEl = $("#typer"), tpI = 0, tpN = 0, tpDel = false;
  function typeTick() {
    var list = PH[lang], word = list[tpI % list.length];
    if (reduced) { typerEl.textContent = word; return; }
    tpN += tpDel ? -1 : 1; typerEl.textContent = word.slice(0, tpN);
    var wait = tpDel ? 22 : 48;
    if (!tpDel && tpN >= word.length) { tpDel = true; wait = 1800; }
    else if (tpDel && tpN <= 0) { tpDel = false; tpI++; wait = 350; }
    setTimeout(typeTick, wait);
  }
  revealed.then(function () { setTimeout(typeTick, 1100); });

  function splitWords(el) {
    if (el.dataset.split === lang) return;
    var n = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            var o = document.createElement("span"); o.className = "wd"; var i = document.createElement("span"); i.style.setProperty("--w", n++); i.textContent = t; o.appendChild(i); frag.appendChild(o);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && !c.classList.contains("wd")) walk(c);
      });
    })(el);
    el.dataset.split = lang;
  }
  function splitAll() { if (!reduced) $$(".big,.huge").forEach(function (h) { delete h.dataset.split; splitWords(h); }); }
  splitAll();

  var sprog = $("#sprog");
  addEventListener("scroll", function () { var h = document.documentElement.scrollHeight - innerHeight; sprog.style.width = (scrollY / h * 100).toFixed(2) + "%"; }, { passive: true });


  /* ---------- section navigator ---------- */
  var SN = { en: ["About", "Expertise", "Work", "Experience", "Contact"], ar: ["عني", "خبراتي", "أعمالي", "المسيرة", "تواصل"] };
  var snLinks = $$(".secnav a"), snSecs = $$("[data-sec]"), snActive = 0;
  function snUpdate() {
    var mid = innerHeight * 0.45, idx = 0, frac = 0;
    snSecs.forEach(function (sec, i) { var r = sec.getBoundingClientRect(); if (r.top <= mid) { idx = i; frac = Math.min(1, Math.max(0, (mid - r.top) / r.height)); } });
    if (idx !== snActive || !$("#snLabel").dataset.set) {
      snActive = idx; $("#snLabel").dataset.set = 1;
      $("#snLabel").innerHTML = "<b>0" + (idx + 1) + "</b>" + SN[lang][idx];
    }
    snLinks.forEach(function (a, i) { a.classList.toggle("on", i === idx); a.classList.toggle("done", i < idx); a.setAttribute("aria-current", i === idx ? "true" : "false"); a.setAttribute("aria-label", SN[lang][i]); });
    var pct = Math.min(1, (idx + (idx < 4 ? frac : 0)) / 4);
    $("#snFill").style.width = (pct * 100).toFixed(1) + "%";
  }
  addEventListener("scroll", snUpdate, { passive: true }); addEventListener("resize", snUpdate); snUpdate();

  /* ---------- English / Arabic ---------- */
  var AR = {
    skip: "تخطَّ إلى المحتوى", logo: "شادن عبدالله", nav_bring: "خبراتي", nav_work: "أعمالي", nav_path: "المسيرة", nav_contact: "لنتحدّث",
    avail: "متاحة لوظائف الذكاء الاصطناعي · الرياض · عسير", name: "شادن",
    role: "مطوّرة ذكاء اصطناعي · <em>نماذج اللغة وRAG والرؤية الحاسوبية</em>",
    summary: "أبني منتجات الذكاء الاصطناعي من أولها لآخرها: من البيانات الخام والنماذج إلى واجهة البرمجة والواجهة التي يستخدمها الناس فعلًا. ثلاثة منها منشورة اليوم على الإنترنت، ومصمّمة لمستخدمين يتحدثون العربية.",
    cta_work: "استكشف أعمالي", cta_cv: "حمّل السيرة الذاتية",
    p1: "مشاريع منفّذة", p2: "مشاريع متاحة على الإنترنت", p3: "شهادات ودورات", sc_tag: "ذكاء اصطناعي بالعربية أولًا",
    e_bring: "ما أقدّمه", bring_h: "أربعة أشياء أتقنها، <em>ولكل منها دليل.</em>",
    c1: "تطبيقات نماذج اللغة وRAG", c1d: "أنظمة استرجاع تبني الإجابة على مستندات حقيقية: تضمينات، بحث متجهي، إعادة ترتيب، ومحادثة فوقها.",
    c2: "الرؤية الحاسوبية", c2d: "كشف وتتبع وتصنيف باستخدام YOLOv8 وOpenCV والتعلّم بالنقل، من توسيم البيانات حتى التنبيهات.",
    c3: "البيانات وتعلّم الآلة", c3d: "تنظيف وتحليل استكشافي وهندسة خصائص وتقييم أمين: تحقق متقاطع وF1 ومصفوفات الالتباس وعدم توازن الفئات.",
    c4: "منتجات بالعربية أولًا", c4d: "واجهات ونماذج تعمل بالعربية من اليوم الأول: عقود سعودية، كتب مدرسية، ومحادثة ثنائية اللغة.",
    seen: "تجدينه في", grad: "مشروع التخرج",
    e_work: "أعمال مختارة", work_h: "ثلاثة منتجات، <em>لثلاث مشكلات حقيقية.</em>",
    b_k: "تقنية قانونية · مشروع ختامي · فريق من 4",
    b_l: "أغلب الناس يوقّعون عقودًا لا يفهمونها تمامًا. تقرأ بصيرة العقد السعودي، كملف PDF أو صورة من الجوال، وتشرح كل بند وفق الأنظمة السعودية.",
    b_b1: "تصنّف نوع العقد، ثم تقيّم كل بند: سليم أو غامض أو خطر، مع المرجع النظامي", b_b2: "RAG متقدم: توسيع HyDE، بحث Pinecone، إعادة ترتيب، ثم GPT-4o", b_b3: "حذف البيانات الشخصية قبل أي استدعاء للنموذج، تخزين مشفّر، ونشر عبر Docker",
    live: "افتح العرض المباشر ↗", code: "اقرأ الكود",
    o_k: "تعليم · مشروع فردي · مستخدم فعليًا",
    o_l: "تحضير الدرس يأخذ من المعلّم ساعات. تحوّل أُفُق صفحات الكتاب المدرسي إلى درس كامل بتعليق صوتي يُعرض في الفصل، حتى دون إنترنت.",
    o_b1: "أداة تأليف: يختار المعلّم المادة والوحدة والصفحات، فيكتب النموذج الأهداف والمصطلحات والأسئلة والملخص", o_b2: "كل حصة تُشرح بمشاهد ثلاثية الأبعاد وتعليق صوتي جملةً جملة", o_b3: "صمّمتها وبنيتها وحدي، ويستخدمها معلّم في مدرسة ابتدائية",
    visit: "زر أُفُق ↗", o_priv: "مشروع خاص لفصل واحد · العرض المباشر عند الطلب",
    c_k: "سلامة · فريق من 3 · دوري: مهندسة تعلّم آلة",
    c_l: "في الأماكن المزدحمة قد يبتعد الطفل عن أهله في ثوانٍ. يراقب ChildTrack بث الكاميرا وينبّه عندما يبقى الطفل وحده.",
    c_b1: "درّبتُ نموذج YOLOv8 لكشف الطفل والبالغ على أكثر من 2,000 إطار بدقة تقارب 93٪", c_b2: "ByteTrack يحافظ على هوية كل شخص، ومنطق التجميع يربط الطفل بالبالغ", c_b3: "تنبيه عندما يبقى الطفل وحده أو يغادر مجموعته",
    repo: "عرض المشروع ↗", alert: "⚠ طفل وحده · أُرسل تنبيه", more_h: "مشاريع أخرى",
    e_path: "الخبرة والتعليم", path_h: "المسيرة <em>حتى الآن.</em>",
    ch_loc: "المدينة", ch_loc_v: "الرياض · عسير، السعودية",
    e_contact: "تواصل", contact_h: "لنبنِ شيئًا <em>ذكيًا</em> معًا.",
    contact_p: "أبحث عن وظيفة مبتدئة في الذكاء الاصطناعي أو تعلّم الآلة أو البيانات، في الرياض أو عسير. البريد أسرع طريقة للتواصل معي.",
    foot: "صُمّم وبُني في المملكة العربية السعودية"
  };
  var EN = {}, nodes = $$("[data-i18n],[data-i18n-html]");
  nodes.forEach(function (n) { var k = n.dataset.i18n || n.dataset.i18nHtml; if (!(k in EN)) EN[k] = n.dataset.i18nHtml ? n.innerHTML : n.textContent; });
  var btn = $("#lang");
  function setLang(l) {
    lang = l; var d = l === "ar" ? AR : EN;
    nodes.forEach(function (n) { var k = n.dataset.i18n || n.dataset.i18nHtml, v = d[k] != null ? d[k] : EN[k]; if (n.dataset.i18nHtml) n.innerHTML = v; else n.textContent = v; });
    document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    var an = $(".ar-name"), tn = [].filter.call(an.childNodes, function (n) { return n.nodeType === 3; })[0]; if (tn) tn.textContent = l === "ar" ? "Shaden" : "شادن"; else an.appendChild(document.createTextNode(l === "ar" ? "Shaden" : "شادن"));
    document.title = l === "ar" ? "شادن عبدالله · مطوّرة ذكاء اصطناعي" : "Shaden Abdullah · AI Developer";
    btn.classList.toggle("is-ar", l === "ar");
    btn.setAttribute("aria-label", l === "ar" ? "Switch language to English" : "Switch language to Arabic");
    render(); splitAll(); tpN = 0; tpDel = false; $("#snLabel").dataset.set = ""; snUpdate();
    tickers(); if (heroField) { var cp = $("#mcap"); cp.textContent = WORDS[morphK].cap[lang]; setTimeout(function () { buildMorph(); nameField.fromText($(".ar-name")); }, 80); }
  }
  btn.addEventListener("click", function () { setLang(lang === "ar" ? "en" : "ar"); });
  render();
})();
