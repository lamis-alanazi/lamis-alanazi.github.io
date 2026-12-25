(() => {
  "use strict";
  const root = document.documentElement;
  const store = { get(){ try { return localStorage.getItem("lang"); } catch(e){ return null; } }, set(v){ try { localStorage.setItem("lang", v); } catch(e){} } };

  /* language: every [data-en] keeps its Arabic HTML in data-ar */
  const tr = [...document.querySelectorAll("[data-en]")];
  tr.forEach(el => { el.dataset.ar = el.innerHTML; });
  const title = document.querySelector("title"), titleAr = title.textContent;
  const btn = document.getElementById("langBtn");
  function setLang(l){
    root.lang = l; root.dir = l === "ar" ? "rtl" : "ltr";
    tr.forEach(el => { el.innerHTML = l === "en" ? el.dataset.en : el.dataset.ar; });
    title.textContent = l === "en" ? title.dataset.titleEn : titleAr;
    if (btn) btn.textContent = l === "en" ? "العربية" : "English";
    store.set(l);
  }
  const q = new URLSearchParams(location.search).get("lang");
  setLang(q === "en" || q === "ar" ? q : store.get() || "ar");
  if (btn) btn.addEventListener("click", () => setLang(root.lang === "ar" ? "en" : "ar"));

  /* reveal on scroll */
  const rv = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window){
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold:.1, rootMargin:"0px 0px -40px 0px" });
    rv.forEach((el, i) => { if (el.closest(".hero")){ el.style.transitionDelay = i * 90 + "ms"; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("in"))); } else io.observe(el); });
  } else rv.forEach(el => el.classList.add("in"));

  /* hero scan demo: scanning → vulnerable → fixed, on a loop */
  const scan = document.querySelector(".scan"), state = document.getElementById("scanState");
  if (scan){
    const label = {
      scan: ["جاري الفحص…", "Scanning…"],
      bad:  ["ثغرة واحدة", "1 vulnerability"],
      good: ["تم الإصلاح ✓", "Fixed ✓"]
    };
    const steps = ["scan", "bad", "good"], wait = { scan:1700, bad:2600, good:3000 };
    let i = 0, t;
    const show = s => { scan.dataset.step = s; state.textContent = label[s][root.lang === "en" ? 1 : 0]; };
    const next = () => { show(steps[i]); t = setTimeout(() => { i = (i + 1) % steps.length; next(); }, wait[steps[i]]); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) show("good"); else next();
    if (btn) btn.addEventListener("click", () => show(scan.dataset.step));
  }

  /* project galleries */
  document.querySelectorAll("[data-gallery]").forEach(g => {
    const main = g.querySelector("img.main"), panels = g.querySelectorAll(".art"), tabs = g.querySelectorAll(".tabs button");
    tabs.forEach(b => b.addEventListener("click", () => {
      if (b.classList.contains("on")) return;
      tabs.forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      panels.forEach(p => p.classList.toggle("hide", !("art" in b.dataset) || (p.dataset.name || "") !== b.dataset.art)); main.classList.toggle("hide", "art" in b.dataset);
      if ("art" in b.dataset) return;
      main.classList.add("swap");
      const img = new Image(); img.src = b.dataset.src;
      img.onload = img.onerror = () => setTimeout(() => { main.src = b.dataset.src; main.alt = b.dataset.alt; main.classList.remove("swap"); }, 120);
    }));
  });

  /* Khuta scene: time of day → sun, sky, ground heat, post warning (illustrative model) */
  const hour = document.getElementById("hour");
  if (hour){
    const $ = id => document.getElementById(id);
    const mix = (a, b, k) => "#" + [0, 2, 4].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, "0")).join("");
    const text = {
      g: ["آمن", "Safe"], y: ["بالنعال فقط", "Sandals only"], r: ["لا تمشِ حافي", "Don't walk barefoot"]
    };
    const col = { g:"#7fe0c4", y:"#ffc36b", r:"#ff6b5b" };
    const draw = () => {
      const h = +hour.value, day = Math.max(0, Math.sin(Math.PI * (h - 6) / 12));
      const heat = Math.pow(Math.max(0, Math.sin(Math.PI * (h - 6.5) / 13)), 1.4);
      const t = Math.round(32 + 38 * heat), s = t >= 60 ? "r" : t >= 45 ? "y" : "g";
      const sx = 60 + (h - 6) / 12 * 520, sy = 210 - day * 165;
      $("sun").setAttribute("cx", sx); $("sun").setAttribute("cy", sy);
      $("sky1").setAttribute("stop-color", mix("1d2547", "4aa3e0", day));
      $("sky2").setAttribute("stop-color", mix("f0a060", "cfe8f5", day));
      $("road1").setAttribute("stop-color", mix("b98d62", "e8875a", heat));
      $("road2").setAttribute("stop-color", mix("d9a574", "f0623a", heat));
      $("shimmer").setAttribute("opacity", Math.max(0, (t - 48) / 22).toFixed(2));
      $("lamp").setAttribute("fill", col[s]); $("lamp1").setAttribute("stop-color", col[s]);
      $("slash").style.display = s === "r" ? "" : "none";
      $("reading").textContent = t + "°";
      const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
      $("tipT").textContent = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} · ${t}°`;
      $("tipS").textContent = text[s][root.lang === "en" ? 1 : 0]; $("tipS").setAttribute("fill", col[s]);
    };
    hour.addEventListener("input", draw); if (btn) btn.addEventListener("click", draw); draw();
  }

  /* count-up numbers */
  const stats = document.querySelectorAll("[data-count]");
  if (stats.length && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches){
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; so.unobserve(e.target);
      const el = e.target, [a, b] = el.dataset.count.split("/"), end = +a, t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 1200), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
        el.textContent = b !== undefined ? `${v}/${b}` : `${v}`; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold:.6 });
    stats.forEach(s => so.observe(s));
  }

  /* lightbox for screenshots and the certificate */
  const lb = document.querySelector(".lightbox"), lbImg = lb && lb.querySelector("img");
  const open = (src, alt) => { lbImg.src = src; lbImg.alt = alt || ""; lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); };
  const close = () => { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); };
  if (lb){
    document.querySelectorAll("img.main").forEach(im => im.addEventListener("click", () => open(im.src, im.alt)));
    document.querySelectorAll(".cert-img").forEach(b => b.addEventListener("click", () => open(b.dataset.full, b.querySelector("img").alt)));
    lb.addEventListener("click", close);
    addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }

  /* highlight the nav link of the section in view */
  const navLinks = [...document.querySelectorAll(".links a")];
  if ("IntersectionObserver" in window){
    const no = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin:"-45% 0px -50% 0px" });
    navLinks.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) no.observe(s); });
  }

  const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();

/* v2.3 motion */
(() => {
  const root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* scroll progress, back-to-top, timeline fill */
  const bar = document.querySelector(".progress"), top = document.querySelector(".totop"), tl = document.querySelector(".timeline");
  const items = tl ? [...tl.querySelectorAll("li")] : [];
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight, k = max > 0 ? scrollY / max : 0;
    if (bar) bar.style.transform = `scaleX(${k})`;
    if (top) top.classList.toggle("show", scrollY > 700);
    if (tl){
      const r = tl.getBoundingClientRect(), f = Math.min(1, Math.max(0, (innerHeight * .65 - r.top) / r.height));
      tl.style.setProperty("--fill", f);
      items.forEach(li => li.classList.toggle("lit", li.getBoundingClientRect().top < innerHeight * .65));
    }
  };
  addEventListener("scroll", () => { if (!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, { passive:true });
  addEventListener("resize", onScroll); onScroll();
  if (top) top.addEventListener("click", () => scrollTo({ top:0, behavior: still ? "auto" : "smooth" }));

  /* sliding pill under the active nav link */
  const nav = document.querySelector(".links"), pill = nav && nav.querySelector(".pill-ind");
  if (pill){
    const place = () => {
      const a = nav.querySelector("a.on");
      if (!a || !a.offsetWidth){ pill.classList.remove("show"); return; }
      pill.style.left = a.offsetLeft + "px"; pill.style.width = a.offsetWidth + "px"; pill.classList.add("show");
    };
    new MutationObserver(recs => { if (recs.some(r => r.target.tagName === "A")) place(); }).observe(nav, { subtree:true, attributes:true, attributeFilter:["class"] });
    addEventListener("resize", place); document.getElementById("langBtn")?.addEventListener("click", () => setTimeout(place, 30));
  }

  /* stagger cards inside grids */
  document.querySelectorAll(".caps, .tools, .certs").forEach(g => [...g.children].forEach((c, i) => c.style.setProperty("--i", i)));

  /* spotlight following the mouse */
  if (!still && matchMedia("(hover: hover)").matches){
    document.querySelectorAll(".cap, .tool, .project, .cert, .facts, .contact, .board").forEach(c => {
      c.classList.add("spot");
      c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); });
    });
  }

  /* gentle tilt on project art */
  if (!still && matchMedia("(hover: hover)").matches){
    document.querySelectorAll(".art-frame").forEach(fr => {
      fr.style.transition = "transform .5s cubic-bezier(.2,.7,.2,1)";
      fr.addEventListener("pointermove", e => { const r = fr.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        fr.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`; });
      fr.addEventListener("pointerleave", () => fr.style.transform = "");
    });
  }
})();

/* v2.4 mobile menu */
(() => {
  const btn = document.getElementById("menuBtn"), nav = document.querySelector(".nav");
  if (!btn) return;
  const set = open => { nav.classList.toggle("menu-open", open); btn.setAttribute("aria-expanded", open); };
  btn.addEventListener("click", () => set(!nav.classList.contains("menu-open")));
  document.querySelectorAll(".mnav a").forEach(a => a.addEventListener("click", () => set(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  addEventListener("resize", () => { if (innerWidth > 760) set(false); });
})();

/* v2.4 mini CodeShield scan (3 real rules run on the snippet) */
(() => {
  const code = document.getElementById("dCode");
  if (!code) return;
  const root = document.documentElement, L = () => root.lang === "en" ? 1 : 0;
  const START = [
    'const q = params.get("q");',
    'box.innerHTML = q;',
    'const sql = "SELECT * FROM users WHERE name=\'" + q + "\'";',
    'eval(params.get("calc"));',
    'console.log("done");'
  ];
  const FIX = {
    1: 'box.textContent = q;',
    2: 'db.query("SELECT * FROM users WHERE name = ?", [q]);',
    3: 'const n = Number(params.get("calc"));'
  };
  const RULES = [
    { re:/\.innerHTML\s*=/, id:"XSS · CWE-79", t:["مدخلات المستخدم تدخل الصفحة كـ HTML، فممكن تشغّل سكربت.", "User input goes into the page as HTML, so it can run a script."] },
    { re:/SELECT[^;]*["'`]\s*\+/i, id:"SQL Injection · CWE-89", t:["الاستعلام مركّب بدمج النص مع مدخلات المستخدم.", "The query is built by gluing in user input."] },
    { re:/\beval\s*\(/, id:"Code Injection · CWE-95", t:["eval يشغّل أي كود يرسله المستخدم.", "eval runs any code the user sends."] }
  ];
  const S = {
    ready:["جاهز","Ready"], scan:["جاري الفحص…","Scanning…"], found:["ثغرات","vulnerabilities"],
    fixed:["أُصلحت، افحص مرة ثانية للتأكد","Fixed. Scan again to confirm"], proof:["✓ مُثبت: الثغرات اختفت","✓ Proven: the vulnerabilities are gone"],
    clean:["ما فيه ثغرات في هالكود ✓","No vulnerabilities in this code ✓"], line:["السطر","Line"]
  };
  const $ = id => document.getElementById(id), state = $("dState"), out = $("dOut"), bScan = $("dScan"), bFix = $("dFix"), bReset = $("dReset");
  let lines = [...START], hits = [], phase = "ready", wasFixed = false;
  const esc = t => t.replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const paint = () => {
    const beam = code.querySelector(".demo-beam");
    code.innerHTML = lines.map((t, i) => `<div class="dl ${hits.some(h => h.i === i) ? "bad" : ""} ${wasFixed && FIX[i] === t ? "good" : ""}"><span class="ln">${i + 1}</span>${esc(t)}</div>`).join("");
    code.prepend(beam);
  };
  const setState = (k, cls, extra) => { state.textContent = (extra || "") + S[k][L()]; state.className = "demo-state " + (cls || ""); };
  const scan = () => {
    bScan.disabled = true; bFix.disabled = true; out.innerHTML = ""; hits = []; paint();
    code.classList.add("scanning"); setState("scan", "warn");
    setTimeout(() => {
      code.classList.remove("scanning");
      lines.forEach((t, i) => RULES.forEach(r => { if (r.re.test(t)) hits.push({ i, r }); }));
      paint();
      if (hits.length){
        setState("found", "bad", hits.length + " ");
        out.innerHTML = hits.map(h => `<div class="finding"><b>${h.r.id}</b><span>${S.line[L()]} ${h.i + 1}: ${h.r.t[L()]}</span></div>`).join("");
        bFix.disabled = false; phase = "found";
      } else if (wasFixed){ setState("proof", "good"); out.innerHTML = `<div class="finding ok"><b>Proof Lab</b><span>${S.proof[L()]}</span></div>`; phase = "proof"; }
      else { setState("clean", "good"); phase = "clean"; }
      bScan.disabled = false;
    }, 1300);
  };
  const fix = () => {
    hits.forEach(h => { if (FIX[h.i]) lines[h.i] = FIX[h.i]; });
    hits = []; wasFixed = true; out.innerHTML = ""; paint(); setState("fixed", "warn"); bFix.disabled = true; phase = "fixed";
  };
  const reset = () => { lines = [...START]; hits = []; wasFixed = false; out.innerHTML = ""; paint(); setState("ready"); bFix.disabled = true; phase = "ready"; };
  bScan.addEventListener("click", scan); bFix.addEventListener("click", fix); bReset.addEventListener("click", reset);
  document.getElementById("langBtn")?.addEventListener("click", () => { if (phase === "found" || phase === "proof") { const p = phase; scan(); } else setState(phase === "fixed" ? "fixed" : phase === "clean" ? "clean" : "ready", phase === "fixed" ? "warn" : phase === "clean" ? "good" : ""); });
  paint();
})();

/* copy email */
document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", async () => {
  const t = b.querySelector(".copy-t"), en = document.documentElement.lang === "en";
  try { await navigator.clipboard.writeText(b.dataset.copy); }
  catch(e){ const i = document.createElement("textarea"); i.value = b.dataset.copy; document.body.appendChild(i); i.select(); document.execCommand("copy"); i.remove(); }
  b.classList.add("done"); t.textContent = en ? "Copied ✓" : "تم النسخ ✓";
  clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove("done"); t.textContent = en ? "Copy email" : "نسخ الإيميل"; }, 2200);
}));

/* v2.7 starfield: twinkling stars + a few sparkles + occasional shooting star */
(function(){
  const c = document.createElement("canvas"); c.className = "starfield"; c.setAttribute("aria-hidden","true");
  document.body.prepend(c);
  const x = c.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, dpr, stars = [], sparks = [], shoot = null, nextShoot = 2500;
  const rnd = (a,b) => a + Math.random()*(b-a);
  function size(){
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    c.width = W*dpr; c.height = H*dpr; x.setTransform(dpr,0,0,dpr,0,0);
    const n = Math.round(W*H/6500);
    stars = Array.from({length:n}, () => ({ x:rnd(0,W), y:rnd(0,H), r:rnd(.45,1.4), a:rnd(.35,.95), s:rnd(.6,2.2), p:rnd(0,6.3), pink:Math.random()<.18 }));
    sparks = Array.from({length: W < 700 ? 3 : 6}, () => ({ x:rnd(0,W), y:rnd(0,H), r:rnd(4,7.5), s:rnd(.5,1.1), p:rnd(0,6.3), pink:Math.random()<.5 }));
  }
  function sparkle(px,py,r,al,pink){
    x.save(); x.globalAlpha = al; x.translate(px,py);
    x.shadowColor = pink ? "rgba(242,199,211,.9)" : "rgba(195,178,255,.9)"; x.shadowBlur = r*2.2;
    x.fillStyle = pink ? "#f8dbe4" : "#e4dcff"; x.beginPath();
    x.moveTo(0,-r); x.quadraticCurveTo(r*.14,-r*.14,r,0); x.quadraticCurveTo(r*.14,r*.14,0,r); x.quadraticCurveTo(-r*.14,r*.14,-r,0); x.quadraticCurveTo(-r*.14,-r*.14,0,-r);
    x.fill(); x.restore();
  }
  let last = 0;
  function draw(t){
    const dt = Math.min(t - last, 50); last = t;
    x.clearRect(0,0,W,H);
    for (const s of stars){
      const al = still ? s.a : s.a*(.55 + .45*Math.sin(t/1000*s.s + s.p));
      x.globalAlpha = al; x.fillStyle = s.pink ? "#f6d3de" : "#fff";
      x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.283); x.fill();
    }
    for (const s of sparks){ const k = still ? 1 : .6 + .4*Math.sin(t/1000*s.s + s.p); sparkle(s.x, s.y, s.r*(.8+.2*k), .35 + .45*k, s.pink); }
    x.globalAlpha = 1;
    if (!still){
      nextShoot -= dt;
      if (!shoot && nextShoot <= 0){ const fromRight = document.documentElement.dir === "rtl";
        shoot = { x: fromRight ? rnd(W*.4, W) : rnd(0, W*.6), y: rnd(0, H*.35), vx: (fromRight ? -1 : 1)*rnd(.7,1), vy: rnd(.3,.45), life: 0 };
        nextShoot = rnd(5000, 9000); }
      if (shoot){
        shoot.life += dt; const k = shoot.life/900, L = 140;
        const hx = shoot.x + shoot.vx*shoot.life*.9, hy = shoot.y + shoot.vy*shoot.life*.9;
        const fade = k < .2 ? k/.2 : Math.max(0, 1 - (k-.2)/.8);
        const g = x.createLinearGradient(hx, hy, hx - shoot.vx*L, hy - shoot.vy*L);
        g.addColorStop(0, `rgba(255,255,255,${fade})`); g.addColorStop(.3, `rgba(242,199,211,${fade*.6})`); g.addColorStop(1, "rgba(195,178,255,0)");
        x.strokeStyle = g; x.lineWidth = 1.6; x.lineCap = "round";
        x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx - shoot.vx*L, hy - shoot.vy*L); x.stroke();
        sparkle(hx, hy, 3.2, fade, true);
        if (k >= 1) shoot = null;
      }
      requestAnimationFrame(draw);
    }
  }
  size(); addEventListener("resize", () => { size(); if (still) draw(0); });
  requestAnimationFrame(draw);
})();

/* v2.8 typing line in the hero */
(function(){
  const el = document.querySelector(".typer"); if (!el) return;
  const P = { ar:["طالبة تقنية البرمجيات وتطوير أنظمة الويب","أبني أدوات ويب آمنة","مهتمة بالأمن السيبراني","أتعلّم إنترنت الأشياء"],
              en:["Software Technology & Web Systems Development student","I build secure web tools","Into cybersecurity","Learning IoT"] };
  const root = document.documentElement;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches){ const set = () => el.textContent = P[root.lang === "en" ? "en" : "ar"][0]; set(); new MutationObserver(set).observe(root,{attributes:true,attributeFilter:["lang"]}); return; }
  let i = 0, n = 0, del = false, timer, lang = root.lang;
  function tick(){
    const list = P[lang === "en" ? "en" : "ar"], w = Array.from(list[i]);
    if (!del){ n++; el.textContent = w.slice(0,n).join(""); if (n >= w.length){ del = true; timer = setTimeout(tick, i === 0 ? 3200 : 1800); return; } timer = setTimeout(tick, 55 + Math.random()*45); }
    else { n--; el.textContent = w.slice(0,n).join(""); if (n <= 0){ del = false; i = (i+1) % list.length; timer = setTimeout(tick, 350); return; } timer = setTimeout(tick, 28); }
  }
  n = Array.from(P[lang === "en" ? "en" : "ar"][0]).length; del = true; el.textContent = P[lang === "en" ? "en" : "ar"][0];
  timer = setTimeout(tick, 3500);
  new MutationObserver(() => { if (root.lang === lang) return; lang = root.lang; clearTimeout(timer); i = 0; del = true; n = Array.from(P[lang === "en" ? "en" : "ar"][0]).length; el.textContent = P[lang === "en" ? "en" : "ar"][0]; timer = setTimeout(tick, 3000); }).observe(root,{attributes:true,attributeFilter:["lang"]});
})();

/* Suraa: pick a planet, see its land */
(() => {
  const land = document.getElementById("suLand"); if (!land) return;
  const all = [...document.querySelectorAll(".su-pick button")], T = document.getElementById("suT"), S = document.getElementById("suS");
  let cur = all[0];
  const say = () => { const e = document.documentElement.lang === "en" ? 1 : 0; T.textContent = cur.dataset.t.split("|")[e]; S.textContent = cur.dataset.s.split("|")[e]; };
  all.forEach(b => b.addEventListener("click", () => {
    if (b === cur) return; cur = b;
    all.forEach(o => o.setAttribute("aria-pressed", o === b)); say(); land.classList.add("swap");
    const im = new Image(); im.src = "../assets/img/suraa-l-" + b.dataset.w + ".avif";
    im.onload = im.onerror = () => { if (cur === b) setTimeout(() => { if (cur === b){ land.src = im.src; land.classList.remove("swap"); } }, 160); };
  }));
  const l = document.getElementById("langBtn"); if (l) l.addEventListener("click", say); say();
})();
