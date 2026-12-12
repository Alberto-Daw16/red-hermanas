/* vistas de las otras apps: medidor, chats, agenda, ajustes, galería */
import { activarAvisos, desactivarAvisos, estadoAvisos } from './raven-acciones.js';
import { AGENDA, S, cuando, datosNoc, firmar, sb } from './raven-datos.js';
import { $app, APPS, DIAS, ICONOS, MES, R, cont, esc, hace, num, svg, toast } from './raven-html.js';
import { marco } from './raven-vistas.js';

/* ---------- Medidor ---------- */
export async function vistaConsumo() {
  marco('Medidor', '<div class="cargando">Cargando…</div>', { sub: 'Lo que gastan los modelos de este móvil' });
  const desde = new Date(Date.now() - 7 * 864e5).toISOString();
  const [ult, cfg, sem] = await Promise.all([
    sb.from('consumo').select('*').order('creado', { ascending: false }).limit(30),
    sb.from('config').select('valor').eq('clave', 'tanda').maybeSingle(),
    sb.from('consumo').select('*').gte('creado', desde),
  ]);
  const t = cfg.data?.valor || {};
  const hoyStr = new Date().toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid' });
  const filas = sem.data || [];
  const tot = r => (r.tokens_in || 0) + (r.tokens_out || 0);
  const hoy = filas.filter(r => new Date(r.creado).toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid' }) === hoyStr);
  const hoyT = hoy.reduce((a, r) => a + tot(r), 0), semT = filas.reduce((a, r) => a + tot(r), 0);
  const tandas = filas.filter(r => r.para === 'reacciones' && !r.saltada && !r.error);
  const media = tandas.length ? Math.round(tandas.reduce((a, r) => a + tot(r), 0) / tandas.length) : 0;
  const msMed = tandas.length ? Math.round(tandas.reduce((a, r) => a + (r.duracion_ms || 0), 0) / tandas.length / 1000) : 0;
  const salt = filas.filter(r => r.saltada).length, errs = filas.filter(r => r.error).length;
  const tope = t.tope_diario_tokens || 0, pct = tope ? Math.min(100, hoyT / tope * 100) : 0;
  const porQuien = {}; filas.forEach(r => { porQuien[r.quien] = (porQuien[r.quien] || 0) + tot(r); });
  cont().innerHTML = `
    <div class="tarjetas">
      <div class="tj" style="grid-column:1/-1"><div class="k">Hoy</div><div class="v">${num(hoyT)} tokens</div>
        <div class="barra"><i class="${pct > 80 ? 'alto' : ''}" style="width:${pct}%"></i></div>
        <div class="s">Tope diario: ${num(tope)} · ${Math.round(pct)} % · <a href="#" id="cambiaTope" style="color:#ff8ab8">cambiar</a></div></div>
      <div class="tj"><div class="k">Últimos 7 días</div><div class="v">${num(semT)}</div><div class="s">${filas.length} llamadas</div></div>
      <div class="tj"><div class="k">Media por tanda</div><div class="v">${num(media)}</div><div class="s">${tandas.length} tandas · ${msMed} s de media</div></div>
      <div class="tj"><div class="k">Saltadas por tope</div><div class="v">${salt}</div><div class="s">7 días</div></div>
      <div class="tj"><div class="k">Con error</div><div class="v">${errs}</div><div class="s">7 días</div></div>
    </div>
    <div class="seccion">Por quién (7 días)</div>
    <div style="padding:0 16px"><table>${Object.entries(porQuien).sort((a, b) => b[1] - a[1]).map(([q, n]) => `<tr><td>${esc(q)}</td><td class="num">${num(n)}</td></tr>`).join('') || '<tr><td style="color:var(--tx2)">Nada todavía</td></tr>'}</table></div>
    <div class="seccion">Últimas llamadas</div>
    <div style="padding:0 16px 24px;overflow-x:auto"><table>
      <tr><th>Cuándo</th><th>Quién</th><th>Para</th><th class="num">Entrada</th><th class="num">Salida</th><th class="num">s</th></tr>
      ${(ult.data || []).map(r => `<tr title="${esc(r.error || r.nota || '')}"><td>${hace(r.creado)}</td><td>${esc(r.quien)}</td><td>${esc(r.para)}${r.saltada ? ' · saltada' : ''}${r.error ? ' · <span style="color:#f4212e">error</span>' : ''}</td><td class="num">${num(r.tokens_in)}</td><td class="num">${num(r.tokens_out)}</td><td class="num">${r.duracion_ms ? Math.round(r.duracion_ms / 1000) : ''}</td></tr>`).join('') || '<tr><td colspan="6" style="color:var(--tx2)">Aún no hay llamadas registradas.</td></tr>'}
    </table>
    <p class="aviso">Modelo de las reacciones: ${esc(t.modelo || '?')} · tanda ${t.activa === false ? 'parada' : 'activa'} · máx. ${t.max_posts_por_tanda || '?'} posts por tanda.</p></div>`;
  document.getElementById('cambiaTope').onclick = async e => {
    e.preventDefault();
    const v = prompt('Tope diario de tokens (entrada + salida):', tope);
    if (v === null) return; const n = parseInt(v.replace(/\D/g, ''));
    if (!n) return toast('Número no válido');
    const { error } = await sb.from('config').update({ valor: { ...t, tope_diario_tokens: n } }).eq('clave', 'tanda');
    if (error) return toast(error.message);
    vistaConsumo();
  };
}

/* ---------- Hilo (el chat con ellas; aún sin conectar) ---------- */
export const HERMANAS = [
  { id: 'valeria', nombre: 'Valeria', color: '#ff3d8b', ult: 'sin conectar' },
  { id: 'aika', nombre: 'Aika', color: '#d9452b', ult: 'sin conectar' },
  { id: 'shiro', nombre: 'Shiro', color: '#8e8e9a', ult: 'sin conectar' },
  { id: 'grupo', nombre: 'Las tres', color: '#7a2cff', ult: 'sin conectar' },
];
export const avH = (h, t = 50) => `<div class="av" style="width:${t}px;height:${t}px;font-size:${t * .4}px;background:${h.color}">${h.id === 'grupo' ? '3' : h.nombre[0]}</div>`;
export function vistaHilo() {
  marco('Chats', `<div class="aviso-hilo">${esc(APPS.find(a => a.id === 'hilo').nombre)} aún no está conectado con Hermes. Aquí irá vuestro chat de siempre.</div>
    ${HERMANAS.map(h => `<a class="conv" href="#/hilo/${h.id}">${avH(h)}<div class="cuerpo"><div class="cab"><span class="n">${h.nombre}</span></div><div class="ult">${h.ult}</div></div>${svg('chev')}</a>`).join('')}`, { clase: 'hilo' });
}
export function vistaHiloChat(id) {
  const h = HERMANAS.find(x => x.id === id); if (!h) return vistaHilo();
  marco(h.nombre, `<div class="burbujas"><div class="aviso-hilo" style="align-self:center">Cuando ${esc(APPS.find(a => a.id === 'hilo').nombre)} esté conectado, aquí hablarás con ${h.id === 'grupo' ? 'las tres' : h.nombre}.</div></div>`,
    { atras: true, clase: 'chatfondo', sub: h.id === 'grupo' ? 'Valeria, Aika, Shiro' : 'sin conectar' });
  const e = document.createElement('div'); e.className = 'escribir';
  e.innerHTML = `<textarea rows="1" placeholder="Mensaje" disabled></textarea><button class="btn azul" disabled>Enviar</button>`;
  $app.insertBefore(e, document.getElementById('btCasa'));
}

/* ---------- Agenda ---------- */
export function vistaAgenda() {
  const hoy = new Date();
  let html = '';
  for (let k = 0; k < 7; k++) {
    const d = new Date(hoy); d.setDate(d.getDate() + k);
    const evs = AGENDA.filter(e => e.dia === d.getDay());
    html += `<div class="dia ${k === 0 ? 'hoy' : ''}">${k === 0 ? 'Hoy' : k === 1 ? 'Mañana' : DIAS[d.getDay()]} · ${d.getDate()} ${MES[d.getMonth()]}</div>`;
    html += evs.map(e => `<div class="evento" style="--c:${e.c}"><span class="h">${e.hora}</span><div><b>${e.quien}</b><div style="color:var(--tx2)">${e.que}</div></div></div>`).join('') || '<div style="padding:4px 16px 8px;color:#444">—</div>';
  }
  marco('', `<div class="titulo-grande">Agenda</div>${html}<p class="aviso" style="padding:0 16px">Horarios provisionales: los acabarán poniendo ellas.</p>`, { top: false });
}

/* ---------- Ajustes ---------- */
export async function vistaAjustes() {
  const build = document.querySelector('meta[name=build]').content;
  const av = await estadoAvisos();
  marco('', `<div class="titulo-grande">Ajustes</div>
    <div class="lista">
      <div class="it"><span class="k">Cuenta</span><span class="v">${esc(S.email)}</span></div>
      <div class="it"><span class="k">Tu usuario en ${esc(APPS.find(a => a.id === 'vox').nombre)}</span><span class="v">@${esc(S.yo.x?.usuario || '—')}</span></div>
      <div class="it"><span class="k">Versión</span><span class="v">${build}</span></div>
    </div>
    <div class="lista"><div class="it"><span class="k">Fondo con fotos de ellas</span><button class="btn ${localStorage.getItem('aq-fondo') === 'off' ? 'azul' : 'borde'}" id="fondoF" style="height:32px">${localStorage.getItem('aq-fondo') === 'off' ? 'Activar' : 'Quitar'}</button></div></div>
    <div class="lista">
      <div class="it"><span class="k">Avisos al móvil</span>${av === 'no' ? '<span class="v">solo desde la pantalla de inicio</span>' : `<button class="btn ${av === 'si' ? 'borde' : 'azul'}" id="avisos" style="height:32px">${av === 'si' ? 'Desactivar' : 'Activar'}</button>`}</div>
      <div class="it"><span class="k" style="color:var(--tx2);font-size:13px">Te avisa cuando publiquen, te mencionen o te escriban. Calla de 0:00 a 9:00 y luego te lo junta.</span></div>
    </div>
    <div class="lista"><div class="it"><span class="k" style="color:var(--tx2);font-size:13px">En el iPhone: Compartir → «Añadir a pantalla de inicio» para abrirlo como una app, a pantalla completa.</span></div></div>
    <div class="lista"><button class="it" id="salir" style="width:100%;color:#ff453a">Cerrar sesión</button></div>`, { top: false });
  document.getElementById('fondoF').onclick = () => { const off = localStorage.getItem('aq-fondo') === 'off'; localStorage.setItem('aq-fondo', off ? 'on' : 'off'); if (off) location.reload(); else { document.querySelector('#movil .fondo .fc')?.remove(); vistaAjustes(); } };
  const ba = document.getElementById('avisos'); if (ba) ba.onclick = () => av === 'si' ? desactivarAvisos() : activarAvisos();
  document.getElementById('salir').onclick = async () => { if (confirm('¿Cerrar sesión?')) { await sb.auth.signOut(); location.hash = '#/'; location.reload(); } };
}

/* ---------- Galería: lo que han publicado con foto ---------- */
export async function vistaGaleria() {
  marco('', '<div class="cargando">Cargando…</div>', { top: false });
  const her = [...S.cuentas.values()].filter(c => c.tipo === 'hermana').map(c => c.id);
  const { data } = await sb.from('posts').select('id,cuenta_id,imagen_url,plataforma,de_pago,creado').in('cuenta_id', her.length ? her : ['00000000-0000-0000-0000-000000000000']).not('imagen_url', 'is', null).order('creado', { ascending: false }).limit(120);
  const N = S.yo.of ? await datosNoc() : null;
  const vis = (data || []).filter(p => p.imagen_url).filter(p => p.plataforma !== 'of' || (p.de_pago ? N?.desP.has(p.id) : !!N?.sus));
  await firmar(vis.map(p => p.imagen_url));
  cont().innerHTML = `<div class="titulo-grande">Galería</div>` + (vis.length
    ? `<div class="cuad" style="margin-top:8px">${vis.map(p => `<a href="${p.plataforma === 'of' ? '#/nocturna' : R + '/p/' + p.id}"><img src="${esc(S.urls.get(p.imagen_url))}" loading="lazy" alt=""></a>`).join('')}</div>`
    : '<div class="vacio">Aquí salen las fotos que publiquen ellas en Vox y lo que desbloquees en Nocturna.</div>');
}

/* ---------- apps que aún no están ---------- */
export function splash(id, nombre, txt, fondo = '') {
  marco('', `<div class="splash" ${fondo ? `style="background:${fondo};color:#111"` : ''}><div class="logo">${typeof ICONOS[id] === 'function' ? ICONOS[id]() : ICONOS[id]}</div><h2>${nombre}</h2><p ${fondo ? 'style="color:#555"' : ''}>${txt}</p></div>`, { top: false });
}
