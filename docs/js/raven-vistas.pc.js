/* marco de las apps, rutas, inicio del móvil y vistas de Raven (Vox) */
import { splash, vistaAgenda, vistaAjustes, vistaConsumo, vistaGaleria, vistaHilo, vistaHiloChat } from './apps-vistas.js';
import { vistaMonedero, vistaNocChats, vistaNocDescubrir, vistaNocMD, vistaNocRanking, vistaNocTopFotos, vistaNocturna } from './nocturna-vistas.js';
import { activarAvisos, aligerar, editarPerfil, enganchar, estadoAvisos, hoja, propina, redactar } from './raven-acciones.js';
import { S, archivados, archivar, cargarCuentas, cargarMio, crece, cuando, cuenta, enDirecto, espectadores, firmar, nResp, postDirecto, proximos, sb, traerPosts } from './raven-datos.js';
import { $app, $home, $movil, APPS, DOCK, R, avatar, bannerDirecto, cont, esc, hace, htmlPost, icono, num, svg, texto, toast, verif } from './raven-html.js';

/* ---------- modo: marco de móvil en el ordenador, pantalla completa en el móvil ---------- */
export const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
export function modo() {
  if (document.body.classList.contains('escritorio')) return;
  const pantalla = standalone || innerWidth < 520;
  document.body.className = (pantalla ? 'pantalla' : 'marco') + (standalone ? ' standalone' : '');
  if (!pantalla) $movil.style.setProperty('--escala', Math.min(1, (innerHeight - 40) / 852, (innerWidth - 40) / 393));
}
export function iniciarMarco() {
  modo(); addEventListener('resize', modo);
  $home.addEventListener('click', e => { const a = e.target.closest('[data-app]'); if (a) S.origen = (a.querySelector('.cara') || a).getBoundingClientRect(); });
}

/* ---------- pantalla de inicio ---------- */
export async function pintarHome() {
  const prox = proximos(3), vivo = enDirecto(), luego = vivo && prox.find(e => e.usuario !== vivo.usuario);
  if (!vivo) prox.length = Math.min(prox.length, 2);
  const badges = { vox: S.noLeidos, nocturna: S.noLeidosOf || 0 };
  $home.innerHTML = `
    <div class="widgets">
      <a class="wg" href="${vivo && postDirecto(vivo) ? R + '/p/' + postDirecto(vivo) : R + '/u/' + (vivo || prox[0] || { usuario: 'veenoir' }).usuario}" data-app="vox">${vivo ? `<span class="et"><i class="vivo"></i>En directo</span><div class="ev"><b style="color:${vivo.c}">${vivo.quien}</b><span>${vivo.que}</span><span>${num(espectadores(vivo))} viendo</span></div>` : '<span class="et">Próximo</span>'}
        ${vivo ? (luego ? `<div class="ev"><span>Luego: ${luego.quien} · ${cuando(luego)}</span></div>` : '') : (prox.map(e => `<div class="ev"><b style="color:${e.c}">${e.quien}</b><span>${cuando(e)} · ${e.hora}</span></div>`).join('') || '<div class="ev"><span>Nada esta semana</span></div>')}</a>
      <a class="wg" href="#/vox" data-app="vox" id="wgVox"><span class="et">${esc(APPS.find(a => a.id === 'vox').nombre)}</span><div class="ev"><span>Cargando…</span></div></a>
    </div>
    <div class="grid">${APPS.filter(a => !DOCK.includes(a.id)).map(a => icono(a.id, badges[a.id])).join('')}</div>
    <div class="puntos"><i class="on"></i></div>
    <div class="dock">${DOCK.map(id => icono(id, badges[id])).join('')}</div>`;
  // patch-claude-10: si está instalada y los avisos no están activados, se ofrece activarlos (sin suscripción no llega ningún aviso)
  if (standalone) estadoAvisos().then(av => {
    if (av !== 'off' || document.getElementById('pideAvisos')) return;
    const b = document.createElement('button'); b.id = 'pideAvisos'; b.className = 'btn azul';
    b.style.cssText = 'display:block;margin:10px auto 0;font-size:14px';
    b.textContent = '🔔 Activar avisos (MD, menciones y respuestas)';
    b.onclick = async () => { await activarAvisos(); b.remove(); };
    $home.querySelector('.widgets')?.after(b);
  }).catch(() => {});
  // widget con lo último de las hermanas
  try {
    const her = [...S.cuentas.values()].filter(c => c.tipo === 'hermana' && c.plataforma === 'x').map(c => c.id);
    if (her.length) {
      const { data } = await sb.from('posts').select('id,cuenta_id,texto,creado').in('cuenta_id', her).is('repost_de', null).not('texto', 'is', null).order('creado', { ascending: false }).limit(1);
      const p = data?.[0], w = document.getElementById('wgVox');
      if (p && w) { const c = cuenta(p.cuenta_id); w.setAttribute('href', R + '/p/' + p.id); w.innerHTML = `<span class="et">${esc(APPS.find(a => a.id === 'vox').nombre)}</span><div class="post">${avatar(c)}<div class="cuerpo"><div class="cab"><span class="n" style="font-size:13px">${esc(c.nombre)}</span><span class="t" style="font-size:12px">· ${hace(p.creado)}</span></div><div class="tx">${esc(p.texto)}</div></div></div>`; }
    }
  } catch (e) { console.warn(e); }
}

/* ---------- fondo del inicio: carrusel con fotos de ellas (12/12) ----------
   Fotos de los posts de las hermanas en Raven; cambia cada 14 s con fundido, solo con el inicio a la vista. Ajustes → «Fondo con fotos» lo apaga. */
export async function carruselFondo() {
  if (localStorage.getItem('aq-fondo') === 'off') return;
  const fondo = document.querySelector('#movil .fondo'); if (!fondo || fondo.querySelector('.fc')) return;
  const her = [...S.cuentas.values()].filter(c => c.tipo === 'hermana').map(c => c.id);
  if (!her.length) return;
  const { data } = await sb.from('posts').select('imagen_url').in('cuenta_id', her).not('imagen_url', 'is', null).order('creado', { ascending: false }).limit(30);
  const rutas = [...new Set((data || []).map(p => p.imagen_url))].slice(0, 12);
  if (rutas.length < 2) return;
  await firmar(rutas);
  const urls = rutas.map(r => S.urls.get(r)).filter(Boolean).sort(() => Math.random() - .5);
  const fc = document.createElement('div'); fc.className = 'fc';
  fc.innerHTML = '<img alt=""><img alt="">'; fondo.prepend(fc);
  const [a, b] = fc.querySelectorAll('img'); let i = 0, cara = a;
  const poner = () => { const otra = cara === a ? b : a; otra.onload = () => { otra.classList.add('on'); cara.classList.remove('on'); cara = otra; }; otra.src = urls[i++ % urls.length]; };
  poner();
  setInterval(() => { if (!document.hidden && !S.appAbierta && localStorage.getItem('aq-fondo') !== 'off') poner(); }, 14000);
}

/* ---------- abrir y cerrar apps ---------- */
export function abrirApp(id) {
  if (S.appAbierta === id) return;
  const nueva = !S.appAbierta;
  S.appAbierta = id;
  $app.classList.remove('oculta');
  $app.dataset.app = id;
  if (nueva && !document.body.classList.contains('escritorio')) {
    $home.classList.add('atras');
    const m = $movil.getBoundingClientRect(), o = S.origen;
    const k = m.width / 393;
    const ox = o ? (o.left + o.width / 2 - m.left) / k : 196, oy = o ? (o.top + o.height / 2 - m.top) / k : 700;
    $app.style.transformOrigin = `${ox}px ${oy}px`;
    $app.animate([{ transform: 'scale(.16)', opacity: 0, borderRadius: '60px' }, { transform: 'scale(1)', opacity: 1, borderRadius: getComputedStyle($movil).borderRadius }],
      { duration: 380, easing: 'cubic-bezier(.2,.9,.25,1)' });
  }
}
export function cerrarApp() {
  if (!S.appAbierta) return;
  S.appAbierta = null;
  $home.classList.remove('atras');
  pintarHome();
  const a = $app.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.16)', opacity: 0 }], { duration: 280, easing: 'cubic-bezier(.4,0,.6,1)' });
  a.onfinish = () => { if (!S.appAbierta) { $app.classList.add('oculta'); $app.innerHTML = ''; } };
}
export const aCasa = () => { location.hash = '#/'; };

/* marco de una app: cabecera + contenido + barra de abajo opcional */
export function marco(titulo, html, { atras = false, sub = '', extra = '', nav = null, clase = '', top = true } = {}) {
  $app.querySelectorAll('.modal').forEach(m => m.remove());
  const previo = document.getElementById('main');
  if (previo && S.hashMarco) S.scrollPos[S.hashMarco] = previo.scrollTop;  // al volver a esta vista (o al repintarla) se queda donde estabas
  $app.innerHTML = `
  ${top ? `<div class="top"><div class="fila">
    ${atras ? `<button class="atras" id="btAtras">${svg('atras')}</button>` : ''}
    <h1>${titulo}${sub ? `<div class="sub">${sub}</div>` : ''}</h1>${extra}
  </div></div>` : ''}
  <main id="main" class="cont ${clase} ${nav ? '' : 'sinnav'}">${html}</main>
  ${nav || ''}
  <button class="indicador" id="btCasa" aria-label="Inicio"><i></i></button>`;
  const at = document.getElementById('btAtras'); if (at) at.onclick = () => history.back();
  document.getElementById('btCasa').onclick = aCasa;
  S.hashMarco = location.hash;
  const y = S.scrollPos[location.hash];
  if (y > 0 && !/\/md\//.test(location.hash)) restaurarScroll(document.getElementById('main'), y);  // los chats van abajo del todo, como siempre
}
/* el contenido llega después (await): espera a que haya altura suficiente y deja el scroll donde estaba */
export function restaurarScroll(main, y) {
  if (!main) return;
  const listo = () => { if (!main.isConnected) return true; if (main.scrollHeight - main.clientHeight >= y - 2) { main.scrollTop = y; return true; } return false; };
  if (listo()) return;
  const mo = new MutationObserver(() => { if (listo()) mo.disconnect(); });
  mo.observe(main, { childList: true, subtree: true });
  setTimeout(() => { mo.disconnect(); if (main.isConnected && !listo()) main.scrollTop = y; }, 4000);
}

export async function ruta() {
  const h = decodeURIComponent(location.hash.replace(/^#/, '')) || '/';
  const [, app, ...resto] = h.split('/');
  if (document.body.classList.contains('escritorio') && app !== 'vox' && app !== 'nocturna') { location.replace('#/vox'); return; }
  if (!app) return cerrarApp();
  if (!APPS.some(a => a.id === app)) { location.hash = '#/'; return; }
  abrirApp(app);
  if (Date.now() - (S.cuentasT || 0) > 60e3) { try { await cargarCuentas(); } catch { } }  // cuentas nuevas creadas con la app abierta: sin esto salen como «?»
  try {
    const r = resto.join('/');
    switch (app) {
      case 'vox': {
        let m;
        if (!r) return vistaInicio();
        if ((m = r.match(/^p\/(\d+)$/))) return vistaPost(+m[1]);
        if ((m = r.match(/^u\/([^/]+)\/(seguidores|siguiendo)$/))) return vistaSeguir(m[1], m[2]);
        if ((m = r.match(/^u\/(.*)$/))) return vistaPerfil(m[1]);
        if (r === 'md') return vistaMD();
        if ((m = r.match(/^md\/(.+)$/))) return vistaChat(m[1]);
        return vistaInicio();
      }
      case 'medidor': return vistaConsumo();
      case 'hilo': return r ? vistaHiloChat(r) : vistaHilo();
      case 'agenda': return vistaAgenda();
      case 'ajustes': return vistaAjustes();
            case 'nocturna': { let m; if ((m = r.match(/^c\/(.+)$/))) return vistaNocturna(m[1]); if ((m = r.match(/^md\/(.+)$/))) return vistaNocMD(m[1]); if (r === 'md') return vistaNocChats(); if (r === 'monedero') return vistaMonedero(); if (r === 'ranking') return vistaNocRanking(); if (r === 'fotos') return vistaNocTopFotos(); return vistaNocDescubrir(); }
      case 'galeria': return vistaGaleria();
      case 'sonar': return splash('sonar', 'Sonar', 'Los covers y canciones de Yoruha, cuando Shiro empiece a sacarlos.');
    }
  } catch (e) {
    console.error(e);
    marco('Error', `<div class="vacio">${esc(e.message || e)}</div>`, { atras: true });
  }
}

/* ---------- Vox: la red tipo X ---------- */
export function navVox() {
  const h = location.hash, yo = S.yo.x?.usuario || '';
  const it = (r, ico, on, badge = '') => `<a href="${r}" class="${on ? 'on' : ''}">${svg(ico)}${badge}</a>`;
  return `<nav class="nav"><div class="in">
    ${it(R, 'llama', h === R)}
    ${it(R + '/md', 'sobre', h.startsWith(R + '/md'), S.noLeidos ? `<span class="punto">${S.noLeidos}</span>` : '')}
    ${it(R + '/u/' + yo, 'persona', h === R + '/u/' + yo)}
    ${it('#/', 'casa', false)}
  </div></nav>`;
}

export async function vistaInicio() {
  await cargarMio().catch(() => {}); // el aviso de MD sin leer se refresca cada vez que se pinta el inicio
  const titulo = esc(APPS.find(a => a.id === 'vox').nombre);
  marco(titulo, '<div class="cargando">Cargando…</div>', { nav: navVox(), extra: `<button class="casa" id="rec">${svg('recarga')}</button>` });
  document.getElementById('rec').onclick = () => { S.limite = 40; vistaInicio(); };
  const her = [...S.cuentas.values()].filter(c => c.tipo === 'hermana' && c.plataforma === 'x').map(c => c.id);
  const hace36 = new Date(Date.now() - 36 * 3600e3).toISOString();
  const siguiendo = S.pestana === 'siguiendo';
  const idsSigo = [...S.sigo, ...(S.yo.x ? [S.yo.x.id] : [])];
  let q = sb.from('v_posts2').select('*').eq('plataforma', 'x').order('creado', { ascending: false }).limit(S.limite);
  if (siguiendo) q = q.in('cuenta_id', idsSigo.length ? idsSigo : [0]);
  const [gral, suyas] = await Promise.all([
    traerPosts(q),
    her.length ? traerPosts(sb.from('v_posts2').select('*').in('cuenta_id', her).gt('creado', hace36).order('creado', { ascending: false }).limit(12)) : { lista: [], todos: new Map() },
  ]);
  const todos = new Map([...gral.todos, ...suyas.todos]);
  if (S.yo.x) S.mios = new Set(gral.lista.filter(p => p.cuenta_id === S.yo.x.id && p.repost_de && !p.cita).map(p => p.repost_de));
  const vistos = new Set(gral.lista.map(p => p.id));
  // las dos pestañas van por hora, de lo más nuevo a lo más viejo (lo que publicas tú sale arriba del todo)
  const peso = p => new Date(p.creado).getTime();
  const lista = (siguiendo ? gral.lista : [...gral.lista, ...suyas.lista.filter(p => !vistos.has(p.id))]).sort((a, b) => peso(b) - peso(a));
  const main = cont();
  const vivo = enDirecto();
  if (vivo) { try { const { data: dd } = await sb.from('config').select('valor').eq('clave', 'directo').maybeSingle(); if (dd) S.directo = dd.valor; } catch (e) { } }
  main.innerHTML = `<div class="tabs pestanas"><button data-p="parati" class="${siguiendo ? '' : 'on'}">Para ti</button><button data-p="siguiendo" class="${siguiendo ? 'on' : ''}">Siguiendo</button></div>`
    + (vivo ? bannerDirecto(vivo) : '') + (lista.length ? lista.map(p => htmlPost(p, todos)).join('') : '<div class="vacio"><h2>Nada todavía</h2>Cuando publiquen, sale aquí.</div>')
    + (gral.lista.length >= S.limite ? '<button class="mas" id="mas">Ver más</button>' : '');
  enganchar(main, vistaInicio);
  main.querySelectorAll('[data-p]').forEach(b => b.onclick = e => { e.stopPropagation(); S.pestana = b.dataset.p; S.limite = 40; vistaInicio(); });
  const mas = document.getElementById('mas'); if (mas) mas.onclick = e => { e.stopPropagation(); S.limite += 40; vistaInicio(); };
  if (S.yo.x) { const b = document.createElement('button'); b.className = 'fab'; b.innerHTML = svg('pluma'); b.onclick = () => redactar({ alAcabar: vistaInicio }); $app.appendChild(b); }
}

export const HILOS = new Set(); // comentarios con sus respuestas desplegadas
export const TODAS = new Set(); // posts en los que se han pedido todas las respuestas reales
export async function vistaPost(id) {
  marco('Post', '<div class="cargando">Cargando…</div>', { atras: true, nav: navVox() });
  const { lista, todos } = await traerPosts(sb.from('v_posts2').select('*').eq('id', id));
  const p = lista[0]; if (!p) return cont().innerHTML = '<div class="vacio">Este post ya no existe.</div>';
  const base = p.repost_de && !p.cita ? todos.get(p.repost_de) : p;
  const { data: com } = await sb.from('comentarios').select('*').eq('post_id', base.id).order('creado');
  const ids = (com || []).map(c => c.id);
  const lc = new Map();
  if (ids.length) { const r = await sb.from('likes').select('comentario_id').in('comentario_id', ids); (r.data || []).forEach(x => lc.set(x.comentario_id, (lc.get(x.comentario_id) || 0) + 1)); }
  const porId = new Map((com || []).map(c => [c.id, c]));
  const autor = cuenta(base.cuenta_id);
  const htmlC = c => {
    const k = cuenta(c.cuenta_id) || { nombre: '?', usuario: '?' };
    const a = c.responde_a ? cuenta(porId.get(c.responde_a)?.cuenta_id) : autor;
    const on = S.likesC.has(c.id), n = crece(c.likes_sim, c.creado, 2) + (lc.get(c.id) || 0);
    return `<article class="post" data-respc="${c.id}" data-u="${esc(k.usuario)}"><a href="${R}/u/${esc(k.usuario)}">${avatar(k)}</a><div class="cuerpo">
      <div class="cab"><span class="n">${esc(k.nombre)}</span>${verif(k)}<span class="u">@${esc(k.usuario)}</span><span class="t">· ${hace(c.creado)}</span></div>
      <div class="enresp">En respuesta a <span class="m">@${esc(a?.usuario)}</span></div>
      <div class="tx">${texto(c.texto, false)}</div>
      <div class="acc"><button data-respc="${c.id}" data-u="${esc(k.usuario)}">${svg('resp')}</button><button data-nada="1">${svg('rp')}</button>
      <button class="lk ${on ? 'on' : ''}" data-lkc="${c.id}">${svg(on ? 'lkOn' : 'lk')}<span>${n ? num(n) : ''}</span></button>${S.yo.x && c.cuenta_id === S.yo.x.id ? `<button data-borc="${c.id}" aria-label="Borrar">🗑</button>` : `<button data-nada="1">${svg('vistas')}</button>`}</div>
    </div></article>`;
  };
  // las respuestas a un comentario no salen sueltas: van plegadas debajo del comentario al que cuelgan
  const C = com || [];
  const raizDe = k => { let x = porId.get(k), n = 0; while (x && x.responde_a && porId.has(x.responde_a) && n++ < 30) x = porId.get(x.responde_a); return x?.id; };
  const subs = new Map();
  for (const c of C) if (c.responde_a && porId.has(c.responde_a)) { const r = raizDe(c.id); if (!subs.has(r)) subs.set(r, []); subs.get(r).push(c); }
  const letrero = (n, ab) => ab ? 'Ocultar respuestas' : `Mostrar ${n} respuesta${n > 1 ? 's' : ''}`;
  // «Respuestas relevantes»: el contador enseña la cifra total (simulada + reales); aquí van las 5 reales que más pesan.
  const raices = C.filter(c => !(c.responde_a && porId.has(c.responde_a)));
  const pesoC = c => crece(c.likes_sim, c.creado, 2) + (lc.get(c.id) || 0) + (subs.get(c.id)?.length || 0) * 3 + (S.yo.x && c.cuenta_id === S.yo.x.id ? 1e9 : 0);
  const elegidas = new Set([...raices].sort((a, b) => pesoC(b) - pesoC(a)).slice(0, TODAS.has(base.id) ? raices.length : 5).map(c => c.id));
  const visibles = raices.filter(c => elegidas.has(c.id));
  const totalResp = Math.max(nResp(base), C.length);
  const cabRel = raices.length ? `<div class="relevantes"><b>Respuestas relevantes</b><span>${visibles.length} de ${num(totalResp)}</span></div>` : '';
  const masRel = raices.length > visibles.length ? `<button class="vermas" id="todasresp">Ver más respuestas (${raices.length - visibles.length})</button>` : '';
  const main = cont();
  main.innerHTML = htmlPost(base, todos, { detalle: true }) +
    (S.yo.x ? `<div class="resp">${avatar(S.yo.x)}<textarea id="resptx" placeholder="Postea tu respuesta" rows="1"></textarea><button class="btn azul" id="enviar">Responder</button></div>` : '') + cabRel +
    visibles.map(c => {
      const h = subs.get(c.id) || [], ab = HILOS.has(c.id);
      return htmlC(c) + (h.length ? `<button class="vermas" data-hilo="${c.id}" data-n="${h.length}">${letrero(h.length, ab)}</button><div class="subs" ${ab ? '' : 'hidden'}>${h.map(htmlC).join('')}</div>` : '');
    }).join('') + masRel;
  enganchar(main, () => vistaPost(id));
  const todasB = document.getElementById('todasresp');
  if (todasB) todasB.onclick = e => { e.stopPropagation(); TODAS.add(base.id); vistaPost(id); };
  main.querySelectorAll('[data-hilo]').forEach(b => b.onclick = e => {
    e.stopPropagation();
    const k = +b.dataset.hilo, ab = !HILOS.has(k);
    ab ? HILOS.add(k) : HILOS.delete(k);
    b.nextElementSibling.hidden = !ab; b.textContent = letrero(+b.dataset.n, ab);
  });
  const env = document.getElementById('enviar');
  if (env) env.onclick = async e => {
    e.stopPropagation();
    const ta = document.getElementById('resptx'); const t = ta.value.trim(); if (!t) return;
    env.disabled = true;
    if (ta.dataset.a) HILOS.add(raizDe(+ta.dataset.a));
    const { error } = await sb.from('comentarios').insert({ post_id: base.id, cuenta_id: S.yo.x.id, texto: t, responde_a: ta.dataset.a ? +ta.dataset.a : null, origen: 'web' });
    if (error) { env.disabled = false; return toast(error.message); }
    vistaPost(id);
  };
}
export const TABP = {}; // pestaña abierta en cada perfil
export async function vistaPerfil(usuario) {
  const c = S.porUser.get('x:' + usuario.toLowerCase());
  if (!c) return marco('Perfil', '<div class="vacio"><h2>Esta cuenta no existe</h2></div>', { atras: true, nav: navVox() });
  const esYo = c.tipo === 'alberto';
  marco(esc(c.nombre), '<div class="cargando">Cargando…</div>', { atras: !esYo, nav: navVox() });
  const [segs, sigs, postsR] = await Promise.all([
    sb.from('seguimientos').select('seguidor', { count: 'exact', head: true }).eq('seguido', c.id),
    sb.from('seguimientos').select('seguido', { count: 'exact', head: true }).eq('seguidor', c.id),
    traerPosts(sb.from('v_posts2').select('*').eq('cuenta_id', c.id).order('creado', { ascending: false }).limit(50)),
  ]);
  const sigo = S.sigo.has(c.id);
  const ban = c.banner_url && S.urls.get(c.banner_url);
  const vivo = enDirecto(c.usuario);
  const fotos = postsR.lista.filter(p => !p.repost_de && p.imagen_url && S.urls.get(p.imagen_url));
  const tabs = [['posts', 'Posts'], ['resp', 'Respuestas'], ['media', 'Fotos'], ...(esYo ? [['likes', 'Me gusta']] : [])];
  const tab = tabs.some(x => x[0] === TABP[c.id]) ? TABP[c.id] : 'posts';
  cont().innerHTML = `<div class="perfil">
    <div class="banner">${ban ? `<img src="${esc(ban)}" alt="">` : ''}</div>
    <div class="fila1"><div class="${vivo ? 'anillo' : ''}">${avatar(c, 'av avg')}${vivo ? '<span class="chip-vivo">EN DIRECTO</span>' : ''}</div>
      <div style="display:flex;gap:8px">${esYo ? '<button class="btn borde" id="editar">Editar perfil</button>'
      : `<a class="btn borde" href="${R}/md/${c.id}" style="width:36px;padding:0">${svg('sobre')}</a><button class="btn ${sigo ? 'borde' : ''}" id="seguir">${sigo ? 'Siguiendo' : 'Seguir'}</button>`}</div></div>
    <div class="info">
      <div class="nombre">${esc(c.nombre)}${verif(c)}</div>
      <div class="u">@${esc(c.usuario)}</div>
      ${c.bio ? `<div class="bio">${texto(c.bio)}</div>` : ''}
      <div class="datos">${c.ubicacion ? `<span>📍 ${esc(c.ubicacion)}</span>` : ''}${c.enlace ? `<span class="enl" data-enlace="${esc(c.enlace)}">🔗 ${esc(c.enlace.replace(/^https?:\/\//, ''))}</span>` : ''}</div>
      <div class="datos" style="margin-top:8px"><a href="${R}/u/${esc(c.usuario)}/siguiendo"><b>${num((c.siguiendo || 0) + (sigs.count || 0))}</b> Siguiendo</a><a href="${R}/u/${esc(c.usuario)}/seguidores"><b>${num((c.seguidores || 0) + (segs.count || 0))}</b> Seguidores</a></div>
    </div>
    ${vivo ? bannerDirecto(vivo) : ''}
    <div class="tabs cuatro">${tabs.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>
  </div><div id="lista"></div>`;
  const lista = document.getElementById('lista');
  const vacio = t => `<div class="vacio">${t}</div>`;
  const pinta = async t => {
    TABP[c.id] = t;
    cont().querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x.dataset.tab === t));
    const sigue = () => lista.isConnected && TABP[c.id] === t;
    if (t === 'posts') return lista.innerHTML = postsR.lista.map(p => htmlPost(p, postsR.todos)).join('') || vacio('Aún no ha publicado nada.');
    if (t === 'media') {
      // patch-claude-9: pestaña Fotos tipo Instagram: todas las fotos de sus posts, no solo las de los últimos 50
      const cuad = F => F.length ? `<div class="cuad">${F.map(p => `<a href="${R}/p/${p.id}"><img src="${esc(S.urls.get(p.imagen_url))}" loading="lazy" alt=""></a>`).join('')}</div>` : vacio('Sin fotos todavía.');
      lista.innerHTML = cuad(fotos);
      const mios = S.mios;
      const todas = await traerPosts(sb.from('v_posts2').select('*').eq('cuenta_id', c.id).is('repost_de', null).not('imagen_url', 'is', null).order('creado', { ascending: false }).limit(300));
      S.mios = mios;
      if (!sigue()) return;
      const F = todas.lista.filter(p => !p.repost_de && p.imagen_url && S.urls.get(p.imagen_url));
      if (F.length > fotos.length) lista.innerHTML = cuad(F);
      return;
    }
    lista.innerHTML = '<div class="cargando">Cargando…</div>';
    const mios = S.mios;
    if (t === 'resp') {
      const { data: com } = await sb.from('comentarios').select('*').eq('cuenta_id', c.id).order('creado', { ascending: false }).limit(40);
      const C = com || [];
      const pids = [...new Set(C.map(x => x.post_id))], rids = [...new Set(C.map(x => x.responde_a).filter(Boolean))];
      const [pp, rr] = await Promise.all([
        pids.length ? traerPosts(sb.from('v_posts2').select('*').in('id', pids)) : { todos: new Map() },
        rids.length ? sb.from('comentarios').select('id,cuenta_id').in('id', rids) : { data: [] },
      ]);
      S.mios = mios;
      if (!sigue()) return;
      const aQuien = new Map((rr.data || []).map(x => [x.id, x.cuenta_id]));
      let ant = null;
      const h = C.map(k => {
        const p = pp.todos.get(k.post_id); if (!p) return '';
        const a = cuenta(k.responde_a ? aQuien.get(k.responde_a) : p.cuenta_id);
        const on = S.likesC.has(k.id), n = crece(k.likes_sim, k.creado, 2) + (on ? 1 : 0);
        const junto = ant === k.post_id; ant = k.post_id;
        return `${junto ? '' : '<div class="hilor">' + htmlPost(p, pp.todos)}<article class="post" data-ir="${p.id}"><a href="${R}/u/${esc(c.usuario)}">${avatar(c)}</a><div class="cuerpo">
          <div class="cab"><span class="n">${esc(c.nombre)}</span>${verif(c)}<span class="u">@${esc(c.usuario)}</span><span class="t">· ${hace(k.creado)}</span></div>
          <div class="enresp">En respuesta a <span class="m">@${esc(a?.usuario || '?')}</span></div>
          <div class="tx">${texto(k.texto, false)}</div>
          <div class="acc"><button data-ir="${p.id}">${svg('resp')}</button><button data-nada="1">${svg('rp')}</button>
          <button class="lk ${on ? 'on' : ''}" data-lkc="${k.id}">${svg(on ? 'lkOn' : 'lk')}<span>${n ? num(n) : ''}</span></button>${esYo ? `<button data-borc="${k.id}" aria-label="Borrar">🗑</button>` : `<button data-nada="1">${svg('vistas')}</button>`}</div>
        </div></article>`;
      }).join('').replace(/<div class="hilor">/g, (m, i) => (i ? '</div>' : '') + m);
      lista.innerHTML = h ? h + '</div>' : vacio(esYo ? 'Cuando respondas a alguien, sale aquí.' : 'Aún no ha respondido a nadie.');
      return;
    }
    if (t === 'likes') {
      const { data: lk } = await sb.from('likes').select('post_id,creado').eq('cuenta_id', c.id).not('post_id', 'is', null).order('creado', { ascending: false }).limit(60);
      const ids = (lk || []).map(x => x.post_id);
      const pp = ids.length ? await traerPosts(sb.from('v_posts2').select('*').in('id', ids)) : { todos: new Map() };
      S.mios = mios;
      if (!sigue()) return;
      lista.innerHTML = ids.map(id => pp.todos.get(id)).filter(Boolean).map(p => htmlPost(p, pp.todos)).join('') || vacio('Los posts a los que des me gusta salen aquí.');
    }
  };
  cont().querySelectorAll('[data-tab]').forEach(b => b.onclick = () => pinta(b.dataset.tab));
  pinta(tab);
  enganchar(document.getElementById('lista'), () => vistaPerfil(usuario));
  const sg = document.getElementById('seguir');
  if (sg) sg.onclick = async () => {
    const yo = S.yo.x; if (!yo) return;
    if (sigo) { await sb.from('seguimientos').delete().eq('seguidor', yo.id).eq('seguido', c.id); S.sigo.delete(c.id); }
    else { await sb.from('seguimientos').insert({ seguidor: yo.id, seguido: c.id }); S.sigo.add(c.id); }
    vistaPerfil(usuario);
  };
  const ed = document.getElementById('editar'); if (ed) ed.onclick = () => editarPerfil(c);
}
export async function vistaSeguir(usuario, que) {
  const c = S.porUser.get('x:' + usuario.toLowerCase());
  if (!c) return marco('Perfil', '<div class="vacio">Esta cuenta no existe.</div>', { atras: true, nav: navVox() });
  marco(esc(c.nombre), '<div class="cargando">Cargando…</div>', { atras: true, nav: navVox(), sub: '@' + esc(c.usuario) });
  const col = que === 'seguidores' ? 'seguido' : 'seguidor', otra = que === 'seguidores' ? 'seguidor' : 'seguido';
  const { data } = await sb.from('seguimientos').select('*').eq(col, c.id).order('creado', { ascending: false }).limit(200);
  const gente = (data || []).map(x => cuenta(x[otra])).filter(k => k && k.plataforma === 'x');
  const total = que === 'seguidores' ? (c.seguidores || 0) + gente.length : (c.siguiendo || 0) + gente.length;
  const meSigue = new Set();
  if (S.yo.x) { const r = await sb.from('seguimientos').select('seguidor').eq('seguido', S.yo.x.id); (r.data || []).forEach(x => meSigue.add(x.seguidor)); }
  cont().innerHTML = `<div class="tabs"><a class="${que === 'seguidores' ? 'on' : ''}" href="${R}/u/${esc(c.usuario)}/seguidores">Seguidores</a><a class="${que === 'siguiendo' ? 'on' : ''}" href="${R}/u/${esc(c.usuario)}/siguiendo">Siguiendo</a></div>`
    + (gente.map(k => `<a class="persona" href="${R}/u/${esc(k.usuario)}">${avatar(k)}<div class="cuerpo"><div><b>${esc(k.nombre)}</b>${verif(k)}</div><div class="u">@${esc(k.usuario)}${meSigue.has(k.id) ? ' <span class="tesigue">Te sigue</span>' : ''}</div>${k.bio ? `<div class="bio1">${esc(k.bio)}</div>` : ''}</div></a>`).join('')
      || '<div class="vacio">Nadie a la vista todavía.</div>')
    + (total > gente.length ? `<div class="vacio" style="padding:18px">y ${num(total - gente.length)} cuentas más</div>` : '');
}

export async function vistaMD() {
  const verArch = S.verArch; S.verArch = false;
  marco(verArch ? 'Archivados' : 'Mensajes', '<div class="cargando">Cargando…</div>', { nav: navVox(), atras: verArch });
  if (verArch) document.getElementById('btAtras').onclick = vistaMD;
  const yo = S.yo.x;
  const [{ data, error }, arch] = await Promise.all([
    sb.from('mensajes').select('*').eq('plataforma', 'x').or(`de.eq.${yo.id},para.eq.${yo.id}`).order('creado', { ascending: false }).limit(500),
    archivados(),
  ]);
  if (error) throw error;
  // una sola conversación por cuenta, con lo último arriba
  const convs = new Map();
  for (const m of data) { const otro = m.de === yo.id ? m.para : m.de; if (!convs.has(otro)) convs.set(otro, { ult: m, nuevos: 0 }); if (m.para === yo.id && !m.leido) convs.get(otro).nuevos++; }
  // un chat archivado vuelve a la lista cuando le llega algo sin leer
  const esArch = ([id, v]) => arch.has(id) && !v.nuevos;
  const todas = [...convs], nArch = todas.filter(esArch).length;
  const fila = ([id, v]) => {
    const c = cuenta(id) || { nombre: '?', usuario: '?' };
    return `<a class="conv ${v.nuevos ? 'nueva' : ''}" href="${R}/md/${id}">${avatar(c)}<div class="cuerpo">
      <div class="cab"><span class="n">${esc(c.nombre)}</span>${verif(c)}<span class="u">@${esc(c.usuario)}</span><span class="t">· ${hace(v.ult.creado)}</span></div>
      <div class="ult">${v.ult.de === yo.id ? 'Tú: ' : ''}${esc(v.ult.texto || (v.ult.imagen_url ? 'Foto' : ''))}</div></div>${v.nuevos ? '<span class="punto" style="position:static">' + v.nuevos + '</span>' : ''}</a>`;
  };
  cont().innerHTML = verArch
    ? (todas.filter(esArch).map(fila).join('') || '<div class="vacio">No tienes chats archivados.</div>')
    : (todas.filter(x => !esArch(x)).map(fila).join('') || '<div class="vacio"><h2>Sin mensajes</h2>Entra en un perfil y dale al sobre para escribirle.</div>')
      + (nArch ? `<button class="archi" id="varch"><span>Archivados</span><span>${nArch}</span></button>` : '');
  const va = document.getElementById('varch'); if (va) va.onclick = () => { S.verArch = true; vistaMD(); };
}
export async function vistaChat(otroId) {
  const c = cuenta(otroId), yo = S.yo.x;
  if (!c || !yo) return marco('Mensajes', '<div class="vacio">Conversación no encontrada.</div>', { atras: true });
  marco(`<a href="${R}/u/${esc(c.usuario)}">${esc(c.nombre)}<div class="sub">@${esc(c.usuario)}</div></a>`, '<div class="cargando">Cargando…</div>', { atras: true, extra: '<button class="casa" id="mdmas" aria-label="Opciones" style="font-size:22px">⋯</button>' });
  document.getElementById('mdmas').onclick = async () => {
    const ya = (await archivados()).has(c.id);
    const m = hoja(`<a class="btn borde" style="width:100%;height:46px" href="${R}/u/${esc(c.usuario)}">Ver perfil</a>
      <button class="btn borde" style="width:100%;height:46px;margin-top:10px" id="arc">${ya ? 'Sacar de archivados' : 'Archivar chat'}</button>
      <button style="width:100%;height:46px;margin-top:6px;color:var(--tx2)" id="can">Cancelar</button>`);
    m.querySelector('#can').onclick = () => m.remove();
    m.querySelector('#arc').onclick = async () => { const ok = await archivar(c.id, !ya); m.remove(); if (!ok) return; toast(ya ? 'Chat recuperado' : 'Chat archivado'); if (!ya) location.hash = R + '/md'; };
  };
  const { data } = await sb.from('mensajes').select('*').eq('plataforma', 'x')
    .or(`and(de.eq.${yo.id},para.eq.${c.id}),and(de.eq.${c.id},para.eq.${yo.id})`).order('creado');
  const nuevos = (data || []).filter(m => m.para === yo.id && !m.leido).map(m => m.id);
  if (nuevos.length) { await sb.from('mensajes').update({ leido: true }).in('id', nuevos); S.noLeidos = Math.max(0, S.noLeidos - nuevos.length); }
  const main = cont(); main.classList.remove('sinnav');
  await firmar((data || []).map(m => m.imagen_url).filter(Boolean));
  main.innerHTML = `<div class="burbujas">${(data || []).map(m => `<div class="bb ${m.de === yo.id ? 'yo' : 'el'}${m.imagen_url ? ' confoto' : ''}">${m.imagen_url && S.urls.get(m.imagen_url) ? `<img src="${esc(S.urls.get(m.imagen_url))}" alt="" loading="lazy">` : ''}${esc(m.texto || '')}${m.propina ? `<b> · propina ${m.propina} €</b>` : ''}<span class="hora">${hace(m.creado)}</span></div>`).join('') || `<div class="vacio">Escríbele a @${esc(c.usuario)}.</div>`}</div>`;
  const esc2 = document.createElement('div'); esc2.className = 'escribir';
  esc2.innerHTML = `<label class="clip" aria-label="Foto">${svg('foto')}<input type="file" accept="image/*" id="mfoto" hidden></label><div class="mcaja"><div id="mprev"></div><textarea id="mtx" rows="1" placeholder="Escribe un mensaje"></textarea></div><button class="btn azul" id="menv">Enviar</button>`;
  $app.insertBefore(esc2, document.getElementById('btCasa'));
  main.scrollTop = main.scrollHeight;
  let foto = null;
  document.getElementById('mfoto').onchange = e => { foto = e.target.files[0] || null; document.getElementById('mprev').innerHTML = foto ? `<img src="${URL.createObjectURL(foto)}" alt="">` : ''; };
  document.getElementById('menv').onclick = async ev => {
    const b = ev.currentTarget, t = document.getElementById('mtx').value.trim(); if (!t && !foto) return;
    b.disabled = true;
    const fila = { plataforma: 'x', de: yo.id, para: c.id, texto: t || '', origen: 'web' };
    if (foto) {
      const blob = await aligerar(foto), ruta = `alberto/md-${Date.now()}.jpg`;
      const up = await sb.storage.from('media').upload(ruta, blob, { contentType: blob.type });
      if (up.error) { b.disabled = false; return toast(up.error.message); }
      fila.imagen_url = ruta;
    }
    const { error } = await sb.from('mensajes').insert(fila);
    if (error) { b.disabled = false; return toast(error.message); }
    vistaChat(otroId);
  };
}
