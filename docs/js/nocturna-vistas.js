/* vistas de Nocturna y monedero */
import { hoja, pagar, propina, recargar } from './raven-acciones.js';
import { S, ganados, creadoras, crece, cuenta, datosNoc, enDirecto, firmar, precioDe, saldoNoc, sb } from './raven-datos.js';
import { $app, APPS, CANDADO, MES, avatar, cont, esc, eur, hace, mediaNoc, num, svg, texto, toast, verif } from './raven-html.js';
import { marco } from './raven-vistas.js';

export function navNoc() {
  const h = location.hash;
  return `<nav class="nav"><div class="in">
    <a href="#/nocturna" class="${h === '#/nocturna' || h.startsWith('#/nocturna/c/') ? 'on' : ''}">${svg('llama')}</a>
    <a href="#/nocturna/ranking" class="${h === '#/nocturna/ranking' || h === '#/nocturna/fotos' ? 'on' : ''}">${svg('corona')}</a>
    <a href="#/nocturna/md" class="${h.startsWith('#/nocturna/md') ? 'on' : ''}">${svg('sobre')}${S.noLeidosOf ? `<span class="punto">${S.noLeidosOf}</span>` : ''}</a>
    <a href="#/nocturna/monedero" class="${h === '#/nocturna/monedero' ? 'on' : ''}">${svg('cartera')}</a>
    <a href="#/">${svg('casa')}</a>
  </div></nav>`;
}
export async function vistaNocDescubrir() {
  marco('', '<div class="cargando">Cargando…</div>', { top: false, nav: navNoc(), clase: 'noc noc2' });
  const ahora = new Date().toISOString();
  const [{ data: sus }, { saldo }, V, E] = await Promise.all([sb.from('suscripciones').select('creadora').gt('hasta', ahora), saldoNoc(), vinculos(), encargosHoy()]);
  const suscrito = new Set((sus || []).map(x => x.creadora));
  const lista = creadoras();
  const pend = E.filter(e => e.listo && !e.cobrado).length;
  cont().innerHTML = `<header class="nhero"><div class="sello">${svg('llama')}</div><div class="marca">${esc(APPS.find(a => a.id === 'nocturna').nombre)}</div><div class="lema">Lo que no se enseña en Raven</div></header>
    <div class="nbar">
      <a class="nmon" href="#/nocturna/monedero"><span class="k">Monedero</span><span class="v">${eur(saldo)}</span></a>
      <button class="nenc ${pend ? 'pend' : ''}" id="enc">${svg('moneda')}<span>${pend ? `${pend} encargo${pend > 1 ? 's' : ''} por cobrar` : 'Encargos de hoy'}</span></button>
    </div>
    <div class="nsec"><span>Creadoras</span><a href="#/nocturna/ranking">Ranking ${svg('chev')}</a></div>
    <div class="ngrid">${lista.map(c => { const por = (c.avatar_url && S.urls.get(c.avatar_url)) || (c.banner_url && S.urls.get(c.banner_url)); const v = V.get(c.id) || nivelVinculo(0); return `<a class="ncard" href="#/nocturna/c/${esc(c.usuario)}">
      <div class="nfoto">${por ? `<img src="${esc(por)}" alt="" loading="lazy">` : ''}<span class="nlvl n${v.n}">${esc(v.nombre)}</span></div>
      <div class="ninfo"><div class="cuerpo"><div class="n">${esc(c.nombre)}</div><div class="u">@${esc(c.usuario)}</div></div></div>
      <div class="npie">${suscrito.has(c.id) ? '<span class="chip-sus">Suscrito</span>' : `<span class="chip-precio">${eur(precioDe(c))}/mes</span>`}<i class="vbar"><b style="width:${Math.round(v.prog * 100)}%"></b></i></div></a>`; }).join('')}</div>`;
  document.getElementById('enc').onclick = () => hojaEncargos(vistaNocDescubrir);
}
/* ---------- Nocturna: vínculo con cada creadora (sale de lo que haces: meses, propinas y mensajes) ---------- */
const NIVELES = [[0, 'Desconocido'], [10, 'Curioso'], [40, 'Habitual'], [100, 'Favorito'], [220, 'Devoto'], [450, 'Atado al aquelarre']];
function nivelVinculo(p) {
  let n = 0; while (n + 1 < NIVELES.length && p >= NIVELES[n + 1][0]) n++;
  const sig = NIVELES[n + 1];
  return { n, nombre: NIVELES[n][1], puntos: Math.round(p), prog: sig ? (p - NIVELES[n][0]) / (sig[0] - NIVELES[n][0]) : 1, falta: sig ? Math.ceil(sig[0] - p) : 0, siguiente: sig ? sig[1] : '' };
}
async function vinculos() {
  const yo = S.yo.of; const P = new Map();
  const suma = (id, x) => P.set(id, (P.get(id) || 0) + x);
  const [s, pr, m] = await Promise.all([
    sb.from('suscripciones').select('creadora'), sb.from('propinas').select('para,importe'),
    yo ? sb.from('mensajes').select('para').eq('plataforma', 'of').eq('de', yo.id).limit(2000) : { data: [] },
  ]);
  (s.data || []).forEach(x => suma(x.creadora, 15));
  (pr.data || []).forEach(x => suma(x.para, +x.importe));
  (m.data || []).forEach(x => suma(x.para, 2));
  const V = new Map(); P.forEach((p, id) => V.set(id, nivelVinculo(p)));
  return V;
}
/* ---------- Nocturna: encargos diarios para ganar dinero (de mentira) sin recargar ---------- */
const hoyIso = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString(); };
const claveHoy = () => new Date().toLocaleDateString('sv-SE');
const cobrados = () => JSON.parse(localStorage.getItem('noc_cobrado_' + claveHoy()) || '[]');
async function encargosHoy() {
  const desde = hoyIso(), yo = S.yo;
  const [m, c, l] = await Promise.all([
    yo.of ? sb.from('mensajes').select('id', { count: 'exact', head: true }).eq('plataforma', 'of').eq('de', yo.of.id).gte('creado', desde) : { count: 0 },
    yo.x ? sb.from('comentarios').select('id', { count: 'exact', head: true }).eq('cuenta_id', yo.x.id).gte('creado', desde) : { count: 0 },
    sb.from('propinas').select('id', { count: 'exact', head: true }).gte('creado', desde),
  ]);
  const hechos = cobrados();
  return [
    { id: 'pasar', t: 'Pásate por el aquelarre', d: 'Entrar hoy en Nocturna', imp: 5, listo: true },
    { id: 'charla', t: 'Dale conversación a una creadora', d: 'Escribe un mensaje en Nocturna', imp: 8, listo: (m.count || 0) > 0 },
    { id: 'raven', t: 'Haz ruido en Raven', d: 'Comenta en cualquier post', imp: 6, listo: (c.count || 0) > 0 },
    { id: 'mecenas', t: 'Mecenas de la noche', d: 'Deja una propina (te devuelven una parte)', imp: 4, listo: (l.count || 0) > 0 },
  ].map(e => ({ ...e, cobrado: hechos.includes(e.id) }));
}
async function hojaEncargos(alAcabar) {
  const E = await encargosHoy();
  const m = hoja(`<h3>Encargos de hoy</h3><div class="p">Cumple y cobra. Se renuevan cada día a medianoche.</div>
    <div class="encs">${E.map(e => `<div class="encx ${e.cobrado ? 'hecho' : e.listo ? 'listo' : ''}"><div class="cuerpo"><b>${esc(e.t)}</b><span>${esc(e.d)}</span></div>
      ${e.cobrado ? '<em>Cobrado</em>' : e.listo ? `<button class="btn azul" data-e="${e.id}">+${eur(e.imp)}</button>` : `<em>+${eur(e.imp)}</em>`}</div>`).join('')}</div>
    <button style="width:100%;height:44px;margin-top:6px;color:var(--tx2)" id="noe">Cerrar</button>`);
  m.querySelector('#noe').onclick = () => { m.remove(); alAcabar && alAcabar(); };
  m.querySelectorAll('[data-e]').forEach(b => b.onclick = async () => {
    const e = E.find(x => x.id === b.dataset.e); b.disabled = true;
    const { data, error } = await sb.from('recargas').insert({ importe: e.imp }).select('id').single();
    if (error) { b.disabled = false; return toast(error.message); }
    localStorage.setItem('noc_ganado', JSON.stringify([...ganados(), data.id]));
    localStorage.setItem('noc_cobrado_' + claveHoy(), JSON.stringify([...cobrados(), e.id]));
    b.outerHTML = '<em>Cobrado</em>'; toast(`+${eur(e.imp)} al monedero`);
  });
}
/* ---------- Nocturna: ranking semanal ---------- */
export async function vistaNocRanking() {
  marco('Ranking', '<div class="cargando">Cargando…</div>', { nav: navNoc(), clase: 'noc noc2', sub: 'Esta semana en Nocturna' });
  const lista = creadoras(), hace7 = new Date(Date.now() - 7 * 864e5).toISOString();
  const [{ data: P }, V] = await Promise.all([
    lista.length ? sb.from('v_posts2').select('cuenta_id,likes_sim,n_comentarios').in('cuenta_id', lista.map(c => c.id)).gt('creado', hace7).limit(2000) : { data: [] },
    vinculos(),
  ]);
  // Fuente oficial: ranking_semana (la rellena el motor los lunes y la publica @nocturna_top). Respaldo: likes + comentarios de 7 días.
  const { data: RS } = await sb.from('ranking_semana').select('semana,cuenta_id,puesto,suscriptores_sim,ingresos_sim,cambio').order('semana', { ascending: false }).limit(200);
  const semana = RS?.[0]?.semana, oficial = (RS || []).filter(r => r.semana === semana);
  const pts = new Map(lista.map(c => [c.id, 0])), extra = new Map();
  let orden, criterio;
  if (oficial.length) {
    const porId = new Map(lista.map(c => [c.id, c]));
    oficial.sort((a, b) => a.puesto - b.puesto);
    orden = oficial.map(r => porId.get(r.cuenta_id)).filter(Boolean);
    oficial.forEach(r => { pts.set(r.cuenta_id, +r.suscriptores_sim || 0); extra.set(r.cuenta_id, r.cambio); });
    criterio = 'suscriptores · ranking oficial del lunes';
  } else {
    (P || []).forEach(p => pts.set(p.cuenta_id, (pts.get(p.cuenta_id) || 0) + (+p.likes_sim || 0) + 3 * (+p.n_comentarios || 0)));
    orden = [...lista].sort((a, b) => pts.get(b.id) - pts.get(a.id));
    criterio = 'likes + comentarios de 7 días';
  }
  const flecha = id => { const c = +extra.get(id); return !c ? '' : c > 0 ? `<em class="sube">▲${c}</em>` : `<em class="baja">▼${-c}</em>`; };
  const top = orden.slice(0, 3), resto = orden.slice(3);
  const fila = (c, i) => { const v = V.get(c.id) || nivelVinculo(0); return `<a class="rfila" href="#/nocturna/c/${esc(c.usuario)}"><span class="pos">${i + 1}</span>${avatar(c)}<div class="cuerpo"><div class="n">${esc(c.nombre)}</div><div class="u">Tu vínculo: ${esc(v.nombre)}</div></div><span class="rpt">${num(pts.get(c.id))}${flecha(c.id)}</span></a>`; };
  cont().innerHTML = `${tabsRanking('c')}<div class="podio">${[1, 0, 2].filter(i => top[i]).map(i => `<a class="pod p${i + 1}" href="#/nocturna/c/${esc(top[i].usuario)}">${avatar(top[i])}<b>${esc(top[i].nombre)}</b><span>${num(pts.get(top[i].id))}</span><i>${i + 1}</i></a>`).join('')}</div>
    <div class="nsec"><span>Clasificación</span><span class="mini">${criterio}</span></div>
    ${resto.map((c, k) => fila(c, k + 3)).join('') || '<div class="vacio">Cuando haya más creadoras, salen aquí.</div>'}`;
}
export async function vistaNocChats() {
  marco('Mensajes', '<div class="cargando">Cargando…</div>', { nav: navNoc() });
  const yo = S.yo.of; if (!yo) return;
  const { data } = await sb.from('mensajes').select('*').eq('plataforma', 'of').or(`de.eq.${yo.id},para.eq.${yo.id}`).order('creado', { ascending: false }).limit(300);
  const convs = new Map();
  for (const m of data || []) { const otro = m.de === yo.id ? m.para : m.de; if (!convs.has(otro)) convs.set(otro, { ult: m, nuevos: 0 }); if (m.para === yo.id && !m.leido) convs.get(otro).nuevos++; }
  cont().innerHTML = [...convs].map(([id, v]) => { const c = cuenta(id) || { nombre: '?', usuario: '?' };
    return `<a class="conv ${v.nuevos ? 'nueva' : ''}" href="#/nocturna/md/${esc(c.usuario)}">${avatar(c)}<div class="cuerpo"><div class="cab"><span class="n">${esc(c.nombre)}</span>${verif(c)}<span class="t">· ${hace(v.ult.creado)}</span></div>
      <div class="ult">${v.ult.de === yo.id ? 'Tú: ' : ''}${v.ult.precio ? 'Contenido de pago' : esc(v.ult.texto)}</div></div>${v.nuevos ? '<span class="punto" style="position:static">' + v.nuevos + '</span>' : ''}</a>`; }).join('')
    || '<div class="vacio"><h2>Sin mensajes</h2>Suscríbete a alguien para escribirle.</div>';
}

export async function vistaMonedero() {
  marco('Monedero', '<div class="cargando">Cargando…</div>', { nav: navNoc(), clase: 'noc' });
  const { saldo, M } = await saldoNoc();
  cont().innerHTML = `<div class="mon" style="margin-top:16px"><div><div class="k">Saldo</div><div class="v">${eur(saldo)}</div></div><button class="btn azul" id="gan">Ganar</button></div>
    <button class="recsec" id="rec">o recargar con tarjeta</button>
    <div class="seccion">Movimientos</div>
    ${M.map(m => `<div class="mov"><div class="cuerpo"><div><b>${m.t}</b></div><div class="s">${esc(m.s)} · ${hace(m.f)}</div></div><span class="imp ${m.n > 0 ? 'mas' : ''}">${m.n > 0 ? '+' : '−'}${eur(Math.abs(m.n))}</span></div>`).join('') || '<div class="vacio">Sin movimientos. Recarga para suscribirte, desbloquear o dejar propina.</div>'}`;
  document.getElementById('rec').onclick = () => recargar(vistaMonedero);
  document.getElementById('gan').onclick = () => hojaEncargos(vistaMonedero);
}

export async function vistaNocturna(usuario = 'veenoir') {
  marco('', '<div class="cargando">Cargando…</div>', { top: false, nav: navNoc(), clase: 'noc' });
  const [N, V, VF] = await Promise.all([datosNoc(usuario), vinculos().catch(() => new Map()), votoFotos(usuario)]);
  if (!N) return cont().innerHTML = '<div class="vacio" style="padding-top:120px"><h2>Nocturna</h2>Esta creadora no existe.</div>';
  const vin = V.get(N.val.id) || nivelVinculo(0);
  const precio = precioDe(N.val);
  const fotos = N.posts.reduce((a, p) => a + (p.media_n || (p.imagen_url ? 1 : 0)), 0);
  const likes = N.posts.reduce((a, p) => a + crece(p.likes_sim, p.creado, 4) + (N.likes.has(p.id) ? 1 : 0), 0);
  const ban = N.val.banner_url && S.urls.get(N.val.banner_url);
  const c = N.val;
  const bienv = (S.nocturna?.bienvenidas || {})[c.usuario] || (c.usuario === 'veenoir' ? S.nocturna?.bienvenida : '');
  cont().innerHTML = `
    <div class="ban" style="margin-top:0">${ban ? `<img src="${esc(ban)}" alt="">` : ''}<div class="stats" style="padding-top:var(--st)">${N.posts.length} posts · ${fotos} fotos · ${num(likes)} me gusta</div></div>
    <div class="cabp">${avatar(c)}</div>
    <div class="quien"><div class="nombre">${esc(c.nombre)}${verif(c)}</div><div class="u">@${esc(c.usuario)} · ${enDirecto(c.usuario) ? `<span style="color:#ff3040">en directo en ${esc(APPS.find(a => a.id === 'vox').nombre)}</span>` : 'disponible'}</div></div>
    ${c.bio ? `<div class="bio">${esc(c.bio)}</div>` : ''}
    <div class="sus">${N.sus
      ? `<div class="k">Suscrita · nivel ${N.nivel}${nivelDe(N, N.nivel) ? ' · ' + esc(nivelDe(N, N.nivel).nombre) : ''}</div><div style="margin-top:4px">${N.sus.renovar === false ? 'Termina' : 'Se renueva'} el ${new Date(N.sus.hasta).getDate()} ${MES[new Date(N.sus.hasta).getMonth()]}${N.sus.renovar === false ? '' : ' · <button class="cancren" id="cancren">cancelar renovación</button>'}</div>
         ${bienv ? `<div style="margin-top:8px;color:#ffc2da;font-style:italic">«${esc(bienv)}»</div>` : ''}
         <div class="fila-btn"><a class="btn-n" href="#/nocturna/md/${esc(c.usuario)}">Mensaje</a><button class="btn-n borde" id="tip">Propina</button></div>`
      : N.niveles.length
        ? `<div class="k">Suscripción</div>${N.sigue ? '<div style="margin-top:4px;color:var(--tx2)">La sigues gratis: ves sus posts abiertos.</div>' : '<button class="btn-n borde" id="seguir"><span>SEGUIR GRATIS</span><span>0 €</span></button>'}`
        : `<div class="k">Suscripción</div><button class="btn-n" id="sus"><span>SUSCRÍBETE</span><span>${eur(precio)} al mes</span></button>`}
    </div>
    ${N.niveles.length ? `<div class="nsec"><span>Niveles</span><span class="mini">sube cuando quieras</span></div>
    <div class="tiers">${N.niveles.map(t => { const lleno = t.plazas && (+t.ocupadas_sim || 0) >= t.plazas, mio = N.nivel === t.numero;
      return `<div class="tier t${t.numero} ${mio ? 'mio' : ''}"><div class="tcab"><b>${esc(t.nombre)}</b><span>${eur(t.precio)}/mes</span></div>
        ${(t.ventajas || []).length ? `<ul>${t.ventajas.map(v => `<li>${esc(v)}</li>`).join('')}</ul>` : ''}
        ${t.plazas ? `<div class="plazas">${Math.max(0, t.plazas - (+t.ocupadas_sim || 0))} de ${t.plazas} plazas libres</div>` : ''}
        ${mio ? '<em class="tuyo">Tu nivel</em>' : t.numero < N.nivel ? '' : lleno ? '<em class="lleno">Sin plazas</em>' : `<button class="btn azul" data-tier="${t.numero}">${N.sus ? 'Subir a este nivel' : 'Suscribirme'}</button>`}</div>`; }).join('')}</div>` : ''}
    <div class="vinc"><div class="vk"><span>Vuestro vínculo</span><b class="n${vin.n}">${esc(vin.nombre)}</b></div><i class="vbar"><b style="width:${Math.round(vin.prog * 100)}%"></b></i>
      <div class="vs">${vin.falta ? `${vin.falta} puntos para «${esc(vin.siguiente)}» · suben con meses, propinas y mensajes` : 'Ya no hay nada más alto'}</div></div>
    <div class="gasto">Monedero: <b style="color:var(--tx)">${eur(N.saldo)}</b> · llevas gastado ${eur(N.gastado)} · <a href="#/nocturna/monedero">ganar o recargar</a></div>
    <div id="muro">${N.posts.map(p => `<article class="nocp">
      <div class="cab">${avatar(c)}<span class="n">${esc(c.nombre)}</span>${verif(c)}<span class="t">· ${hace(p.creado)}</span>${VF.ganadoras.has(p.id) ? '<span class="fsem">★ Foto de la semana</span>' : ''}${p.de_pago ? `<span class="t" style="margin-left:auto;color:#ff8ab8">${eur(p.precio)}</span>` : ''}</div>
      ${p.texto ? `<div class="tx">${esc(p.texto)}</div>` : ''}
      ${mediaNoc(p, N)}
      <div class="acc"><button class="lk ${N.likes.has(p.id) ? 'on' : ''}" data-lko="${p.id}">${svg(N.likes.has(p.id) ? 'lkOn' : 'lk')}<span>${num(crece(p.likes_sim, p.creado, 4) + (N.likes.has(p.id) ? 1 : 0))}</span></button>
        <button data-tipp="${p.id}" style="font-weight:600">${eur(0).replace('0,00 ', '')} Propina</button>
        ${(p.imagen_url || p.media_n) && VF.ok ? `<button class="votf ${VF.voto === p.id ? 'on' : ''}" data-votf="${p.id}">${svg('corona')}<span>${VF.voto === p.id ? 'Tu voto' : 'Votar'}</span></button>` : ''}</div>
    </article>`).join('') || '<div class="vacio">Aún no ha subido nada.</div>'}</div>`;
  const recargar = () => vistaNocturna(usuario);
  const bs = document.getElementById('sus');
  if (bs) bs.onclick = () => pagar('Suscribirte a ' + esc(c.nombre), 'Un mes. Se renueva solo… de mentira.', precio, async () => {
    const r = await sb.from('suscripciones').insert({ creadora: c.id, precio, nivel: 1, meses: 1, desde: new Date().toISOString(), renovar: true, hasta: new Date(Date.now() + 30 * 864e5).toISOString() });
    if (r.error) return r.error; toast('Suscrito'); recargar();
  });
  const bseg = document.getElementById('seguir');
  if (bseg) bseg.onclick = async () => { bseg.disabled = true; const r = await sb.from('seguimientos').insert({ seguidor: N.yo.id, seguido: c.id }); if (r.error) { bseg.disabled = false; return toast(r.error.message); } toast('La sigues'); recargar(); };
  const bcr = document.getElementById('cancren');
  if (bcr) bcr.onclick = async () => { const r = await sb.from('suscripciones').update({ renovar: false }).eq('id', N.sus.id); if (r.error) return toast(r.error.message); toast('No se renovará'); recargar(); };
  $app.querySelectorAll('[data-tier]').forEach(b => b.onclick = () => elegirNivel(N, +b.dataset.tier, recargar));
  const bt = document.getElementById('tip'); if (bt) bt.onclick = () => propina(N, null, recargar);
  document.getElementById('muro').onclick = async e => {
    const t = e.target.closest('[data-desb],[data-sus],[data-lko],[data-tipp],[data-votf]'); if (!t) return;
    if (t.dataset.votf) return votarFoto(+t.dataset.votf, recargar);
    if (t.dataset.sus) { const nm = +t.dataset.sus; if (nm > 0 && N.niveles.length) return elegirNivel(N, nm, recargar); return (document.getElementById('seguir') || document.getElementById('sus'))?.click(); }
    if (t.dataset.tipp) return N.sus || N.sigue ? propina(N, +t.dataset.tipp, recargar) : toast('Síguela primero');
    if (t.dataset.desb) {
      const p = N.posts.find(x => x.id === +t.dataset.desb);
      return pagar('Desbloquear', `${esc(p.texto || 'Contenido de pago')}${p.media_n ? ` · ${p.media_n} fotos` : ''}`, p.precio, async () => {
        const r = await sb.from('desbloqueos').insert({ post_id: p.id, precio: p.precio });
        if (r.error) return r.error; toast('Desbloqueado'); recargar();
      });
    }
    if (t.dataset.lko) {
      const id = +t.dataset.lko;
      if (N.likes.has(id)) await sb.from('likes').delete().eq('cuenta_id', N.yo.id).eq('post_id', id);
      else await sb.from('likes').insert({ cuenta_id: N.yo.id, post_id: id });
      recargar();
    }
  };
}
export async function vistaNocMD(usuario = 'veenoir') {
  marco('', '<div class="cargando">Cargando…</div>', { top: false, nav: navNoc() });
  const N = await datosNoc(usuario);
  if (!N) return cont().innerHTML = '<div class="vacio">Sin cuenta.</div>';
  const { data } = await sb.from('mensajes').select('*').eq('plataforma', 'of')
    .or(`and(de.eq.${N.yo.id},para.eq.${N.val.id}),and(de.eq.${N.val.id},para.eq.${N.yo.id})`).order('creado');
  const msgs = data || [];
  await firmar(msgs.map(m => m.imagen_url));
  const nuevos = msgs.filter(m => m.para === N.yo.id && !m.leido).map(m => m.id);
  if (nuevos.length) { await sb.from('mensajes').update({ leido: true }).in('id', nuevos); S.noLeidosOf = 0; }
  $app.querySelector('.nav')?.remove();
  marco(`<a href="#/nocturna/c/${esc(N.val.usuario)}">${esc(N.val.nombre)}<div class="sub">@${esc(N.val.usuario)} · Nocturna</div></a>`, '', { atras: true, clase: 'chatfondo' });
  const burb = m => {
    const yo = m.de === N.yo.id;
    if (m.precio && !yo && !N.desM.has(m.id)) return `<div class="bb el pago">${esc(m.texto || '')}${m.imagen_url ? `<div class="bloq" data-desm="${m.id}">${S.urls.get(m.imagen_url) ? `<img src="${esc(S.urls.get(m.imagen_url))}" alt="">` : '<div class="manchas"></div>'}<div class="candado">${CANDADO}<span>Foto</span></div></div>` : ''}<span class="ver" data-desm="${m.id}">${CANDADO.replace('<svg', '<svg style="width:14px;height:14px;fill:#fff;vertical-align:-2px"')} Desbloquear · ${eur(m.precio)}</span><span class="hora">${hace(m.creado)}</span></div>`;
    const img = m.imagen_url && S.urls.get(m.imagen_url);
    return `<div class="bb ${yo ? 'yo' : 'el'}">${m.propina ? `<b>Propina de ${eur(m.propina)}</b><br>` : ''}${m.texto && m.texto !== 'propina' ? esc(m.texto) : ''}${img ? `<img src="${esc(img)}" style="display:block;width:100%;border-radius:12px;margin-top:6px">` : ''}${m.precio && m.oculto ? `<div style="margin-top:6px;font-style:italic;color:#ffc2da">${esc(m.oculto)}</div>` : ''}<span class="hora">${hace(m.creado)}</span></div>`;
  };
  const main = cont();
  main.innerHTML = `<div class="burbujas">${msgs.map(burb).join('') || `<div class="vacio">${N.sus ? 'Escríbele algo.' : 'Suscríbete para escribirle.'}</div>`}</div>`;
  main.scrollTop = main.scrollHeight;
  main.onclick = e => {
    const t = e.target.closest('[data-desm]'); if (!t) return;
    const m = msgs.find(x => x.id === +t.dataset.desm);
    pagar('Desbloquear mensaje', esc(m.texto || ''), m.precio, async () => { const r = await sb.from('desbloqueos').insert({ mensaje_id: m.id, precio: m.precio }); if (r.error) return r.error; vistaNocMD(usuario); });
  };
  if (N.sus) {
    const e = document.createElement('div'); e.className = 'escribir';
    e.innerHTML = `<button class="btn borde" id="mtip" style="padding:0 12px">€</button><textarea id="mtx" rows="1" placeholder="Mensaje"></textarea><button class="btn azul" id="menv">Enviar</button>`;
    $app.insertBefore(e, document.getElementById('btCasa'));
    document.getElementById('mtip').onclick = () => propina(N, null, () => vistaNocMD(usuario));
    document.getElementById('menv').onclick = async () => {
      const t = document.getElementById('mtx').value.trim(); if (!t) return;
      const { error } = await sb.from('mensajes').insert({ plataforma: 'of', de: N.yo.id, para: N.val.id, texto: t, origen: 'web' });
      if (error) return toast(error.message);
      vistaNocMD(usuario);
    };
  }
}

/* ---------- Nocturna: niveles de suscripción (reglas tipo Fansly del motor) ---------- */
const nivelDe = (N, k) => (N.niveles || []).find(t => t.numero === k);
const DTO = { 1: 0, 3: .10, 6: .15, 12: .20 };
const precioMeses = (t, m) => Math.round(+t.precio * m * (1 - DTO[m]) * 100) / 100;
function elegirNivel(N, k, alAcabar) {
  const t = nivelDe(N, k); if (!t) return;
  if (t.plazas && (+t.ocupadas_sim || 0) >= t.plazas) return toast('Sin plazas');
  const c = N.val, ahora = new Date();
  const hasta = m => { const d = new Date(ahora); d.setMonth(d.getMonth() + m); return d.toISOString(); };
  if (N.sus) {  // subir: inmediato, 1 mes a precio completo y sin devolver lo que queda del nivel anterior
    return pagar(`Subir a «${esc(t.nombre)}»`, `Nivel ${k} con ${esc(c.nombre)} desde ya. Lo que quedaba del nivel ${N.nivel} no se devuelve.`, +t.precio, async () => {
      const a = await sb.from('suscripciones').update({ hasta: ahora.toISOString(), renovar: false }).eq('id', N.sus.id); if (a.error) return a.error;
      const b = await sb.from('suscripciones').insert({ creadora: c.id, nivel: k, meses: 1, desde: ahora.toISOString(), hasta: hasta(1), renovar: true, precio: +t.precio }); if (b.error) return b.error;
      toast(`Nivel ${k}: ${t.nombre}`); alAcabar && alAcabar();
    });
  }
  const m = hoja(`<h3>${esc(t.nombre)} · ${esc(c.nombre)}</h3><div class="p">¿Cuántos meses? Cuantos más, más barato.</div>
    <div class="encs">${[1, 3, 6, 12].map(x => `<button class="encx listo" data-m="${x}"><div class="cuerpo"><b>${x} ${x === 1 ? 'mes' : 'meses'}</b><span>${DTO[x] ? `−${DTO[x] * 100} %` : 'sin descuento'}</span></div><em>${eur(precioMeses(t, x))}</em></button>`).join('')}</div>
    <button style="width:100%;height:44px;margin-top:6px;color:var(--tx2)" id="nom">Cancelar</button>`);
  m.querySelector('#nom').onclick = () => m.remove();
  m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const x = +b.dataset.m, pr = precioMeses(t, x); m.remove();
    pagar(`Suscribirte a ${esc(c.nombre)}`, `«${esc(t.nombre)}» · ${x} ${x === 1 ? 'mes' : 'meses'}. Se renueva solo… de mentira.`, pr, async () => {
      const r = await sb.from('suscripciones').insert({ creadora: c.id, nivel: k, meses: x, desde: ahora.toISOString(), hasta: hasta(x), renovar: true, precio: pr }); if (r.error) return r.error;
      toast('Suscrita'); alAcabar && alAcabar();
    }); });
}

/* ---------- Nocturna: ranking semanal de fotos y voto de Alberto (tablas ranking_fotos y votos_foto, SQL 008) ---------- */
const lunes = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.toLocaleDateString('sv-SE'); };
const votoCerrado = () => { const d = new Date(); return d.getDay() === 0 && (d.getHours() * 60 + d.getMinutes()) >= 23 * 60 + 30; };  // se vota hasta el domingo 23:30
const tabsRanking = on => `<div class="rtabs"><a href="#/nocturna/ranking" class="${on === 'c' ? 'on' : ''}">Creadoras</a><a href="#/nocturna/fotos" class="${on === 'f' ? 'on' : ''}">Top fotos</a></div>`;
async function votoFotos(usuario) {
  const c = [...S.cuentas.values()].find(x => x.plataforma === 'of' && x.usuario === usuario);
  const [g, v] = await Promise.all([
    c ? sb.from('ranking_fotos').select('post_id').eq('cuenta_id', c.id).eq('puesto', 1) : { data: [] },
    sb.from('votos_foto').select('post_id').eq('semana', lunes()).maybeSingle(),
  ]);
  return { ok: !v.error, ganadoras: new Set((g.data || []).map(x => x.post_id)), voto: v.data?.post_id || null };
}
async function votarFoto(postId, alAcabar) {
  if (votoCerrado()) return toast('La votación de esta semana ya cerró (domingo 23:30)');
  const { error } = await sb.from('votos_foto').upsert({ semana: lunes(), post_id: postId }, { onConflict: 'semana' });
  if (error) return toast(error.message);
  toast('Voto guardado · puedes cambiarlo hasta el domingo 23:30'); alAcabar && alAcabar();
}
export async function vistaNocTopFotos() {
  marco('Ranking', '<div class="cargando">Cargando…</div>', { nav: navNoc(), clase: 'noc noc2', sub: 'Las fotos más deseadas de la semana' });
  const [{ data: RF, error }, { data: vt }] = await Promise.all([
    sb.from('ranking_fotos').select('*').order('semana', { ascending: false }).order('puesto').limit(40),
    sb.from('votos_foto').select('post_id').eq('semana', lunes()).maybeSingle(),
  ]);
  if (error || !RF?.length) return cont().innerHTML = tabsRanking('f') + '<div class="vacio"><h2>Aún no hay top</h2>El primer ranking de fotos sale el lunes. Mientras, vota tu favorita desde el muro de cada creadora.</div>';
  const ids = [...new Set(RF.map(r => r.post_id).concat(vt?.post_id ? [vt.post_id] : []))];
  const { data: P } = await sb.from('v_posts2').select('id,imagen_url,texto,cuenta_id').in('id', ids);
  const post = new Map((P || []).map(p => [p.id, p]));
  await firmar((P || []).map(p => p.imagen_url));
  const semanas = [...new Set(RF.map(r => r.semana))];
  const fecha = s => { const d = new Date(s + 'T12:00:00'); return `${d.getDate()} ${MES[d.getMonth()]}`; };
  const tarjeta = (r, grande) => { const p = post.get(r.post_id) || {}, c = cuenta(r.cuenta_id) || { nombre: '?', usuario: '' }, img = p.imagen_url && S.urls.get(p.imagen_url);
    return `<a class="tf ${grande ? 'g' : ''} ${r.puesto === 1 ? 'p1' : ''}" href="#/nocturna/c/${esc(c.usuario)}"><div class="tfi">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : ''}<i>${r.puesto}</i>${r.voto_alberto ? '<span class="tvoto">Tu voto</span>' : ''}</div>
      <div class="tfc"><b>${esc(c.nombre)}</b><span>${num(Math.round(+r.puntos || 0))} pts · ♥ ${num(r.likes || 0)}</span></div></a>`; };
  const ult = semanas[0], vp = vt?.post_id && post.get(vt.post_id), vimg = vp?.imagen_url && S.urls.get(vp.imagen_url);
  cont().innerHTML = tabsRanking('f') + `
    <div class="nsec"><span>Semana del ${fecha(ult)}</span><span class="mini">likes + desbloqueos + propinas</span></div>
    <div class="tfg">${RF.filter(r => r.semana === ult).map(r => tarjeta(r, r.puesto === 1)).join('')}</div>
    <div class="tuvoto">${vp ? `${vimg ? `<img src="${esc(vimg)}" alt="">` : ''}<div><b>Tu voto de esta semana</b><span>${esc(cuenta(vp.cuenta_id)?.nombre || '')} · puedes cambiarlo hasta el domingo 23:30</span></div>` : '<div><b>Aún no has votado esta semana</b><span>Toca «Votar» en cualquier foto del muro de una creadora.</span></div>'}</div>
    ${semanas.slice(1).map(s => `<div class="nsec"><span>Semana del ${fecha(s)}</span></div><div class="tfl">${RF.filter(r => r.semana === s).map(r => tarjeta(r, false)).join('')}</div>`).join('')}`;
}
