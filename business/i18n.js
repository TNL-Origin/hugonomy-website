/* Business page languages: closes the language menu on outside click or Escape, and on the
   English page offers (never forces) a translated page when the browser prefers one of our
   languages above English. No redirect, no cookies, no network requests; the "closed" choice
   is kept only for this browser tab (sessionStorage). */
(() => {
  const BANNER = {"es": ["Esta página también está disponible en español.", "Ver en español", "Cerrar", "es"], "ja": ["このページは日本語でもご覧いただけます。", "日本語で見る", "閉じる", "ja"], "ms": ["Halaman ini juga tersedia dalam Bahasa Melayu.", "Lihat dalam Bahasa Melayu", "Tutup", "ms"], "zh-hant": ["本頁也提供繁體中文版。", "查看繁體中文版", "關閉", "zh-Hant-TW"], "ko": ["이 페이지는 한국어로도 볼 수 있습니다.", "한국어로 보기", "닫기", "ko"], "id": ["Halaman ini juga tersedia dalam Bahasa Indonesia.", "Lihat dalam Bahasa Indonesia", "Tutup", "id"], "zh-hans": ["本页也提供简体中文版。", "查看简体中文版", "关闭", "zh-Hans-SG"]};
  document.addEventListener('click', (e) => {
    document.querySelectorAll('details.lang-switch[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const d = document.querySelector('details.lang-switch[open]');
    if (d) { d.open = false; d.querySelector('summary').focus(); }
  });

  if (document.documentElement.lang !== 'en') return;
  const pick = (tag) => {
    const l = String(tag || '').toLowerCase();
    if (/^es\b/.test(l)) return 'es';
    if (/^ja\b/.test(l)) return 'ja';
    if (/^ms\b/.test(l)) return 'ms';
    if (/^ko\b/.test(l)) return 'ko';
    if (/^(id|in)\b/.test(l)) return 'id';
    if (/^zh\b/.test(l)) {
      if (/-hant\b/.test(l)) return 'zh-hant'; // an explicit script beats the region
      if (/-hans\b/.test(l)) return 'zh-hans';
      return /-(tw|hk|mo)\b/.test(l) ? 'zh-hant' : 'zh-hans';
    }
    return null;
  };
  const prefs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
  let slug = null;
  for (const tag of prefs) {
    if (/^en\b/i.test(tag)) break; // English is preferred first: offer nothing
    slug = pick(tag);
    if (slug) break;
  }
  if (!slug || !BANNER[slug]) return;
  try { if (sessionStorage.getItem('hb-lang-offer') === 'closed') return; } catch (e) { /* storage blocked: still offer */ }

  const [msg, view, close, lang] = BANNER[slug];
  const box = document.createElement('aside');
  box.className = 'lang-offer';
  box.lang = lang;
  box.setAttribute('aria-label', msg);
  const p = document.createElement('p');
  p.textContent = msg;
  const a = document.createElement('a');
  a.href = '/business/' + slug + '/';
  a.hreflang = lang;
  a.textContent = view + ' →';
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'lang-offer-close';
  b.setAttribute('aria-label', close);
  b.textContent = '×';
  b.addEventListener('click', () => {
    try { sessionStorage.setItem('hb-lang-offer', 'closed'); } catch (e) { /* ignore */ }
    box.remove();
  });
  box.append(p, a, b);
  const header = document.querySelector('header.nav');
  if (header) header.after(box); else document.body.prepend(box);
})();
