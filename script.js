(function () {
  const C = SITE_CONFIG;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const load = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  // ---- Fill content from config ----
  document.title = C.name;
  $("#intro-name").textContent = C.name;
  $("#intro-photo").src = C.photo;
  $("#hero-photo").src = C.photo;
  $("#hero-name").textContent = C.name;
  $("#hero-bangla").textContent = C.banglaName;
  $("#hero-tagline").textContent = C.tagline;
  $("#hero-intro").textContent = C.intro;
  $("#hero-role").textContent = C.designation;
  $("#quote").textContent = `“${C.quote}”`;
  $("#year").textContent = new Date().getFullYear();
  $("#sig-input").value = C.name;

  $("#about-grid").innerHTML = C.about.map((a) =>
    `<div class="glass card reveal"><h3>${a.title}</h3><p>${a.body}</p></div>`).join("");

  const socialHTML = C.social.map((s) =>
    `<a class="glass social-link reveal" href="${s.url}" target="_blank" rel="noopener"><span class="badge">${s.short}</span><span>${s.name}</span></a>`).join("");
  $("#social-grid").innerHTML = socialHTML;
  $("#footer-social").innerHTML = C.social.map((s) =>
    `<a href="${s.url}" target="_blank" rel="noopener" title="${s.name}">${s.short}</a>`).join("");

  $("#wa-btn").href = `https://wa.me/${C.phone}`;
  $("#msg-btn").href = C.social.find((s) => s.name === "Messenger").url;
  $("#mail-btn").href = `mailto:${C.email}`;

  // ---- Language ----
  let lang = load("lang") || "bn";
  function applyLang() {
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
    $$("[data-bn]").forEach((el) => { el.textContent = lang === "bn" ? el.dataset.bn : el.dataset.en; });
    $("#hero-role").textContent = lang === "bn" ? C.designation : C.designationEn;
  }

  // ---- Theme ----
  function applyTheme(t) { document.documentElement.dataset.theme = t; store("theme", t); }
  applyTheme(load("theme") || "dark");

  // ---- Clock ----
  function tick() {
    const now = new Date();
    $("#clock-time").textContent = now.toLocaleTimeString(lang === "bn" ? "bn-BD" : "en-US");
    $("#clock-bn-date").textContent = now.toLocaleDateString("bn-BD", { dateStyle: "full" });
    $("#clock-en-date").textContent = now.toLocaleDateString("en-US", { dateStyle: "full" });
  }
  setInterval(tick, 1000);

  // ---- Toast ----
  let toastTimer;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.textContent = ""), 2500);
  }

  // ---- Copy / share ----
  async function copy(text, okMsg) {
    try { await navigator.clipboard.writeText(text); toast(okMsg); }
    catch (e) { toast("কপি করা যায়নি, ম্যানুয়ালি কপি করুন।"); }
  }
  const contactInfo = () =>
    `${C.name}\n${C.designationEn}\nPhone: +${C.phone}\nEmail: ${C.email}\n${C.siteUrl}`;

  async function share() {
    if (navigator.share) {
      try { await navigator.share({ title: C.name, text: C.tagline, url: C.siteUrl }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    copy(C.siteUrl, "ওয়েবসাইটের লিংক কপি হয়েছে।");
  }

  // ---- Downloads ----
  function download(canvas, name) {
    const a = document.createElement("a");
    a.download = name; a.href = canvas.toDataURL("image/png"); a.click();
  }

  async function drawCard() {
    await document.fonts.ready;
    const c = $("#card-canvas"), x = c.getContext("2d"), W = c.width, H = c.height;
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0a1628"); g.addColorStop(1, "#000");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#d4af37"; x.lineWidth = 4; x.strokeRect(24, 24, W - 48, H - 48);
    x.fillStyle = "#d4af37";
    x.font = "700 60px 'Hind Siliguri', sans-serif"; x.fillText(C.banglaName, 70, 150);
    x.font = "700 44px 'Playfair Display', serif"; x.fillText(C.name, 70, 220);
    x.fillStyle = "#f3d77a"; x.font = "400 34px 'Hind Siliguri', sans-serif";
    x.fillText(C.designation, 70, 290);
    x.fillStyle = "#f4f1e8"; x.font = "400 30px 'Hind Siliguri', sans-serif";
    x.fillText(`📞 +${C.phone}`, 70, 390);
    x.fillText(`✉ ${C.email}`, 70, 440);
    x.fillText(`🌐 ${C.siteUrl.replace("https://", "")}`, 70, 490);
  }

  function drawSignature() {
    const c = $("#sig-canvas"), x = c.getContext("2d");
    const text = $("#sig-input").value.trim() || C.name;
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = "#d4af37"; x.font = "italic 700 96px 'Playfair Display', serif";
    x.textBaseline = "middle"; x.fillText(text, 40, 130, c.width - 80);
    x.strokeStyle = "#f3d77a"; x.lineWidth = 4; x.beginPath();
    x.moveTo(60, 230); x.quadraticCurveTo(c.width / 2, 260, c.width - 60, 220); x.stroke();
  }

  // ---- Event delegation ----
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const act = el.dataset.action;
    if (act === "lang") { lang = lang === "bn" ? "en" : "bn"; store("lang", lang); applyLang(); tick(); }
    if (act === "theme") applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    if (act === "share") share();
    if (act === "copy-link") copy(C.siteUrl, "প্রোফাইল লিংক কপি হয়েছে।");
    if (act === "copy-info") copy(contactInfo(), "যোগাযোগের তথ্য কপি হয়েছে।");
    if (act === "top") window.scrollTo({ top: 0, behavior: "smooth" });
    if (act === "dl-card") download($("#card-canvas"), `${C.name.replace(/\s+/g, "-")}-card.png`);
    if (act === "dl-sig") download($("#sig-canvas"), `${C.name.replace(/\s+/g, "-")}-signature.png`);
    if (act) menu.hidden = true;
  });

  // ---- Menu ----
  const menu = $("#menu"), menuBtn = $("#menu-btn");
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
    menuBtn.setAttribute("aria-expanded", String(!menu.hidden));
  });
  document.addEventListener("click", () => (menu.hidden = true));

  // ---- Signature live preview ----
  $("#sig-input").addEventListener("input", drawSignature);

  // ---- Intro ----
  $("#enter-btn").addEventListener("click", () => $("#intro").classList.add("hide"));

  // ---- Back to top ----
  const topBtn = $("#top-btn");
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", () => topBtn.classList.toggle("show", window.scrollY > 400));

  // ---- Reveal on scroll ----
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("show"); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  const observeReveals = () => $$(".reveal").forEach((el) => io.observe(el));

  // ---- Init ----
  applyLang(); tick(); observeReveals();
  document.fonts.ready.then(() => { drawCard(); drawSignature(); });
  window.addEventListener("load", () => $("#loader").classList.add("hide"));
})();
