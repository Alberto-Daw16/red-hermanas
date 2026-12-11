/* HTML puro: posts, encuestas, avatares, textos, iconos, fechas y cifras */
import { S, crece, cuenta, espectadores, nResp, postDirecto } from './raven-datos.js';

export const $movil = document.getElementById('movil'), $home = document.getElementById('home'), $app = document.getElementById('app');

/* ---------- utilidades ---------- */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const I = {
  casa: '<path d="M12 1.7 1.5 9.6l1.2 1.6L4 10.2V21h6v-6h4v6h6V10.2l1.3 1 1.2-1.6z"/>',
  foto: '<path d="M3 5.5C3 4.12 4.12 3 5.5 3h13C19.88 3 21 4.12 21 5.5v13c0 1.38-1.12 2.5-2.5 2.5h-13C4.12 21 3 19.88 3 18.5zM5.5 5c-.28 0-.5.22-.5.5v9.09l3.29-3.29c.39-.39 1.03-.39 1.42 0L13 14.59l1.79-1.8c.39-.39 1.03-.39 1.42 0L19 15.59V5.5c0-.28-.22-.5-.5-.5zM19 18.41l-3.5-3.5-1.79 1.8c-.39.39-1.03.39-1.42 0L9 13.41l-4 4v1.09c0 .28.22.5.5.5h13c.28 0 .5-.22.5-.5zM15 7.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/>',
  sobre: '<path d="M1.998 5.5c0-1.38 1.119-2.5 2.5-2.5h15c1.381 0 2.5 1.12 2.5 2.5v13c0 1.38-1.119 2.5-2.5 2.5h-15c-1.381 0-2.5-1.12-2.5-2.5zm2.5-.5c-.276 0-.5.22-.5.5v.58l8.002 5.38 8-5.38V5.5c0-.28-.224-.5-.5-.5zm15.5 3.5-8 5.38-8.002-5.38V18.5c0 .28.224.5.5.5h15c.276 0 .5-.22.5-.5z"/>',
  persona: '<path d="M5.651 19h12.698c-.337-1.8-1.023-3.21-1.945-4.19C15.318 13.65 13.838 13 12 13s-3.317.65-4.404 1.81c-.922.98-1.608 2.39-1.945 4.19zm.486-5.56C7.627 11.85 9.648 11 12 11s4.373.85 5.863 2.44c1.477 1.58 2.366 3.8 2.632 6.46l.11 1.1H3.395l.11-1.1c.266-2.66 1.155-4.88 2.632-6.46zM12 4c-1.105 0-2 .9-2 2s.895 2 2 2 2-.9 2-2-.895-2-2-2zM8 6c0-2.21 1.791-4 4-4s4 1.79 4 4-1.791 4-4 4-4-1.79-4-4z"/>',
  resp: '<path d="M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13z"/>',
  rp: '<path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z"/>',
  lk: '<path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z"/>',
  lkOn: '<path d="M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z"/>',
  vistas: '<path d="M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z"/>',
  atras: '<path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z"/>',
  pluma: '<path d="M23 3c-6.62-.1-10.38 2.42-13.05 6.03C7.29 12.61 6 17.33 6 22h2c0-1.01.07-2.01.19-3H12c4.1 0 7.48-3.08 7.94-7.05C22.79 10.47 23.17 6.64 23 3zm-7 8h-1.5v2H16c.63-.09 1.2-.27 1.72-.52C17.25 15.58 14.89 17 12 17H8.48c.2-.95.46-1.88.79-2.79C10.38 11.17 13.28 6.13 21 5c-.07 1.96-.49 4.27-5 6z"/>',
  recarga: '<path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/>',
  verif: '<path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z"/>',
  cartera: '<path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H18v3h1.5A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-14A2.5 2.5 0 0 1 3 17.5zM5.5 6a.5.5 0 0 0 0 1H16V6zM5 9v8.5c0 .28.22.5.5.5H19V9zm11 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/>',
  llama: '<path d="M12 2c.9 3.4-1.6 5-1.6 7.6 0 1.3.9 2.4 2.2 2.4 1.6 0 2.5-1.3 2.3-3.1 2.5 1.9 3.6 4.4 3.6 6.8A6.5 6.5 0 0 1 12 22a6.5 6.5 0 0 1-6.5-6.3C5.5 10.6 9.6 7.6 12 2z"/>',
  corona: '<path d="M2.5 7.5l5 4.3L12 4l4.5 7.8 5-4.3L19.6 19H4.4L2.5 7.5zM4.6 20.5h14.8V22H4.6z"/>',
  moneda: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm-1 3v1.1c-1.7.3-2.8 1.4-2.8 2.8 0 1.8 1.5 2.4 3.3 2.9 1.4.4 1.9.7 1.9 1.3 0 .6-.6 1-1.6 1-1.1 0-2-.5-2.5-1.2l-1.4 1.1c.7.9 1.8 1.6 3.1 1.8V19h2v-1.2c1.7-.3 2.8-1.4 2.8-2.9 0-1.9-1.6-2.5-3.4-3-1.3-.4-1.8-.6-1.8-1.2 0-.5.5-.9 1.4-.9.9 0 1.6.4 2 1l1.4-1.1c-.6-.8-1.5-1.4-2.6-1.6V7h-1.8z"/>',
  chev: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
};
export const svg = (k, cls = 'ico') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${I[k]}</svg>`;
export const verif = c => c?.verificada ? `<svg viewBox="0 0 24 24" class="verif${c.tipo === 'marca' ? ' oro' : ''}">${I.verif}</svg>` : '';
export function num(n) {
  n = Number(n) || 0;
  if (n < 10000) return n.toLocaleString('es-ES');
  if (n < 1e6) return (Math.round(n / 100) / 10).toLocaleString('es-ES') + ' mil';
  return (Math.round(n / 1e5) / 10).toLocaleString('es-ES') + ' M';
}
export const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export function hace(f) {
  const d = new Date(f), s = (Date.now() - d) / 1000;
  if (s < 60) return Math.max(1, Math.floor(s)) + ' s';
  if (s < 3600) return Math.floor(s / 60) + ' min';
  if (s < 86400) return Math.floor(s / 3600) + ' h';
  return d.getDate() + ' ' + MES[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '');
}
export function quedan(f) {
  const s = (new Date(f) - Date.now()) / 1000;
  if (s < 3600) return Math.max(1, Math.round(s / 60)) + ' min';
  if (s < 86400) return Math.round(s / 3600) + ' h';
  const d = Math.round(s / 86400); return d + (d === 1 ? ' día' : ' días');
}
export function fechaLarga(f) {
  const d = new Date(f);
  return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) + ' · ' + d.getDate() + ' ' + MES[d.getMonth()] + '. ' + d.getFullYear();
}
export const R = '#/vox';
export function texto(t, enlaces = true) {
  return esc(t)
    .replace(/(^|[^\w])@(\w{1,30})/g, (m, a, u) => enlaces ? `${a}<a class="m" href="${R}/u/${u}">@${u}</a>` : `${a}<span class="m">@${u}</span>`)
    .replace(/(^|\s)#([\wáéíóúñü]+)/gi, (m, a, h) => `${a}<span class="h">#${h}</span>`);
}
export const COLORES = ['#c2185b', '#7b1fa2', '#512da8', '#1976d2', '#0097a7', '#388e3c', '#f57c00', '#5d4037', '#455a64', '#d81b60'];
export function avatar(c, cls = 'av') {
  if (!c) return `<div class="${cls}"></div>`;
  const u = c.avatar_url && S.urls.get(c.avatar_url);
  if (u) return `<div class="${cls}"><img src="${esc(u)}" alt=""></div>`;
  let h = 0; for (const ch of c.usuario) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `<div class="${cls}" style="background:${COLORES[h % COLORES.length]}">${esc((c.nombre || c.usuario).replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || '?')}</div>`;
}
export function toast(m) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = m;
  $movil.appendChild(t); setTimeout(() => t.remove(), 2400);
}

export const cont = () => document.getElementById('main');

/* ---------- iconos de las apps (dibujados aquí, propios) ---------- */
export const ICONOS = {
  hilo: `<svg viewBox="0 0 60 60"><defs><linearGradient id="gh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6aa6"/><stop offset="1" stop-color="#d4145a"/></linearGradient></defs><rect width="60" height="60" fill="url(#gh)"/><path d="M30 13c-10.5 0-19 7-19 15.6 0 4.6 2.4 8.7 6.3 11.6l-1.6 6.6 7.4-3.9c2.2.7 4.5 1 6.9 1 10.5 0 19-7 19-15.3S40.5 13 30 13z" fill="#fff"/><circle cx="22" cy="28.6" r="2.6" fill="#d4145a"/><circle cx="30" cy="28.6" r="2.6" fill="#d4145a"/><circle cx="38" cy="28.6" r="2.6" fill="#d4145a"/></svg>`,
  vox: `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#0a0a0c"/><circle cx="30" cy="30" r="23" fill="#ff3d8b" opacity=".12"/><path d="M14 38c4-1 8-4 11-8 2-5 6-9 12-9 3 0 5 1 7 3l6 1-5 3c0 7-4 13-11 16-5 2-11 2-16 0l4-2c-3 0-6-1-8-4z" fill="#f2f2f2"/><circle cx="38.5" cy="26" r="2" fill="#ff3d8b"/><path d="M25 44l-3 6M30 45l-1 6" stroke="#f2f2f2" stroke-width="2" stroke-linecap="round"/></svg>`,
  lumen: `<svg viewBox="0 0 60 60"><defs><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd36e"/><stop offset=".55" stop-color="#ff5f8f"/><stop offset="1" stop-color="#e0367a"/></linearGradient></defs><rect width="60" height="60" fill="url(#gl)"/><path d="M27 12c1.2 8.6 4.4 11.8 13 13-8.6 1.2-11.8 4.4-13 13-1.2-8.6-4.4-11.8-13-13 8.6-1.2 11.8-4.4 13-13z" fill="#fff"/><path d="M42 33c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5z" fill="#fff" opacity=".85"/></svg>`,
  nocturna: `<svg viewBox="0 0 60 60"><defs><radialGradient id="gn" cx=".3" cy=".25" r=".9"><stop offset="0" stop-color="#4a1458"/><stop offset="1" stop-color="#110316"/></radialGradient></defs><rect width="60" height="60" fill="url(#gn)"/><path d="M36 13a17 17 0 1 0 11 29.8A14 14 0 0 1 36 13z" fill="#ff3d8b"/><path d="M40.5 23.5c-1.6-1.6-4.2-1.3-5.2.6-1-1.9-3.6-2.2-5.2-.6-1.5 1.5-1.4 3.9.3 5.4l4.9 4.3 4.9-4.3c1.7-1.5 1.8-3.9.3-5.4z" fill="#fff"/><circle cx="18" cy="16" r="1.2" fill="#fff" opacity=".8"/><circle cx="46" cy="44" r="1" fill="#fff" opacity=".6"/></svg>`,
  agenda: () => { const d = new Date(); return `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#17131c"/><rect width="60" height="19" fill="#ff3d8b"/><text x="30" y="14" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="-apple-system,Helvetica,Arial" letter-spacing="1">${DIAS[d.getDay()].slice(0, 3).toUpperCase()}</text><text x="30" y="49" text-anchor="middle" font-size="27" font-weight="700" fill="#fff" font-family="-apple-system,Helvetica,Arial">${d.getDate()}</text></svg>`; },
  galeria: `<svg viewBox="0 0 60 60"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b1f5c"/><stop offset="1" stop-color="#140a20"/></linearGradient></defs><rect width="60" height="60" fill="url(#gg)"/><g transform="rotate(-12 30 30)"><rect x="13" y="14" width="26" height="30" rx="2" fill="#e9e2f0"/><rect x="16" y="17" width="20" height="18" fill="#7a2cff"/></g><g transform="rotate(9 30 30)"><rect x="21" y="16" width="26" height="30" rx="2" fill="#fff"/><rect x="24" y="19" width="20" height="18" fill="#ff3d8b"/><circle cx="39" cy="24" r="2.6" fill="#ffd36e"/><path d="M24 37l7-8 5 5 3-3 5 6z" fill="#7a0f3c" opacity=".7"/></g></svg>`,
  sonar: `<svg viewBox="0 0 60 60"><defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262236"/><stop offset="1" stop-color="#0c0a12"/></linearGradient></defs><rect width="60" height="60" fill="url(#gs)"/>${[[14, 14], [20, 24], [26, 32], [32, 20], [38, 28], [44, 12]].map(([x, h]) => `<rect x="${x - 2}" y="${30 - h / 2}" width="4" height="${h}" rx="2" fill="#ff3d8b"/>`).join('')}</svg>`,
  medidor: `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#1c1c1f"/><path d="M14 38a16 16 0 1 1 32 0" fill="none" stroke="#3a3a40" stroke-width="5" stroke-linecap="round"/><path d="M14 38a16 16 0 0 1 22-14.8" fill="none" stroke="#7cd992" stroke-width="5" stroke-linecap="round"/><path d="M30 38l9-11" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="38" r="3.2" fill="#fff"/><text x="30" y="51" text-anchor="middle" font-size="7" font-weight="700" fill="#888" font-family="-apple-system,Helvetica,Arial">TOKENS</text></svg>`,
  ajustes: `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#1c1820"/><g transform="translate(30 30)" fill="#ff3d8b">${Array.from({ length: 8 }, (_, i) => `<rect x="-3.4" y="-19" width="6.8" height="9" rx="2" transform="rotate(${i * 45})"/>`).join('')}<circle r="13"/></g><circle cx="30" cy="30" r="5.5" fill="#1c1820"/></svg>`,
};
/* si Shiro ya generó el icono con GPT, se pone encima del dibujado; si no, se queda el dibujado */
export const ICONO_URL = id => `https://wtxiqvzercgharibvubw.supabase.co/storage/v1/object/public/publico/iconos/${id}.png`;
(() => { const im = new Image(); im.onload = () => document.querySelector('link[rel=apple-touch-icon]').href = im.src; im.src = ICONO_URL('aquelarre'); })();
export const APPS = [
  { id: 'hilo', nombre: 'Guasa' }, { id: 'vox', nombre: 'Raven' }, { id: 'nocturna', nombre: 'Nocturna' },
  { id: 'sonar', nombre: 'Sonar' }, { id: 'medidor', nombre: 'Medidor' }, { id: 'ajustes', nombre: 'Ajustes' },
];
export const DOCK = ['hilo', 'vox', 'nocturna', 'sonar'];
export const icono = (id, badge = 0) => { const a = APPS.find(x => x.id === id); const ic = typeof ICONOS[id] === 'function' ? ICONOS[id]() : ICONOS[id];
  return `<a class="ic" href="#/${id}" data-app="${id}"><div class="cara">${ic}<img src="${ICONO_URL(id)}" alt="" onload="this.classList.add('ok')" onerror="this.remove()"></div><span class="nom">${a.nombre}</span>${badge ? `<span class="badge">${badge}</span>` : ''}</a>`; };

/* ---------- reloj ---------- */
export function reloj() {
  const d = new Date(), h = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  const e = document.getElementById('relojE'); if (e) e.textContent = h.replace(/^0/, '');
  const b = document.getElementById('relojB'); if (b) b.textContent = h;
}
setInterval(reloj, 15000); reloj();

export function encuesta(p) {
  const e = p.encuesta; if (!e?.opciones) return '';
  const votos = e.votos || e.opciones.map(() => 0), total = votos.reduce((a, b) => a + b, 0);
  const cerrada = e.cierra && new Date(e.cierra) < new Date();
  const votada = e.voto_alberto != null || cerrada;
  const max = Math.max(...votos);
  return `<div class="enc">${e.opciones.map((o, i) => votada
    ? `<div class="op ${votos[i] === max ? 'win' : ''}"><i class="b" style="width:${total ? votos[i] / total * 100 : 0}%"></i><span>${esc(o)}${e.voto_alberto === i ? ' ✓' : ''}</span><span>${total ? Math.round(votos[i] / total * 100) : 0}%</span></div>`
    : `<button class="op votar" data-votar="${p.id}" data-i="${i}">${esc(o)}</button>`).join('')}
    <div class="pie">${num(total)} votos · ${cerrada ? 'Resultados finales' : e.cierra ? 'Quedan ' + quedan(e.cierra) : 'Encuesta'}</div></div>`;
}
export function htmlPost(p, todos, { detalle = false } = {}) {
  let rtDe = '', base = p;
  if (p.repost_de && !p.cita) {
    rtDe = `<div class="rt">${svg('rp')}${esc(cuenta(p.cuenta_id)?.nombre || '')} ha reposteado</div>`;
    base = todos.get(p.repost_de); if (!base) return '';
  }
  const c = cuenta(base.cuenta_id) || { nombre: '?', usuario: '?' };
  const citada = base.cita && base.repost_de && todos.get(base.repost_de);
  const img = base.imagen_url && S.urls.get(base.imagen_url);
  const lkOn = S.likes.has(base.id), rpOn = S.mios.has(base.id);
  const nL = base.n_likes - base.likes_sim + crece(base.likes_sim, base.creado, 3);
  const nR = base.n_reposts - base.reposts_sim + crece(base.reposts_sim, base.creado, 4);
  const nV = crece(base.vistas_sim, base.creado, 5);
  const cuerpo = `
    ${base.texto ? `<div class="tx">${texto(base.texto, detalle)}</div>` : ''}
    ${img ? `<div class="media"><img src="${esc(img)}" alt="" loading="lazy" decoding="async"></div>` : ''}
    ${encuesta(base)}
    ${citada ? `<div class="cita" data-ir="${citada.id}"><div class="cab">${avatar(cuenta(citada.cuenta_id))}<span class="n">${esc(cuenta(citada.cuenta_id)?.nombre)}</span><span class="u">@${esc(cuenta(citada.cuenta_id)?.usuario)}</span><span class="t">· ${hace(citada.creado)}</span></div><div class="tx">${texto(citada.texto || '')}</div></div>` : ''}`;
  const acciones = `<div class="acc">
      <button data-ir="${base.id}">${svg('resp')}<span>${nResp(base) ? num(nResp(base)) : ''}</span></button>
      <button class="rp ${rpOn ? 'on' : ''}" data-rp="${base.id}">${svg('rp')}<span>${nR ? num(nR) : ''}</span></button>
      <button class="lk ${lkOn ? 'on' : ''}" data-lk="${base.id}">${svg(lkOn ? 'lkOn' : 'lk')}<span>${nL ? num(nL) : ''}</span></button>
      <button data-nada="1">${svg('vistas')}<span>${nV ? num(nV) : ''}</span></button>
    </div>`;
  if (detalle) {
    return `<div class="det" style="position:relative;padding:12px 16px 0;border-bottom:1px solid var(--line)">
      <a class="cab" href="${R}/u/${esc(c.usuario)}" style="gap:10px">${avatar(c)}<div style="min-width:0"><div class="cab"><span class="n">${esc(c.nombre)}</span>${verif(c)}</div><div class="cab"><span class="u">@${esc(c.usuario)}</span></div></div></a>
      ${esMio(base) ? `<button class="masop" data-mas="${base.id}" aria-label="Opciones">⋯</button>` : ''}
      ${cuerpo}
      <div class="meta">${fechaLarga(base.creado)} · <b style="color:var(--tx)">${num(nV)}</b> visualizaciones</div>
      <div class="cifras"><span><b>${num(nR)}</b> reposts</span><span><b>${num(nL)}</b> me gusta</span></div>
      ${acciones}</div>`;
  }
  return `${rtDe}<article class="post" data-ir="${base.id}">
    <a href="${R}/u/${esc(c.usuario)}">${avatar(c)}</a>
    <div class="cuerpo">
      <div class="cab"><span class="n">${esc(c.nombre)}</span>${verif(c)}<span class="u">@${esc(c.usuario)}</span><span class="t">· ${hace(base.creado)}</span></div>
      ${cuerpo}${acciones}
    </div></article>`;
}

export const esMio = p => !!p && Object.values(S.yo).some(y => y && y.id === p.cuenta_id);

/* ---------- Directo ---------- */
export function bannerDirecto(ev) {
  const pid = postDirecto(ev);
  return `<a class="directo" href="${pid ? R + '/p/' + pid : R + '/u/' + esc(ev.usuario)}"><i class="vivo"></i><div class="cuerpo"><b>${esc(ev.quien)} está en directo</b><span>${esc(ev.que)} · ${num(espectadores(ev))} viendo</span></div>${svg('chev')}</a>`;
}

/* ---------- Nocturna (solo Valeria; dinero de mentira) ---------- */
export const eur = n => (Number(n) || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
export const CANDADO = '<svg viewBox="0 0 24 24"><path d="M12 1.5a5 5 0 0 0-5 5V9H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6.5a5 5 0 0 0-5-5zm-3 5a3 3 0 1 1 6 0V9H9V6.5zm3 7a2 2 0 0 1 1 3.73V19h-2v-1.77A2 2 0 0 1 12 13.5z"/></svg>';

export function mediaNoc(p, N) {
  const img = p.imagen_url && S.urls.get(p.imagen_url);
  // Niveles de suscripción (como Fansly): nivel_minimo 0 = seguidores gratis; 1-4 = ese nivel o más. El PPV se paga aparte, salvo desde el nivel 3.
  const nm = +p.nivel_minimo || 0, nv = N.nivel ?? (N.sus ? 1 : 0);
  const visible = p.de_pago ? (N.desP.has(p.id) || nv >= 3) : nm === 0 ? (!!N.sus || !!N.sigue) : nv >= nm;
  if (visible) {
    if (img) return `<img class="nocimg" src="${esc(img)}" alt="" loading="lazy">`;
    if (p.media_n || p.oculto || p.de_pago) return `<div class="noimg"><span>${p.media_n ? p.media_n + ' fotos · ' : ''}pendientes de hoja aprobada</span>${p.oculto ? `<p>${esc(p.oculto)}</p>` : ''}</div>`;
    return '';
  }
  if (!p.de_pago && !img && !p.media_n) return '';
  return `<div class="bloq" ${p.de_pago ? `data-desb="${p.id}"` : nm > 0 ? `data-sus="${nm}"` : 'data-sus="0"'}>${img ? `<img src="${esc(img)}" alt="">` : '<div class="manchas"></div>'}
    <div class="candado">${CANDADO}<b>${p.de_pago ? 'Desbloquear · ' + eur(p.precio) : nm > 0 ? `Nivel ${nm}${(N.niveles || []).find(x => x.numero === nm) ? ' · ' + esc(N.niveles.find(x => x.numero === nm).nombre) : ''}` : 'Síguela gratis para verlo'}</b>${p.media_n ? `<span>${p.media_n} fotos</span>` : ''}</div></div>`;
}
