/* bloqueo con código de 4 cifras y lo que se recuerda (lsG/lsS) */
import { arrancar } from './app.js';
import { sb } from './raven-datos.js';
import { $app, $home, $movil, DIAS, esc, reloj } from './raven-html.js';
import { modo } from './raven-vistas.js';

/* ---------- bloqueo con código de 4 cifras ---------- */
export const PIN_PRE = 'aquelarre-pin-';
export async function hashPin(pin, uid) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('aq|' + uid + '|' + pin)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
// patch-claude-10: lo que hay que recordar (el correo) se guarda también en una cookie de un año, por si el navegador vacía localStorage
export const ckG = k => { const m = document.cookie.match(new RegExp('(?:^|; )' + k + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : null; };
export const lsG = k => { let v = null; try { v = localStorage.getItem(k); } catch { } return v ?? (k === 'aq-correo' ? ckG(k) : null); };
export const lsS = (k, v) => { try { localStorage.setItem(k, v); } catch { } if (k === 'aq-correo') document.cookie = `${k}=${encodeURIComponent(v)}; max-age=31536000; path=/; SameSite=Strict; Secure`; };
try { navigator.storage?.persist?.(); } catch { }

export function pantallaBloqueo(error = '', soloSalir = false, local = null) {
  if (!local) { $home.innerHTML = ''; $app.classList.add('oculta'); }
  const d = new Date();
  const b = document.createElement('div'); b.className = 'bloqueo';
  const correo = lsG('aq-correo') || '';
  b.innerHTML = `<div class="fecha">${DIAS[d.getDay()].replace(/^./, c => c.toUpperCase())}, ${d.getDate()} de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getMonth()]}</div>
    <div class="hora chica" id="relojB"></div>
    <div class="caja">${soloSalir ? `<div class="err">${esc(error)}</div><button class="btn borde" id="fuera">Salir</button>` : `
      <div class="pinT" id="pt">Introduce tu código</div>
      ${!local ? `<div class="campo" id="cEm" hidden><label>Correo (solo para recuperar)</label><input id="em" type="email" autocomplete="username" inputmode="email" value="${esc(correo)}"></div>` : ''}
      <div class="pdots" id="pd"><i></i><i></i><i></i><i></i></div>
      <div class="err" id="er" style="text-align:center">${esc(error)}</div>
      <div class="tecl">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button class="nada"></button><button data-n="0">0</button><button class="bor" data-b="1">⌫</button></div>
      <div class="pinL">${local ? '<button id="otro">Salir</button>' : '<button id="otro">Crear código nuevo</button><button id="conEm">Entrar con correo</button>'}</div>
`}
    </div>`;
  $movil.appendChild(b); reloj();
  if (soloSalir) { b.querySelector('#fuera').onclick = async () => { await sb.auth.signOut(); location.reload(); }; return; }
  // 12/12: despierta la función «entrar» mientras se teclea (un cuerpo vacío responde «formato» al momento y no cuenta como intento)
  if (!local) sb.functions.invoke('entrar', { body: {} }).catch(() => {});
  let modo = local ? 'local' : 'entrar', pin = '', primero = '', fallos = 0, ocupado = false;
  const $pt = b.querySelector('#pt'), $pd = b.querySelector('#pd'), er = m => b.querySelector('#er').textContent = m;
  const em = () => (b.querySelector('#em')?.value || correo).trim();
  const puntos = () => [...$pd.children].forEach((i, k) => i.classList.toggle('on', k < pin.length));
  const mal = m => { er(m); pin = ''; puntos(); $pd.classList.remove('temblor'); void $pd.offsetWidth; $pd.classList.add('temblor'); if (navigator.vibrate) navigator.vibrate(120); };
  const titulo = { entrar: 'Introduce tu código', local: 'Introduce tu código', crear1: 'Elige un código de 4 cifras', crear2: 'Repítelo' };
  const pon = m => { modo = m; $pt.textContent = titulo[m]; pin = ''; puntos(); };
  const cerrar = () => { b.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => { b.remove(); document.removeEventListener('keydown', tecla); }; };
  const verCorreo = () => { const c = b.querySelector('#cEm'); if (c) c.hidden = false; };
  // patch-claude-10: se entra solo con el código (edge function «entrar», bloqueo de 15 min tras 5 fallos). El correo queda escondido, solo para recuperar.
  const entrarCodigo = async p => {
    const { data, error } = await sb.functions.invoke('entrar', { body: { codigo: p } });
    if (!error && data?.access_token) {
      const r = await sb.auth.setSession({ access_token: data.access_token, refresh_token: data.refresh_token });
      if (r.error) return mal(r.error.message);
      lsS('aq-pin-h', await hashPin(p, r.data.user.id)); sessionStorage.setItem('aq-ok', '1');
      cerrar(); location.hash = '#/'; arrancar(); return;
    }
    let j = {}; try { j = await error?.context?.json(); } catch { }
    if (j?.error === 'bloqueado') return mal('Demasiados intentos. Espera 15 minutos');
    if (j?.error === 'codigo') return mal('Código incorrecto');
    if (em()) return entrarCorreo(p);  // la función no responde: se prueba con el correo recordado
    verCorreo(); pin = ''; puntos(); er('Ahora no se puede entrar solo con el código: pon tu correo');
  };
  const entrar = async p => (b.querySelector('#cEm')?.hidden === false && em()) ? entrarCorreo(p) : entrarCodigo(p);
  const entrarCorreo = async p => {
    if (!em()) { verCorreo(); pin = ''; puntos(); return er('Pon tu correo'); }
    const { data, error } = await sb.auth.signInWithPassword({ email: em(), password: PIN_PRE + p });
    if (error) return mal(error.message === 'Invalid login credentials' ? 'Código incorrecto' : error.message);
    lsS('aq-correo', em()); lsS('aq-pin-h', await hashPin(p, data.user.id)); sessionStorage.setItem('aq-ok', '1');
    cerrar(); location.hash = '#/'; arrancar();
  };
  const listo = async () => {
    const p = pin; ocupado = true;
    try {
      if (modo === 'entrar') await entrar(p);
      else if (modo === 'crear1') { primero = p; pon('crear2'); }
      else if (modo === 'crear2') {
        if (p !== primero) { pon('crear1'); return mal('No coinciden, otra vez'); }
        if (!em()) { verCorreo(); pon('crear1'); return er('Pon tu correo'); }
        const { data, error } = await sb.rpc('poner_codigo', { correo: em(), codigo: p });
        if (error) { pon('entrar'); return mal(error.message); }
        if (data !== 'ok') { pon('entrar'); return mal('Cambiar el código está cerrado. Pídeselo a Claude.'); }
        pon('entrar'); await entrarCorreo(p);
      } else if (modo === 'local') {
        const { data: { session } } = await sb.auth.getSession();
        if (session && await hashPin(p, session.user.id) === lsG('aq-pin-h')) { sessionStorage.setItem('aq-ok', '1'); cerrar(); local(); }
        else if (++fallos >= 5) { await sb.auth.signOut(); location.reload(); }
        else mal('Código incorrecto');
      }
    } finally { ocupado = false; }
  };
  const pulsa = n => { if (ocupado) return; er(''); if (n === 'b') pin = pin.slice(0, -1); else if (pin.length < 4) pin += n; puntos(); if (pin.length === 4) setTimeout(listo, 120); };
  b.querySelectorAll('.tecl button[data-n]').forEach(x => x.onclick = () => pulsa(x.dataset.n));
  b.querySelector('.tecl .bor').onclick = () => pulsa('b');
  const tecla = e => { if (e.target.tagName === 'INPUT') return; if (/^[0-9]$/.test(e.key)) pulsa(e.key); else if (e.key === 'Backspace') pulsa('b'); };
  document.addEventListener('keydown', tecla);
  const ce = b.querySelector('#conEm'); if (ce) ce.onclick = () => { verCorreo(); ce.remove(); b.querySelector('#em')?.focus(); };
  b.querySelector('#otro').onclick = async () => { if (local) { await sb.auth.signOut(); location.reload(); } else { er(''); pon(modo === 'entrar' ? 'crear1' : 'entrar'); b.querySelector('#otro').textContent = modo === 'entrar' ? 'Crear código nuevo' : 'Ya tengo código'; } };
}
export const bloqueoLocal = () => new Promise(res => pantallaBloqueo('', false, res));
export let ocultoDesde = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { ocultoDesde = Date.now(); return; }
  if (ocultoDesde && Date.now() - ocultoDesde > 5 * 60e3 && lsG('aq-pin-h') && !document.querySelector('.bloqueo')) bloqueoLocal();
});
