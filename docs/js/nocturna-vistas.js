/* vistas de Nocturna y monedero */
import { pagar, propina, recargar } from './raven-acciones.js';
import { S, creadoras, crece, cuenta, datosNoc, enDirecto, firmar, precioDe, saldoNoc, sb } from './raven-datos.js';
import { $app, APPS, CANDADO, MES, avatar, cont, esc, eur, hace, mediaNoc, num, svg, texto, toast, verif } from './raven-html.js';
import { marco } from './raven-vistas.js';

export function navNoc() {
  const h = location.hash;
  return `<nav class="nav"><div class="in">
    <a href="#/nocturna" class="${h === '#/nocturna' || h.startsWith('#/nocturna/c/') ? 'on' : ''}">${svg('casa')}</a>
    <a href="#/nocturna/md" class="${h.startsWith('#/nocturna/md') ? 'on' : ''}">${svg('sobre')}${S.noLeidosOf ? `<span class="punto">${S.noLeidosOf}</span>` : ''}</a>
    <a href="#/nocturna/monedero" class="${h === '#/nocturna/monedero' ? 'on' : ''}">${svg('cartera')}</a>
  </div></nav>`;
}

export async function vistaNocDescubrir() {
  marco('', '<div class="cargando">Cargando…</div>', { top: false, nav: navNoc(), clase: 'noc' });
  const ahora = new Date().toISOString();
  const { data: sus } = await sb.from('suscripciones').select('creadora').gt('hasta', ahora);
  const suscrito = new Set((sus || []).map(x => x.creadora));
  const lista = creadoras();
  const { saldo } = await saldoNoc();
  cont().innerHTML = `<div class="titulo-grande">${esc(APPS.find(a => a.id === 'nocturna').nombre)}</div>
    <a class="mon" href="#/nocturna/monedero"><div><div class="k">Monedero</div><div class="v">${eur(saldo)}</div></div><span class="btn azul">Recargar</span></a>
    <div style="padding:0 16px 8px;color:var(--tx2)">Creadoras</div>
    ${lista.map(c => { const ban = c.banner_url && S.urls.get(c.banner_url); return `<a class="tcrea" href="#/nocturna/c/${esc(c.usuario)}">
      <div class="tban">${ban ? `<img src="${esc(ban)}" alt="">` : ''}</div>
      <div class="tfila">${avatar(c)}<div class="cuerpo"><div class="cab"><span class="n">${esc(c.nombre)}</span>${verif(c)}</div><div class="u" style="color:var(--tx2)">@${esc(c.usuario)}</div></div>
      ${suscrito.has(c.id) ? '<span class="chip-sus">Suscrito</span>' : `<span class="chip-precio">${eur(precioDe(c))}/mes</span>`}</div></a>`; }).join('')}`;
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
  cont().innerHTML = `<div class="mon" style="margin-top:16px"><div><div class="k">Saldo</div><div class="v">${eur(saldo)}</div></div><button class="btn azul" id="rec">Recargar</button></div>
    <div class="seccion">Movimientos</div>
    ${M.map(m => `<div class="mov"><div class="cuerpo"><div><b>${m.t}</b></div><div class="s">${esc(m.s)} · ${hace(m.f)}</div></div><span class="imp ${m.n > 0 ? 'mas' : ''}">${m.n > 0 ? '+' : '−'}${eur(Math.abs(m.n))}</span></div>`).join('') || '<div class="vacio">Sin movimientos. Recarga para suscribirte, desbloquear o dejar propina.</div>'}`;
  document.getElementById('rec').onclick = () => recargar(vistaMonedero);
}

export async function vistaNocturna(usuario = 'veenoir') {
  marco('', '<div class="cargando">Cargando…</div>', { top: false, nav: navNoc(), clase: 'noc' });
  const N = await datosNoc(usuario);
  if (!N) return cont().innerHTML = '<div class="vacio" style="padding-top:120px"><h2>Nocturna</h2>Esta creadora no existe.</div>';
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
      ? `<div class="k">Suscrito</div><div style="margin-top:4px">Se renueva el ${new Date(N.sus.hasta).getDate()} ${MES[new Date(N.sus.hasta).getMonth()]}</div>
         ${bienv ? `<div style="margin-top:8px;color:#ffc2da;font-style:italic">«${esc(bienv)}»</div>` : ''}
         <div class="fila-btn"><a class="btn-n" href="#/nocturna/md/${esc(c.usuario)}">Mensaje</a><button class="btn-n borde" id="tip">Propina</button></div>`
      : `<div class="k">Suscripción</div><button class="btn-n" id="sus"><span>SUSCRÍBETE</span><span>${eur(precio)} al mes</span></button>`}
    </div>
    <div class="gasto">Monedero: <b style="color:var(--tx)">${eur(N.saldo)}</b> · llevas gastado ${eur(N.gastado)} · <a href="#/nocturna/monedero">recargar</a></div>
    <div id="muro">${N.posts.map(p => `<article class="nocp">
      <div class="cab">${avatar(c)}<span class="n">${esc(c.nombre)}</span>${verif(c)}<span class="t">· ${hace(p.creado)}</span>${p.de_pago ? `<span class="t" style="margin-left:auto;color:#ff8ab8">${eur(p.precio)}</span>` : ''}</div>
      ${p.texto ? `<div class="tx">${esc(p.texto)}</div>` : ''}
      ${mediaNoc(p, N)}
      <div class="acc"><button class="lk ${N.likes.has(p.id) ? 'on' : ''}" data-lko="${p.id}">${svg(N.likes.has(p.id) ? 'lkOn' : 'lk')}<span>${num(crece(p.likes_sim, p.creado, 4) + (N.likes.has(p.id) ? 1 : 0))}</span></button>
        <button data-tipp="${p.id}" style="font-weight:600">${eur(0).replace('0,00 ', '')} Propina</button></div>
    </article>`).join('') || '<div class="vacio">Aún no ha subido nada.</div>'}</div>`;
  const recargar = () => vistaNocturna(usuario);
  const bs = document.getElementById('sus');
  if (bs) bs.onclick = () => pagar('Suscribirte a ' + esc(c.nombre), 'Un mes. Se renueva solo… de mentira.', precio, async () => {
    const r = await sb.from('suscripciones').insert({ creadora: c.id, precio, hasta: new Date(Date.now() + 30 * 864e5).toISOString() });
    if (r.error) return r.error; toast('Suscrito'); recargar();
  });
  const bt = document.getElementById('tip'); if (bt) bt.onclick = () => propina(N, null, recargar);
  document.getElementById('muro').onclick = async e => {
    const t = e.target.closest('[data-desb],[data-sus],[data-lko],[data-tipp]'); if (!t) return;
    if (t.dataset.sus) return document.getElementById('sus')?.click();
    if (t.dataset.tipp) return N.sus ? propina(N, +t.dataset.tipp, recargar) : toast('Suscríbete primero');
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
