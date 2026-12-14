import { lsS } from './acceso.js';
import { redactar } from './raven-acciones.js';
import { S, cuando, cuenta, enDirecto, espectadores, postDirecto, proximos, saldoNoc, sb } from './raven-datos.js';
import { $app, $movil, APPS, R, avatar, esc, eur, hace, num, svg, verif } from './raven-html.js';
import { ruta } from './raven-vistas.js';

async function origenNativo() {
  const origen = location.ancestorOrigins?.[0];
  if (!origen || window.parent === window) return null;
  if (location.hostname === '127.0.0.1') return ['http://127.0.0.1:18764', 'http://localhost:18764'].includes(origen) ? origen : null;
  const huella = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(origen));
  return btoa(String.fromCharCode(...new Uint8Array(huella))) === 'fcqgGzZYe926y4ygFQZ9YtTbpGDChiTK0EE2LGTR+Xw=' ? origen : null;
}
const padre = await origenNativo();
const alPadre = mensaje => { if (padre) window.parent.postMessage(mensaje, padre); };
const delPadre = evento => padre && evento.source === window.parent && evento.origin === padre;

export function vigilarSesion() {
  let ultimo = '';
  sb.auth.onAuthStateChange((ev, s) => {
    if ((ev === 'SIGNED_IN' || ev === 'TOKEN_REFRESHED') && s?.refresh_token) {
      if (s.refresh_token === ultimo) return;
      ultimo = s.refresh_token; alPadre({ raven: 'guardar', refresh_token: s.refresh_token, correo: s.user?.email || '' });
    } else if (ev === 'SIGNED_OUT') { ultimo = ''; alPadre({ raven: 'borrar' }); }
  });
}
export function sesionEscritorio(espera = 4000) {
  if (!padre) return Promise.resolve('sin-sesion');
  return new Promise(res => {
    let hecho = false;
    const fin = async d => {
      if (hecho) return; hecho = true; removeEventListener('message', oir);
      if (d?.correo) lsS('aq-correo', d.correo);
      if (!d?.refresh_token) return res('sin-sesion');
      let resultado;
      try { resultado = await sb.auth.refreshSession({ refresh_token: d.refresh_token }); }
      catch { return res('sin-red'); }
      const { data, error } = resultado;
      if (!error && data?.session) return res('renovada');
      if ([400, 401, 403].includes(error?.status)) alPadre({ raven: 'borrar' });
      res('caducada');
    };
    const oir = e => { if (delPadre(e) && e.data?.raven === 'sesion') fin(e.data); };
    addEventListener('message', oir);
    alPadre({ raven: 'listo' });
    setTimeout(() => fin(null), espera);
  });
}

let $nav = null, $ctx = null, seq = 0, salir = 0;
const nombre = id => esc(APPS.find(a => a.id === id)?.nombre || id);

export function montarEscritorio() {
  if ($nav) return pintarEscritorio();
  $nav = document.createElement('aside'); $nav.id = 'escNav'; $nav.setAttribute('aria-label', 'Navegación');
  $ctx = document.createElement('aside'); $ctx.id = 'escCtx'; $ctx.setAttribute('aria-label', 'Contexto');
  $movil.before($nav); $movil.after($ctx);
  $nav.addEventListener('click', async e => {
    const p = e.target.closest('[data-p]');
    if (p) { e.preventDefault(); S.pestana = p.dataset.p; S.limite = 40; if (location.hash === R) ruta(); else location.hash = R; pintarNav(); return; }
    if (e.target.closest('#escPub')) return redactar({ alAcabar: () => ruta() });
    const sal = e.target.closest('#escSalir');
    if (sal) {
      if (Date.now() - salir > 4000) { salir = Date.now(); sal.textContent = '¿Seguro?'; setTimeout(() => { if (sal.isConnected) sal.textContent = 'Salir'; }, 4000); return; }
      await sb.auth.signOut();
    }
  });
  $app.addEventListener('click', e => { if (e.target.closest('[data-p]')) setTimeout(pintarNav, 0); });
  addEventListener('hashchange', pintarEscritorio);
  setInterval(() => { if (!document.hidden) pintarCtx(); }, 60e3);
  pintarEscritorio();
}
export function pintarEscritorio() { pintarNav(); pintarCtx(); }

function pintarNav() {
  if (!$nav) return;
  const h = location.hash || R, noc = h.startsWith('#/nocturna'), yo = S.yo.x, enInicio = h === R || h === R + '/';
  const it = (href, ico, txt, on, badge = 0, extra = '') => `<a href="${href}" class="${on ? 'on' : ''}" title="${txt}" ${extra}>${svg(ico)}<span>${txt}</span>${badge ? `<b class="bd">${badge}</b>` : ''}</a>`;
  const items = noc
    ? it('#/nocturna', 'casa', 'Descubrir', h === '#/nocturna' || h.startsWith('#/nocturna/c/'))
      + it('#/nocturna/ranking', 'corona', 'Ranking', h === '#/nocturna/ranking' || h === '#/nocturna/fotos')
      + it('#/nocturna/md', 'sobre', 'Mensajes', h.startsWith('#/nocturna/md'), S.noLeidosOf || 0)
      + it('#/nocturna/monedero', 'cartera', 'Monedero', h === '#/nocturna/monedero')
    : it(R, 'casa', 'Para ti', enInicio && S.pestana !== 'siguiendo', 0, 'data-p="parati"')
      + it(R, 'vistas', 'Siguiendo', enInicio && S.pestana === 'siguiendo', 0, 'data-p="siguiendo"')
      + it(R + '/md', 'sobre', 'Mensajes', h.startsWith(R + '/md'), S.noLeidos || 0)
      + (yo ? it(R + '/u/' + esc(yo.usuario), 'persona', 'Perfil', h === R + '/u/' + yo.usuario) : '');
  $nav.innerHTML = `
    <div class="marca"><i></i><span>Akelarre</span></div>
    <div class="seg" role="tablist">
      <a href="#/vox" role="tab" aria-selected="${!noc}" class="${noc ? '' : 'on'}">${nombre('vox')}</a>
      <a href="#/nocturna" role="tab" aria-selected="${noc}" class="${noc ? 'on' : ''}">${nombre('nocturna')}</a>
    </div>
    <nav class="items">${items}</nav>
    ${!noc && yo ? `<button class="pub" id="escPub" title="Publicar">${svg('pluma')}<span>Publicar</span></button>` : ''}
    <div class="pie">${yo ? `${avatar(yo)}<div class="quien"><b>${esc(yo.nombre)}</b><span>@${esc(yo.usuario)}</span></div>` : ''}
      <button class="salir" id="escSalir" title="Cerrar la sesión guardada en este equipo">Salir</button></div>`;
}

const tarjetaCuenta = c => `<section class="tarjeta autor">
  <div class="fila">${avatar(c)}<div class="quien"><b>${esc(c.nombre)}${verif(c)}</b><span>@${esc(c.usuario)}</span></div></div>
  ${c.bio ? `<p>${esc(c.bio)}</p>` : ''}
  <div class="cif"><b>${num(c.seguidores)}</b> seguidores</div>
  <a class="btn borde" href="${R}/u/${esc(c.usuario)}">Ver perfil</a></section>`;

function agendaHtml() {
  const vivo = enDirecto(), prox = proximos(3).filter(e => !vivo || e.usuario !== vivo.usuario || e.k > 0);
  const pd = vivo && postDirecto(vivo);
  return `<section class="tarjeta"><h3>${vivo ? '<i class="vivo"></i>En directo' : 'Próximos directos'}</h3>
    ${vivo ? `<a class="ev" href="${pd ? R + '/p/' + pd : R + '/u/' + esc(vivo.usuario)}"><b style="color:${vivo.c}">${esc(vivo.quien)}</b><span>${esc(vivo.que)} · ${num(espectadores(vivo))} viendo</span></a>` : ''}
    ${prox.map(e => `<a class="ev" href="${R}/u/${esc(e.usuario)}"><b style="color:${e.c}">${esc(e.quien)}</b><span>${cuando(e)} · ${e.hora} · ${esc(e.que)}</span></a>`).join('') || (vivo ? '' : '<div class="nada">Nada esta semana</div>')}</section>`;
}

async function loQueSeMueve() {
  const her = [...S.cuentas.values()].filter(c => c.tipo === 'hermana' && c.plataforma === 'x').map(c => c.id);
  if (!her.length) return '';
  const { data } = await sb.from('posts').select('id,cuenta_id,texto,creado').in('cuenta_id', her).is('repost_de', null).not('texto', 'is', null).order('creado', { ascending: false }).limit(4);
  return `<section class="tarjeta"><h3>Lo que se mueve</h3>${(data || []).map(p => { const c = cuenta(p.cuenta_id);
    return `<a class="mini" href="${R}/p/${p.id}">${avatar(c)}<div class="cuerpo"><div class="cab"><b>${esc(c?.nombre || '?')}</b><span>· ${hace(p.creado)}</span></div><div class="tx">${esc(p.texto)}</div></div></a>`; }).join('') || '<div class="nada">Todavía nada</div>'}</section>`;
}

async function pintarCtx() {
  if (!$ctx) return;
  const n = ++seq, h = location.hash || R, noc = h.startsWith('#/nocturna'), partes = [];
  try {
    let m;
    if ((m = h.match(/^#\/vox\/p\/(\d+)/))) {
      const { data } = await sb.from('posts').select('cuenta_id').eq('id', +m[1]).maybeSingle();
      const c = data && cuenta(data.cuenta_id); if (c) partes.push(tarjetaCuenta(c));
    }
    if ((m = h.match(/^#\/nocturna\/(?:c|md)\/([^/]+)/))) {
      const c = [...S.cuentas.values()].find(x => x.plataforma === 'of' && x.usuario === decodeURIComponent(m[1]));
      if (c) partes.push(tarjetaCuenta(c).replace(`href="${R}/u/${esc(c.usuario)}"`, `href="#/nocturna/c/${esc(c.usuario)}"`));
    }
    if (noc) { const { saldo } = await saldoNoc(); partes.push(`<section class="tarjeta"><h3>Monedero</h3><div class="saldo">${eur(saldo)}</div><a class="btn borde" href="#/nocturna/monedero">Movimientos</a></section>`); }
    partes.push(agendaHtml());
    if (!noc) partes.push(await loQueSeMueve());
  } catch (e) { console.warn(e); }
  if (n === seq) $ctx.innerHTML = partes.join('');
}
