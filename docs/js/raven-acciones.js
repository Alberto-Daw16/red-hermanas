/* acciones: enganchar clics, redactar, menús, propinas, recargas, fotos, avisos */
import { vistaAjustes } from './apps-vistas.js';
import { S, cargarCuentas, cuenta, saldoNoc, sb } from './raven-datos.js';
import { $app, $movil, I, R, avatar, encuesta, esc, eur, num, svg, texto, toast } from './raven-html.js';
import { ruta } from './raven-vistas.js';

export function enganchar(root, recargar) {
  root.onclick = async ev => {
    const t = ev.target.closest('[data-lk],[data-rp],[data-votar],[data-lkc],[data-respc],[data-mas],[data-borc],[data-ir],[data-nada],a');
    if (!t || t.tagName === 'A') return;
    ev.preventDefault(); ev.stopPropagation();
    if (t.dataset.nada) return;
    const yo = S.yo.x; if (!yo) return toast('No tienes cuenta aquí');
    if (t.dataset.lk) {
      const id = +t.dataset.lk, on = S.likes.has(id);
      const span = t.querySelector('span'); const n = parseInt((span.textContent || '0').replace(/\./g, '')) || 0;
      if (on) { S.likes.delete(id); await sb.from('likes').delete().eq('cuenta_id', yo.id).eq('post_id', id); }
      else { S.likes.add(id); await sb.from('likes').insert({ cuenta_id: yo.id, post_id: id }); }
      t.classList.toggle('on', !on); t.querySelector('svg').innerHTML = I[!on ? 'lkOn' : 'lk'];
      if (!span.textContent.includes('mil')) span.textContent = num(n + (on ? -1 : 1)) || '';
      return;
    }
    if (t.dataset.rp) {
      const id = +t.dataset.rp, on = S.mios.has(id);
      if (on) { await sb.from('posts').delete().eq('cuenta_id', yo.id).eq('repost_de', id).eq('cita', false); S.mios.delete(id); toast('Repost deshecho'); return recargar(); }
      return menuRepost(id, recargar);
    }
    if (t.dataset.votar) {
      const id = +t.dataset.votar, i = +t.dataset.i;
      const { data: p } = await sb.from('posts').select('encuesta').eq('id', id).single();
      const e = p.encuesta; e.votos = e.votos || e.opciones.map(() => 0); e.votos[i]++; e.voto_alberto = i;
      await sb.from('posts').update({ encuesta: e }).eq('id', id);
      const caja = t.closest('.enc');  // patch-claude-10: se repinta solo la encuesta, sin recargar la vista (antes saltaba arriba)
      if (caja) { caja.outerHTML = encuesta({ id, encuesta: e }); return; }
      return recargar();
    }
    if (t.dataset.lkc) {
      const id = +t.dataset.lkc, on = S.likesC.has(id);
      if (on) { S.likesC.delete(id); await sb.from('likes').delete().eq('cuenta_id', yo.id).eq('comentario_id', id); }
      else { S.likesC.add(id); await sb.from('likes').insert({ cuenta_id: yo.id, comentario_id: id }); }
      return recargar();
    }
    if (t.dataset.mas) return menuMio(+t.dataset.mas, recargar);
    if (t.dataset.borc) {
      if (t.dataset.seguro !== '1') { t.dataset.seguro = '1'; t.textContent = '¿Borrar?'; setTimeout(() => { if (t.isConnected) { t.dataset.seguro = ''; t.textContent = '🗑'; } }, 3000); return; }
      const { error } = await sb.from('comentarios').delete().eq('id', +t.dataset.borc).eq('cuenta_id', yo.id);
      if (error) return toast(error.message);
      toast('Respuesta borrada'); return recargar();
    }
    if (t.dataset.respc) { const ta = document.getElementById('resptx'); ta.dataset.a = t.dataset.respc; ta.placeholder = 'Responder a @' + t.dataset.u; ta.focus(); return; }
    if (t.dataset.ir) location.hash = R + '/p/' + t.dataset.ir;
  };
}

export function menuMio(id, recargar) {
  const m = document.createElement('div'); m.className = 'modal'; m.style.background = 'rgba(0,0,0,.5)'; m.style.justifyContent = 'flex-end';
  m.innerHTML = `<div style="background:#16181c;border-radius:20px 20px 0 0;padding:18px 16px calc(var(--sb) + 18px)">
    <button class="btn borde" style="width:100%;height:46px" id="m1">Editar</button>
    <button class="btn borde" style="width:100%;height:46px;margin-top:10px;color:#ff6b6b;border-color:#ff6b6b55" id="m2">Borrar post</button>
    <button style="width:100%;height:46px;margin-top:6px;color:var(--tx2)" id="m3">Cancelar</button></div>`;
  $app.appendChild(m);
  m.onclick = e => { if (e.target === m) m.remove(); };
  m.querySelector('#m3').onclick = () => m.remove();
  const b2 = m.querySelector('#m2');
  b2.onclick = async () => {
    if (!b2.dataset.seguro) { b2.dataset.seguro = '1'; b2.textContent = 'Sí, bórralo (con sus respuestas)'; return; }
    const { error } = await sb.from('posts').delete().eq('id', id);
    m.remove(); if (error) return toast(error.message);
    toast('Post borrado'); history.back();
  };
  m.querySelector('#m1').onclick = async () => {
    m.remove();
    const { data: p } = await sb.from('posts').select('texto').eq('id', id).single();
    const e = document.createElement('div'); e.className = 'modal';
    e.innerHTML = `<div class="fila"><button id="cx">Cancelar</button><b>Editar post</b><button class="btn" id="ok">Guardar</button></div>
      <textarea id="tx" style="width:100%;min-height:160px;margin-top:14px;background:transparent;border:0;color:var(--tx);font:inherit;font-size:17px;resize:none;outline:none">${esc(p?.texto || '')}</textarea>`;
    $app.appendChild(e);
    const ta = e.querySelector('#tx'); ta.focus();
    e.querySelector('#cx').onclick = () => e.remove();
    e.querySelector('#ok').onclick = async () => {
      const t = ta.value.trim(); if (!t) return toast('Escribe algo');
      const { error } = await sb.from('posts').update({ texto: t }).eq('id', id);
      if (error) return toast(error.message);
      e.remove(); toast('Post editado'); recargar();
    };
  };
}
/* ---------- fotos tuyas: a 1600 px y JPEG antes de subirlas (una foto del iPhone pesa 4 MB) ---------- */
export async function aligerar(file, lado = 1600) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, lado / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    return await new Promise(r => cv.toBlob(b => r(b || file), 'image/jpeg', 0.85));
  } catch { return file; }
}
/* ---------- ver una foto en grande y guardarla ---------- */
export function verFoto(src) {
  const v = document.createElement('div'); v.className = 'visor';
  v.innerHTML = `<img src="${esc(src)}" alt=""><div class="vbar"><button id="vc">Cerrar</button><button id="vg">Guardar</button></div>`;
  ($app.classList.contains('oculta') ? $movil : $app).appendChild(v);
  v.querySelector('#vc').onclick = () => v.remove();
  v.onclick = e => { if (e.target === v || e.target.tagName === 'IMG') v.remove(); };
  v.querySelector('#vg').onclick = async () => {
    try {
      const blob = await (await fetch(src)).blob();
      const ext = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
      const f = new File([blob], 'aquelarre-' + Date.now() + '.' + ext, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); toast('Guardada');
    } catch (err) { if (err.name !== 'AbortError') toast('No se ha podido guardar: mantén pulsada la foto'); }
  };
}
document.addEventListener('click', ev => {
  const en = ev.target.closest('[data-enlace]');
  if (en) { ev.preventDefault(); ev.stopPropagation(); if (/nocturna/i.test(en.dataset.enlace)) location.hash = '#/nocturna'; else toast('Enlace externo: fuera del móvil'); return; }
  const im = ev.target.closest('.media img, .bb img, img.nocimg, .perfil .banner img, .perfil .avg img, .noc .ban img, .noc .avg img');
  if (!im || im.closest('.bloq') || ev.target.closest('.modal')) return;
  ev.preventDefault(); ev.stopPropagation(); verFoto(im.currentSrc || im.src);
}, true);
export function menuRepost(id, recargar) {
  const m = document.createElement('div'); m.className = 'modal'; m.style.background = 'rgba(0,0,0,.5)'; m.style.justifyContent = 'flex-end';
  m.innerHTML = `<div style="background:#16181c;border-radius:20px 20px 0 0;padding:18px 16px calc(var(--sb) + 18px)">
    <button class="btn" style="width:100%;height:46px" id="r1">Repostear</button>
    <button class="btn borde" style="width:100%;height:46px;margin-top:10px" id="r2">Citar</button>
    <button style="width:100%;height:46px;margin-top:6px;color:var(--tx2)" id="r3">Cancelar</button></div>`;
  $app.appendChild(m);
  m.onclick = e => { if (e.target === m) m.remove(); };
  m.querySelector('#r3').onclick = () => m.remove();
  m.querySelector('#r2').onclick = () => { m.remove(); redactar({ citaDe: id, alAcabar: recargar }); };
  m.querySelector('#r1').onclick = async () => {
    m.remove();
    await sb.from('posts').insert({ cuenta_id: S.yo.x.id, plataforma: 'x', repost_de: id, origen: 'web' }); S.mios.add(id); toast('Reposteado'); recargar();
  };
}

export function redactar({ citaDe = null, alAcabar }) {
  const yo = S.yo.x;
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="fila"><button id="cx">Cancelar</button><button class="btn azul" id="pub" disabled>Publicar</button></div>
    <div class="red">${avatar(yo)}<textarea id="tx" placeholder="${citaDe ? 'Añade un comentario' : '¿Qué está pasando?'}" maxlength="560"></textarea></div>
    <div id="prev" style="padding:0 16px 0 66px"></div>
    <div class="cnt" id="cnt" style="display:flex;justify-content:space-between;align-items:center">${citaDe ? '<span></span>' : `<label style="color:var(--azul);font-weight:600">Foto<input type="file" accept="image/*" id="foto" hidden></label>`}<span id="cnum">280</span></div>`;
  $app.appendChild(m);
  const tx = m.querySelector('#tx'), pub = m.querySelector('#pub'), cnt = m.querySelector('#cnum');
  let archivo = null;
  tx.focus();
  const comprobar = () => { const r = 280 - tx.value.length; cnt.textContent = r; cnt.classList.toggle('mal', r < 0); pub.disabled = !(tx.value.trim() || archivo) || r < 0; };
  tx.oninput = comprobar;
  const fi = m.querySelector('#foto');
  if (fi) fi.onchange = () => { archivo = fi.files[0] || null; m.querySelector('#prev').innerHTML = archivo ? `<div class="media"><img src="${URL.createObjectURL(archivo)}" alt=""></div>` : ''; comprobar(); };
  m.querySelector('#cx').onclick = () => m.remove();
  pub.onclick = async () => {
    pub.disabled = true;
    const fila = { cuenta_id: yo.id, plataforma: 'x', texto: tx.value.trim() || null, origen: 'web' };
    if (archivo) {
      const blob = await aligerar(archivo), ruta = `alberto/${Date.now()}.jpg`;
      const up = await sb.storage.from('media').upload(ruta, blob, { contentType: blob.type });
      if (up.error) { pub.disabled = false; return toast(up.error.message); }
      fila.imagen_url = ruta;
    }
    if (citaDe) Object.assign(fila, { repost_de: citaDe, cita: true });
    const { error } = await sb.from('posts').insert(fila);
    if (error) { pub.disabled = false; return toast(error.message); }
    m.remove(); toast('Publicado'); alAcabar && alAcabar();
  };
}

export function editarPerfil(c) {
  const m = document.createElement('div'); m.className = 'modal edit';
  m.innerHTML = `<div class="fila"><button id="cx">Cancelar</button><b>Editar perfil</b><button class="btn" id="ok">Guardar</button></div>
    <div class="campo"><label>Nombre</label><input id="n" value="${esc(c.nombre)}" maxlength="50"></div>
    <div class="campo"><label>Usuario (sin @)</label><input id="u" value="${esc(c.usuario)}" maxlength="30" autocapitalize="off"></div>
    <div class="campo"><label>Biografía</label><textarea id="b" rows="3" maxlength="160" style="width:100%">${esc(c.bio || '')}</textarea></div>
    <div class="campo"><label>Ubicación</label><input id="l" value="${esc(c.ubicacion || '')}" maxlength="30"></div>`;
  $app.appendChild(m);
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#ok').onclick = async () => {
    const u = m.querySelector('#u').value.trim().replace(/^@/, '');
    if (!/^\w{2,30}$/.test(u)) return toast('Usuario: letras, números y _');
    const { error } = await sb.from('cuentas').update({ nombre: m.querySelector('#n').value.trim() || c.nombre, usuario: u, bio: m.querySelector('#b').value.trim(), ubicacion: m.querySelector('#l').value.trim() }).eq('id', c.id);
    if (error) return toast(error.code === '23505' ? 'Ese usuario ya existe' : error.message);
    m.remove(); await cargarCuentas(); location.hash = R + '/u/' + u;
  };
}

export function hoja(html) {
  const m = document.createElement('div'); m.className = 'modal'; m.style.background = 'rgba(0,0,0,.55)'; m.style.justifyContent = 'flex-end';
  m.innerHTML = `<div class="hoja">${html}</div>`;
  $app.appendChild(m);
  m.onclick = e => { if (e.target === m) m.remove(); };
  return m;
}

export function recargar(alAcabar) {
  let imp = 20;
  const m = hoja(`<h3>Recargar monedero</h3><div class="p">Dinero de mentira, con la tarjeta •••• 0000.</div>
    <div class="importes">${[10, 20, 50, 100].map(v => `<button data-v="${v}" class="${v === imp ? 'on' : ''}">${v} €</button>`).join('')}</div>
    <button class="btn azul" style="width:100%;height:46px" id="okr">Recargar ${imp} €</button>
    <button style="width:100%;height:44px;margin-top:6px;color:var(--tx2)" id="nor">Cancelar</button>`);
  m.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { imp = +b.dataset.v; m.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b)); m.querySelector('#okr').textContent = `Recargar ${imp} €`; });
  m.querySelector('#nor').onclick = () => m.remove();
  m.querySelector('#okr').onclick = async () => {
    m.querySelector('#okr').disabled = true;
    const { error } = await sb.from('recargas').insert({ importe: imp });
    if (error) { m.querySelector('#okr').disabled = false; return toast(error.message); }
    m.remove(); toast(`Monedero: +${imp} €`); alAcabar && alAcabar();
  };
}

export async function pagar(titulo, detalle, importe, alPagar) {
  const { saldo } = await saldoNoc();
  const falta = saldo < importe;
  const m = hoja(`<h3>${titulo}</h3><div class="p">${detalle}</div>
    <div class="lista" style="margin:0 0 12px"><div class="it"><span class="k">Monedero</span><span class="v">${eur(saldo)}</span></div><div class="it"><span class="k">Total</span><span class="v" style="color:#fff;font-weight:700">${eur(importe)}</span></div></div>
    ${falta ? `<div class="p" style="color:#ff8ab8">Te faltan ${eur(importe - saldo)}.</div><button class="btn azul" style="width:100%;height:46px" id="recp">Recargar monedero</button>`
      : `<button class="btn azul" style="width:100%;height:46px" id="okp">Pagar ${eur(importe)}</button>`}
    <button style="width:100%;height:44px;margin-top:6px;color:var(--tx2)" id="nop">Cancelar</button>`);
  m.querySelector('#nop').onclick = () => m.remove();
  if (falta) return m.querySelector('#recp').onclick = () => { m.remove(); recargar(() => pagar(titulo, detalle, importe, alPagar)); };
  m.querySelector('#okp').onclick = async () => { m.querySelector('#okp').disabled = true; const err = await alPagar(); if (err) { toast(err.message || err); m.querySelector('#okp').disabled = false; return; } m.remove(); };
}
export function propina(N, postId, alAcabar) {
  let imp = 5;
  const m = hoja(`<h3>Propina para ${esc(N.val.nombre)}</h3><div class="p">Sale de tu monedero (dinero de mentira). Ella la ve.</div>
    <div class="importes">${[3, 5, 10, 20].map(v => `<button data-v="${v}" class="${v === imp ? 'on' : ''}">${v} €</button>`).join('')}</div>
    <div class="campo"><label>Mensaje (opcional)</label><input id="pm" maxlength="200"></div>
    <button class="btn azul" style="width:100%;height:46px" id="okp">Enviar ${imp} €</button>`);
  m.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { imp = +b.dataset.v; m.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b)); m.querySelector('#okp').textContent = `Enviar ${imp} €`; });
  m.querySelector('#okp').onclick = async () => {
    const txt = m.querySelector('#pm').value.trim();
    const { saldo } = await saldoNoc();
    if (saldo < imp) { m.remove(); toast('No te llega el saldo'); return recargar(() => propina(N, postId, alAcabar)); }
    const r1 = await sb.from('propinas').insert({ para: N.val.id, post_id: postId || null, importe: imp, mensaje: txt || null });
    if (r1.error) return toast(r1.error.message);
    await sb.from('mensajes').insert({ plataforma: 'of', de: N.yo.id, para: N.val.id, texto: txt || 'propina', propina: imp, origen: 'web' });
    m.remove(); toast(`Propina de ${imp} € enviada`); alAcabar && alAcabar();
  };
}

/* ---------- Avisos al iPhone ---------- */
export const b64u8 = b => { const p = '='.repeat((4 - b.length % 4) % 4); const r = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
export async function estadoAvisos() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return 'no';
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = reg && await reg.pushManager.getSubscription();
  return sub ? 'si' : 'off';
}
export async function activarAvisos() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return toast('Aquí no hay avisos: ábrelo desde la pantalla de inicio del iPhone');
  if (!S.vapid_publica) return toast('Falta la clave de avisos en el servidor');
  const reg = await navigator.serviceWorker.register('sw.js');
  await navigator.serviceWorker.ready;
  if (await Notification.requestPermission() !== 'granted') return toast('Sin permiso para avisos');
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u8(S.vapid_publica) });
  const j = sub.toJSON();
  const { error } = await sb.from('push_subs').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth });
  if (error) return toast(error.message);
  toast('Avisos activados'); if (/ajustes/.test(location.hash)) vistaAjustes();
}
export async function desactivarAvisos() {
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = reg && await reg.pushManager.getSubscription();
  if (sub) { await sb.from('push_subs').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); }
  toast('Avisos desactivados'); vistaAjustes();
}
