(function () {
  "use strict";
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var lang = "en";

  /* ---------- data ---------- */
  var more = [
    { url: "https://github.com/byshaden/Wesad", name: { en: "Stress Detection", ar: "كشف التوتر" }, meta: { en: "team of 4 · machine learning", ar: "فريق من 4 · تعلّم آلة" },
      desc: { en: "Classifies stress from wearable signals (WESAD) and compares four tuned models in a Streamlit app.", ar: "تصنيف التوتر من إشارات الأجهزة القابلة للارتداء (WESAD) ومقارنة أربعة نماذج في تطبيق Streamlit." }, stack: "xgboost · svm · streamlit" },
    { url: "https://github.com/byshaden/RAG-System", name: { en: "RAG System", ar: "نظام RAG" }, meta: { en: "solo · LLM", ar: "فردي · نماذج لغوية" },
      desc: { en: "Answers questions grounded strictly in a PDF, with diverse retrieval and conversation memory.", ar: "يجيب على الأسئلة اعتمادًا على ملف PDF فقط، مع استرجاع متنوع وذاكرة للمحادثة." }, stack: "langchain · cohere · faiss · llama 3.3" },
    { url: "https://github.com/byshaden/Saudi-Culinary-Chatbot", name: { en: "Norah · نورة", ar: "نورة · Norah" }, meta: { en: "team of 4 · NLP", ar: "فريق من 4 · لغة" },
      desc: { en: "A bilingual chatbot that introduces Saudi cuisine through conversation and step-by-step recipes.", ar: "شات بوت ثنائي اللغة يعرّف بالمطبخ السعودي عبر المحادثة ووصفات خطوة بخطوة." }, stack: "python · nlp · streamlit" },
    { url: "https://github.com/byshaden/Transfer-learning-and-finetuning", name: { en: "Food11 Classifier", ar: "مصنّف Food11" }, meta: { en: "solo · vision", ar: "فردي · رؤية" },
      desc: { en: "EfficientNetB0 on 11 food classes, comparing feature extraction with fine-tuning.", ar: "EfficientNetB0 على 11 فئة طعام، مع مقارنة استخراج الخصائص بالضبط الدقيق." }, stack: "tensorflow · efficientnet · mlflow" },
    { url: "https://github.com/byshaden/ai-bootcamp-journey", img: "img/riyadh_chart.jpg", name: { en: "Riyadh Real Estate EDA", ar: "تحليل عقارات الرياض" }, meta: { en: "data analysis", ar: "تحليل بيانات" },
      desc: { en: "Cleaned and analyzed Riyadh property listings: premium districts show 2–3× higher median prices.", ar: "تنظيف وتحليل عروض العقارات في الرياض: الأحياء المميزة أعلى بمرتين إلى ثلاث في متوسط السعر." }, stack: "pandas · matplotlib · seaborn" },
    { url: "https://github.com/byshaden/ai-bootcamp-journey", dark: true, name: { en: "AI Bootcamp Journey", ar: "رحلة المعسكر" }, meta: { en: "+ 8 more tasks", ar: "+ 8 مهام أخرى" },
      desc: { en: "From regression to autoencoders: CNN 89.2%, LSTM 86.5%, breast-cancer classifier with 98.6% recall.", ar: "من الانحدار إلى المشفّرات التلقائية: CNN بدقة 89.2٪، LSTM بدقة 86.5٪، ومصنّف سرطان الثدي باستدعاء 98.6٪." }, stack: "classical ml · deep learning · cv · data" }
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
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function render() {
    var go = lang === "ar" ? "عرض المشروع <b>←</b>" : "View repo <b>→</b>";
    $("#grid").innerHTML = more.map(function (p, i) {
      var body = '<span class="cm">' + esc(p.meta[lang]) + "</span><h4>" + esc(p.name[lang]) + "</h4><p>" + esc(p.desc[lang]) + '</p><span class="cs" dir="ltr">' + p.stack + '</span><span class="go">' + go + "</span>";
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
  setTimeout(function () { $$("[data-count]").forEach(count); }, 900);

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
  var LOW = matchMedia("(pointer: coarse)").matches || innerWidth < 760;
  var dpr = Math.min(LOW ? 1.5 : 2, devicePixelRatio || 1);
  function byColor(a) { return a.sort(function (p, q) { return p.c < q.c ? -1 : p.c > q.c ? 1 : 0; }); }
  function Field(canvas, host, opts) {
    this.c = canvas; this.x = canvas.getContext("2d"); this.host = host; this.o = opts || {}; this.parts = []; this.m = { x: -1e4, y: -1e4 }; this.vis = true;
    var self = this;
    host.addEventListener("pointermove", function (e) { var r = host.getBoundingClientRect(); self.m.x = e.clientX - r.left; self.m.y = e.clientY - r.top; });
    host.addEventListener("pointerleave", function () { self.m.x = self.m.y = -1e4; });
    new IntersectionObserver(function (es) { self.vis = es[0].isIntersecting; }).observe(host);
  }
  Field.prototype.size = function () { var r = this.host.getBoundingClientRect(); if (!this.o.shared) { this.c.width = r.width * dpr; this.c.height = r.height * dpr; } return r; };
  Field.prototype.fromText = function (el) {
    var hr = this.size(); el.classList.remove("dusted");
    var range = document.createRange(); range.selectNodeContents(el);
    var tr = range.getBoundingClientRect(), cs = getComputedStyle(el); if (!tr.width) return;
    var pad = tr.height * 0.4, w = Math.ceil((tr.width + 20) * dpr), h = Math.ceil((tr.height + pad * 2) * dpr);
    var o = document.createElement("canvas"); o.width = w; o.height = h; var x = o.getContext("2d");
    x.font = cs.fontStyle + " " + cs.fontWeight + " " + parseFloat(cs.fontSize) * dpr + "px " + cs.fontFamily; x.textBaseline = "middle"; x.fillStyle = "#000";
    var ar = /[؀-ۿ]/.test(el.textContent);
    if (ar) { x.direction = "rtl"; x.textAlign = "right"; x.fillText(el.textContent, w - 10 * dpr, h / 2); } else { x.direction = "ltr"; x.textAlign = "left"; x.fillText(el.textContent, 0, h / 2); }
    var d = x.getImageData(0, 0, w, h).data, step = Math.max(2, Math.round((LOW ? 2.9 : 2.3) * dpr)), pts = [];
    for (var yy = 0; yy < h; yy += step) for (var xx = 0; xx < w; xx += step) if (d[(yy * w + xx) * 4 + 3] > 140) pts.push([xx, yy]);
    var ox = (tr.left - hr.left) * dpr, oy = (tr.top - pad - hr.top) * dpr, old = this.parts, c = this.c;
    this.parts = pts.map(function (q, i) { var p0 = old[i]; return { tx: ox + q[0], ty: oy + q[1], x: p0 ? p0.x : Math.random() * c.width, y: p0 ? p0.y : Math.random() * c.height, vx: 0, vy: 0, c: COLS[(Math.random() * COLS.length) | 0], r: (Math.random() * 0.6 + 1.2) * dpr }; });
    byColor(this.parts);
    el.classList.add("dusted");
  };
  Field.prototype.drift = function (n) {
    var r = this.size(), c = this.c;
    this.parts = []; for (var i = 0; i < n; i++) { var x = Math.random() * c.width, y = Math.random() * c.height; this.parts.push({ tx: x, ty: y, x: x, y: y, vx: 0, vy: 0, ph: Math.random() * 6.28, c: i % 5 ? "rgba(234,184,178,.55)" : "rgba(255,248,245,.8)", r: (Math.random() * 1.4 + 0.6) * dpr }); }
    byColor(this.parts);
    this.o.drift = true;
  };
  Field.prototype.step = function (t) {
    if (!this.vis) return;
    var x = this.x, c = this.c, mx = this.m.x * dpr, my = this.m.y * dpr, R = 90 * dpr, P = this.parts;
    if (!this.o.shared) x.clearRect(0, 0, c.width, c.height);
    var cur = null;
    var mt = this.morph ? (performance.now() - morphStart) / MORPH_MS : 0;
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (this.morph && p.nx != null) { var u = Math.min(1, Math.max(0, (mt - p.dl) / (1 - 0.5))); var e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; var bow = Math.sin(Math.PI * e) * 18 * dpr; p.tx = p.fx + (p.nx - p.fx) * e; p.ty = p.fy + (p.ny - p.fy) * e - bow; }
      if (this.o.drift) { p.tx += Math.sin(t / 3000 + p.ph) * 0.15 * dpr; p.ty -= 0.12 * dpr; if (p.ty < -5) { p.ty = c.height + 5; p.y = p.ty; } }
      var dx = p.x - mx, dy = p.y - my, dd = dx * dx + dy * dy;
      if (dd < R * R) { var dist = Math.sqrt(dd) + 1, f = (1 - dist / R) * 6; p.vx += dx / dist * f; p.vy += dy / dist * f; }
      p.vx += (p.tx - p.x) * 0.06; p.vy += (p.ty - p.y) * 0.06; p.vx *= 0.8; p.vy *= 0.8; p.x += p.vx; p.y += p.vy;
      if (p.c !== cur) { if (cur !== null) x.fill(); cur = p.c; x.fillStyle = cur; x.beginPath(); }
      x.moveTo(p.x + p.r, p.y); x.arc(p.x, p.y, p.r, 0, 6.283);
    }
    if (cur !== null) x.fill();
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
  function shapePoints(kind, W, H) {
    var P = [], cx = W / 2, cy = H * 0.47, s = Math.min(W, H * 1.15) * 0.36, st = Math.max(2.6, (LOW ? 3.7 : 3.1) * dpr);
    function disc(x, y, r) { for (var yy = -r; yy <= r; yy += st) for (var xx = -r; xx <= r; xx += st) if (xx * xx + yy * yy <= r * r) P.push([x + xx, y + yy]); }
    function ring(x, y, r, th) { var n = Math.ceil(2 * Math.PI * r / st); for (var t = 0; t < th; t += st * 0.8) for (var i = 0; i < n; i++) { var a = i / n * 6.283; P.push([x + Math.cos(a) * (r + t), y + Math.sin(a) * (r + t)]); } }
    function line(x1, y1, x2, y2, gap) { var d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.floor(d / (gap || st))); for (var i = 0; i <= n; i++) P.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]); }
    function rect(x, y, w, h, th) { for (var t = 0; t < th; t += st * 0.8) { line(x + t, y + t, x + w - t, y + t); line(x + w - t, y + t, x + w - t, y + h - t); line(x + w - t, y + h - t, x + t, y + h - t); line(x + t, y + h - t, x + t, y + t); } }
    function box(x, y, w, h) { for (var yy = 0; yy < h; yy += st) for (var xx = 0; xx < w; xx += st) P.push([x + xx, y + yy]); }
    if (kind === "net") {
      var L = [4, 6, 6, 3], xs = [-1.25, -0.42, 0.42, 1.25], nodes = [];
      L.forEach(function (n, li) { var col = []; for (var i = 0; i < n; i++) { var y = cy + (i - (n - 1) / 2) * s * 0.36; col.push([cx + xs[li] * s, y]); } nodes.push(col); });
      netEdges = [];
      for (var li = 0; li < 3; li++) nodes[li].forEach(function (a) { nodes[li + 1].forEach(function (b) { line(a[0], a[1], b[0], b[1], st * 3.4); netEdges.push([a, b]); }); });
      nodes.forEach(function (col) { col.forEach(function (q) { disc(q[0], q[1], s * 0.075); }); });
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
  var morphOX = 0, morphOY = 0;
  function buildMorph() {
    if (!heroField) return;
    var hr = heroField.size(), mb = $("#morph").getBoundingClientRect();
    var W = mb.width * dpr, H = (mb.height - 56) * dpr; morphOX = (mb.left - hr.left) * dpr; morphOY = (mb.top - hr.top) * dpr;
    morphSets = WORDS.map(function (it) { return shapePoints(it.k, W, H).map(function (q) { return [q[0] + morphOX, q[1] + morphOY]; }); });
    netEdges = netEdges.map(function (e) { return [[e[0][0] + morphOX, e[0][1] + morphOY], [e[1][0] + morphOX, e[1][1] + morphOY]]; });
    var n = Math.max.apply(null, morphSets.map(function (a) { return a.length; })), c = heroField.c, old = heroField.parts;
    heroField.parts = [];
    for (var i = 0; i < n; i++) { var p0 = old[i]; heroField.parts.push({ tx: 0, ty: 0, x: p0 ? p0.x : Math.random() * c.width, y: p0 ? p0.y : Math.random() * c.height, vx: 0, vy: 0, c: COLS[(Math.random() * COLS.length) | 0], r: (Math.random() * 0.6 + 1.1) * dpr }); }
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
      x.fillStyle = "rgba(151,57,63,.25)"; x.beginPath(); x.arc(X, Y, 7 * dpr, 0, 6.283); x.fill();
      x.fillStyle = "#97393f"; x.beginPath(); x.arc(X, Y, 3 * dpr, 0, 6.283); x.fill();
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
      p.nx = q[0] + (extra ? (Math.random() - 0.5) * 2 * dpr : 0); p.ny = q[1] + (extra ? (Math.random() - 0.5) * 2 * dpr : 0);
      p.dl = (p.fx / W) * 0.35 + Math.random() * 0.15;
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
  if (!reduced) {
    heroField = new Field($("#dust"), hero);
    nameField = new Field($("#dust"), hero, { shared: true });
    contactField = new Field($("#dust2"), $("#contact"));
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      setTimeout(function () { buildMorph(); startMorph(); nameField.fromText($(".ar-name")); contactField.drift(innerWidth < 700 ? 70 : 160); requestAnimationFrame(function loop(t) { heroField.step(t); nameField.step(t); contactField.step(t); requestAnimationFrame(loop); }); }, 250);
    });
    var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { buildMorph(); startMorph(); contactField.drift(innerWidth < 700 ? 70 : 160); }, 200); });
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
  setTimeout(typeTick, 1100);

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
  var SN = { en: ["Shaden", "Expertise", "Work", "Experience", "Contact"], ar: ["شادن", "خبراتي", "أعمالي", "المسيرة", "تواصل"] };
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
    summary: "أبني منتجات الذكاء الاصطناعي من أولها لآخرها: من البيانات الخام والنماذج إلى واجهة البرمجة والواجهة التي يستخدمها الناس فعلًا. اثنان منها منشوران اليوم على الإنترنت، ومصمّمان لمستخدمين يتحدثون العربية.",
    cta_work: "استكشف أعمالي", cta_cv: "حمّل السيرة الذاتية",
    p1: "تطبيقات ذكاء اصطناعي منشورة", p2: "دقة الكشف في ChildTrack", p3: "استدعاء مصنّف سرطان الثدي", sc_tag: "ذكاء اصطناعي بالعربية أولًا",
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
    repo: "عرض المشروع ↗", alert: "⚠ طفل وحده · أُرسل تنبيه", more_h: "المزيد من المختبر",
    e_path: "الخبرة والتعليم", path_h: "المسيرة <em>حتى الآن.</em>",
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
    $(".ar-name").textContent = l === "ar" ? "Shaden" : "شادن";
    document.title = l === "ar" ? "شادن عبدالله · مطوّرة ذكاء اصطناعي" : "Shaden Abdullah · AI Developer";
    btn.classList.toggle("is-ar", l === "ar");
    btn.setAttribute("aria-label", l === "ar" ? "Switch language to English" : "Switch language to Arabic");
    try { localStorage.setItem("lang", l); } catch (e) {}
    render(); splitAll(); tpN = 0; tpDel = false; $("#snLabel").dataset.set = ""; snUpdate();
    tickers(); if (heroField) { var cp = $("#mcap"); cp.textContent = WORDS[morphK].cap[lang]; setTimeout(function () { buildMorph(); nameField.fromText($(".ar-name")); }, 80); }
  }
  btn.addEventListener("click", function () { setLang(lang === "ar" ? "en" : "ar"); });
  var saved = null; try { saved = localStorage.getItem("lang"); } catch (e) {}
  if (saved === "ar") setLang("ar"); else render();
})();
