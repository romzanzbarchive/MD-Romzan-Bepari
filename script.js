(function () {
  const C = window.SITE_CONFIG;
  const $ = (s) => document.querySelector(s);
  const get = (path) => path.split('.').reduce((o, k) => (o ? o[k] : ''), C);

  // ---- কনফিগ থেকে লেখা বসানো ----
  document.querySelectorAll('[data-bind]').forEach(el => {
    const v = get(el.dataset.bind);
    if (typeof v === 'string') el.textContent = v;
  });
  const fill = (id, arr) => { $(id).innerHTML = arr.map(x => `<li>${x}</li>`).join(''); };
  fill('#personal', C.about.personal);
  fill('#skills', C.about.skills);
  const photo = $('#photo');
  photo.src = C.photo;
  photo.onerror = () => { photo.removeAttribute('src'); photo.alt = C.name; photo.style.display = 'none'; };
  document.title = C.name + ' | ' + C.nameBn;

  // ---- সোশ্যাল ও যোগাযোগ লিংক ----
  const socials = [
    ['Facebook Profile', '📘', C.social.facebookProfile],
    ['Facebook Page', '📄', C.social.facebookPage],
    ['YouTube', '▶️', C.social.youtube],
    ['WhatsApp', '💬', C.social.whatsapp],
    ['Messenger', '🗨️', C.social.messenger],
    ['Instagram', '📷', C.social.instagram],
    ['TikTok', '🎵', C.social.tiktok]
  ];
  $('#socialGrid').innerHTML = socials.map(([n, i, u]) =>
    `<a class="tool social-link" href="${u}" target="_blank" rel="noopener"><span>${i}</span><span>${n}</span></a>`
  ).join('');
  $('#waBtn').href = C.social.whatsapp;
  $('#msBtn').href = C.social.messenger;
  $('#mailBtn').href = 'mailto:' + C.email;

  // ---- টোস্ট ও কপি ----
  const toast = (msg) => {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 1800);
  };
  const copy = async (text, msg) => {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch { window.prompt('কপি করুন:', text); }
  };
  $('#copyPhone').onclick = () => copy(C.phone, 'ফোন নম্বর কপি হয়েছে');
  $('#copyEmail').onclick = () => copy(C.email, 'ইমেইল কপি হয়েছে');
  $('#copyProfile').onclick = () => copy(C.siteUrl, 'প্রোফাইল লিংক কপি হয়েছে');
  $('#shareBtn').onclick = async () => {
    const data = { title: C.name, text: C.tagline, url: C.siteUrl };
    if (navigator.share) { try { await navigator.share(data); } catch {} }
    else copy(C.siteUrl, 'ওয়েবসাইট লিংক কপি হয়েছে');
  };

  // ---- ঘড়ি ও তারিখ ----
  const tick = () => {
    const now = new Date();
    $('#clock').textContent = now.toLocaleTimeString(currentLang === 'bn' ? 'bn-BD' : 'en-US');
  };
  $('#year').textContent = new Date().getFullYear();

  // ---- ভাষা ও থিম ----
  let currentLang = localStorage.getItem('lang') || 'bn';
  const applyLang = () => {
    document.documentElement.lang = currentLang;
    $('#langBtn').textContent = currentLang === 'bn' ? 'EN' : 'বাং';
    tick();
  };
  $('#langBtn').onclick = () => {
    currentLang = currentLang === 'bn' ? 'en' : 'bn';
    localStorage.setItem('lang', currentLang); applyLang();
  };
  $('#themeBtn').onclick = () => {
    const light = document.documentElement.dataset.theme === 'light';
    document.documentElement.dataset.theme = light ? 'dark' : 'light';
    $('#themeBtn').textContent = light ? '🌙' : '☀️';
    localStorage.setItem('theme', document.documentElement.dataset.theme);
  };
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.dataset.theme = savedTheme;
  $('#themeBtn').textContent = savedTheme === 'light' ? '☀️' : '🌙';
  applyLang();
  setInterval(tick, 1000); tick();

  // ---- ডিজিটাল ভিজিটিং কার্ড (PNG) ----
  const downloadCanvas = (canvas, name) => {
    canvas.toBlob(blob => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, 'image/png');
  };
  $('#cardBtn').onclick = () => {
    const c = document.createElement('canvas'); c.width = 1050; c.height = 600;
    const x = c.getContext('2d');
    x.fillStyle = '#0b1a33'; x.fillRect(0, 0, 1050, 600);
    x.fillStyle = '#3a86ff'; x.fillRect(0, 0, 18, 600);
    x.fillStyle = '#ffffff'; x.font = '700 64px "Noto Sans Bengali", sans-serif';
    x.fillText(C.nameBn, 70, 180);
    x.font = '600 36px sans-serif'; x.fillStyle = '#3a86ff';
    x.fillText(C.name, 70, 240);
    x.fillStyle = '#9db2d6'; x.font = '32px "Noto Sans Bengali", sans-serif';
    x.fillText(C.designation, 70, 300);
    x.fillStyle = '#eaf1ff'; x.font = '30px sans-serif';
    x.fillText('📞 ' + C.phone, 70, 440);
    x.fillText('✉ ' + C.email, 70, 490);
    x.fillText('🌐 ' + C.siteUrl, 70, 540);
    downloadCanvas(c, 'visiting-card.png');
  };

  // ---- ডিজিটাল সিগনেচার (PNG) ----
  const sigCanvas = $('#sigCanvas'), sx = sigCanvas.getContext('2d');
  const drawSig = () => {
    sx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
    sx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
    sx.font = '700 90px "Dancing Script", cursive';
    sx.textBaseline = 'middle';
    sx.fillText($('#sigInput').value || C.name, 30, 90);
  };
  $('#sigInput').oninput = drawSig;
  if (document.fonts) document.fonts.ready.then(drawSig); else drawSig();
  $('#sigBtn').onclick = () => downloadCanvas(sigCanvas, 'signature.png');
})();
