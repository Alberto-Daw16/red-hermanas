/* Supabase, estado global S, cargas y firmado de URLs */
import { DIAS, toast } from './raven-html.js';

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

export const SB_URL = 'https://wtxiqvzercgharibvubw.supabase.co';
export const SB_KEY = 'sb_publishable_pX2v_ef5m1pjFfAEKiZEgw_xsEgixkC';
export const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'raven-escritorio' } });

export const S = { plat: 'x', cuentas: new Map(), porUser: new Map(), yo: {}, likes: new Set(), likesC: new Set(), mios: new Set(), sigo: new Set(), red: '', urls: new Map(), noLeidos: 0, limite: 40, pestana: 'parati', email: '', appAbierta: null, origen: null, scrollPos: {}, hashMarco: '' };

export async function firmar(rutas) {
  const falta = [...new Set(rutas.filter(r => r && !S.urls.has(r)))];
  falta.filter(r => /^https?:/.test(r)).forEach(r => S.urls.set(r, r));
  const priv = falta.filter(r => !/^https?:/.test(r));
  if (!priv.length) return;
  const { data } = await sb.storage.from('media').createSignedUrls(priv, 60 * 60 * 12);
  (data || []).forEach(d => d.signedUrl && S.urls.set(d.path, d.signedUrl));
}
export const cuenta = id => S.cuentas.get(id);

/* ---------- agenda (provisional: sale del lore y de las bios) ---------- */
export let AGENDA = [
  { dia: 1, quien: 'VeeNoir', usuario: 'veenoir', que: 'Directo · LoL', hora: '21:00', dur: 180, c: '#ff3d8b' },
  { dia: 3, quien: 'VeeNoir', usuario: 'veenoir', que: 'Directo · LoL', hora: '21:00', dur: 180, c: '#ff3d8b' },
  { dia: 5, quien: 'Yoruha', usuario: 'yoruha_', que: 'Directo de canto', hora: '22:00', dur: 90, c: '#a78bfa' },
  { dia: 6, quien: 'VeeNoir', usuario: 'veenoir', que: 'Directo · GTA 6', hora: '21:00', dur: 180, c: '#ff3d8b' },
];
/* directo: si ahora cae dentro de un evento de la agenda */
export function enDirecto(usuario = null) {
  const ahora = new Date();
  for (const k of [0, -1]) {
    const d = new Date(ahora); d.setDate(d.getDate() + k);
    for (const e of AGENDA.filter(e => e.dia === d.getDay() && (!usuario || e.usuario === usuario))) {
      const [h, m] = e.hora.split(':'); const ini = new Date(d); ini.setHours(+h, +m, 0, 0);
      const fin = new Date(+ini + (e.dur || 120) * 60e3);
      if (ahora >= ini && ahora < fin) return { ...e, ini, fin };
    }
  }
  return null;
}
export function espectadores(ev) {
  const base = ev.usuario === 'veenoir' ? 2400 : 650;
  const t = (Date.now() - ev.ini) / 60e3, dur = ev.dur || 120;
  const curva = Math.min(1, t / 20) * (1 - Math.max(0, (t - dur * .7) / (dur * .3)) * .5);
  const ruido = Math.sin(Date.now() / 47000) * .06 + Math.sin(Date.now() / 13000) * .03;
  return Math.max(12, Math.round(base * curva * (1 + ruido)));
}
/* patch13: el post de directo de la hermana (lo apunta raven_directo.py en config.directo) */
export function postDirecto(ev) {
  const d = S.directo;
  if (!ev || !d || d.usuario !== ev.usuario || !d.post_id) return null;
  return Math.abs(new Date(d.ini) - ev.ini) < 36e5 ? d.post_id : null;
}
/* patch13: techo del contador simulado de respuestas según seguidores (una cuenta mediana no pasa de 999) */
export function techoResp(seg) {
  seg = Number(seg) || 0; if (seg < 2000) return 3;
  const t = Math.round(seg * 0.0025); return seg < 500000 ? Math.min(999, t) : t;
}
export function nResp(p) {
  const reales = Number(p.n_comentarios_reales) || 0, sim = Math.max(0, (Number(p.n_comentarios) || 0) - reales);
  return reales + Math.min(sim, techoResp(cuenta(p.cuenta_id)?.seguidores));
}
/* las cifras simuladas crecen poco a poco desde que se publica */
export function crece(total, creado, horas = 3) {
  total = Number(total) || 0; if (!total) return 0;
  const t = Math.max(0, (Date.now() - new Date(creado)) / 36e5);
  return Math.round(total * (1 - Math.exp(-t / horas)));
}
export function proximos(n = 3) {
  const ahora = new Date(), out = [];
  for (let k = 0; k < 8 && out.length < n; k++) {
    const d = new Date(ahora); d.setDate(d.getDate() + k);
    for (const e of AGENDA.filter(e => e.dia === d.getDay())) {
      const [h, m] = e.hora.split(':'); const f = new Date(d); f.setHours(+h, +m, 0, 0);
      if (f > ahora - 2 * 3600e3) out.push({ ...e, f, k });
    }
  }
  return out.slice(0, n);
}
export const cuando = e => e.k === 0 ? 'Hoy' : e.k === 1 ? 'Mañana' : DIAS[e.f.getDay()].replace(/^./, c => c.toUpperCase());

/* ---------- arranque ---------- */
export async function cargarCuentas() {
  const { data, error } = await sb.from('cuentas').select('*').order('creado');
  if (error) throw error;
  S.cuentas.clear(); S.porUser.clear(); S.cuentasT = Date.now();
  for (const c of data) { S.cuentas.set(c.id, c); S.porUser.set(c.plataforma + ':' + c.usuario.toLowerCase(), c); if (c.tipo === 'alberto') S.yo[c.plataforma] = c; }
  await firmar(data.flatMap(c => [c.avatar_url, c.banner_url]));
}
export async function cargarMio() {
  const yo = S.yo[S.plat]; if (!yo) return;
  const [mo, l, s, m] = await Promise.all([
    S.yo.of ? sb.from('mensajes').select('id', { count: 'exact', head: true }).eq('para', S.yo.of.id).eq('leido', false) : { count: 0 },
    sb.from('likes').select('post_id,comentario_id').eq('cuenta_id', yo.id),
    sb.from('seguimientos').select('seguido').eq('seguidor', yo.id),
    sb.from('mensajes').select('id', { count: 'exact', head: true }).eq('para', yo.id).eq('leido', false),
  ]);
  S.likes = new Set((l.data || []).filter(x => x.post_id).map(x => x.post_id));
  S.likesC = new Set((l.data || []).filter(x => x.comentario_id).map(x => x.comentario_id));
  S.sigo = new Set((s.data || []).map(x => x.seguido));
  S.noLeidos = m.count || 0;
  S.noLeidosOf = mo.count || 0;
}

export async function traerPosts(q) {
  const { data, error } = await q;
  if (error) throw error;
  const ids = [...new Set(data.map(p => p.repost_de).filter(Boolean))].filter(id => !data.some(p => p.id === id));
  let orig = [];
  if (ids.length) { const r = await sb.from('v_posts2').select('*').in('id', ids); orig = r.data || []; }
  const todos = new Map([...data, ...orig].map(p => [p.id, p]));
  await firmar([...todos.values()].map(p => p.imagen_url));
  const yo = S.yo.x;
  if (yo) S.mios = new Set(data.filter(p => p.cuenta_id === yo.id && p.repost_de && !p.cita).map(p => p.repost_de));
  return { lista: data, todos };
}

export async function archivados() {
  const { data } = await sb.from('config').select('valor').eq('clave', 'md_archivados').maybeSingle();
  return new Set(data?.valor?.x || []);
}
export async function archivar(id, si) {
  const a = await archivados(); si ? a.add(id) : a.delete(id);
  const { error } = await sb.from('config').update({ valor: { x: [...a] } }).eq('clave', 'md_archivados');
  if (error) toast(error.message);
  return !error;
}

export async function datosNoc(usuario = 'veenoir') {
  const val = [...S.cuentas.values()].find(c => c.plataforma === 'of' && c.usuario === usuario && c.tipo !== 'alberto');
  const yo = S.yo.of;
  if (!val || !yo) return null;
  const ahora = new Date().toISOString();
  const [sus, todas, des, prop, posts, lk] = await Promise.all([
    sb.from('suscripciones').select('*').eq('creadora', val.id).gt('hasta', ahora).order('nivel', { ascending: false, nullsFirst: false }).order('hasta', { ascending: false }).limit(1),
    sb.from('suscripciones').select('precio'),
    sb.from('desbloqueos').select('post_id,mensaje_id,precio'),
    sb.from('propinas').select('importe'),
    sb.from('v_posts2').select('*').eq('cuenta_id', val.id).is('repost_de', null).order('creado', { ascending: false }).limit(80),
    sb.from('likes').select('post_id').eq('cuenta_id', yo.id),
  ]);
  const [{ data: rec }, { data: niv }, { data: sg }] = await Promise.all([
    sb.from('recargas').select('importe'),
    sb.from('niveles').select('numero,nombre,precio,ventajas,plazas,ocupadas_sim').eq('creadora', val.id).order('numero'),
    sb.from('seguimientos').select('seguido').eq('seguidor', yo.id).eq('seguido', val.id),
  ]);
  const D = des.data || [];
  const gastado = [...(todas.data || []).map(x => +x.precio), ...D.map(x => +x.precio), ...(prop.data || []).map(x => +x.importe)].reduce((a, b) => a + b, 0);
  const P = posts.data || [];
  await firmar(P.map(p => p.imagen_url));
  const s0 = sus.data?.[0] || null;
  return { val, yo, sus: s0, nivel: s0 ? (+s0.nivel || 1) : 0, niveles: niv || [], sigue: (sg || []).length > 0, desP: new Set(D.filter(d => d.post_id).map(d => d.post_id)), desM: new Set(D.filter(d => d.mensaje_id).map(d => d.mensaje_id)), posts: P, likes: new Set((lk.data || []).map(x => x.post_id)), gastado, saldo: Math.round(((rec || []).reduce((a, x) => a + +x.importe, 0) - gastado) * 100) / 100 };
}

export const precioDe = c => (S.nocturna?.precios || {})[c.usuario] || (c.usuario === 'veenoir' ? S.nocturna?.precio_mes : 0) || 9.99;
export const creadoras = () => [...S.cuentas.values()].filter(c => c.plataforma === 'of' && c.tipo !== 'alberto').sort((a, b) => (b.tipo === 'hermana') - (a.tipo === 'hermana'));

/* recargas que salen de «Encargos de hoy» (se guardan sus ids en este aparato) */
export const ganados = () => { try { return new Set(JSON.parse(localStorage.getItem('noc_ganado') || '[]')); } catch { return new Set(); } };

/* monedero: dinero de mentira. saldo = lo recargado menos lo gastado (suscripciones, desbloqueos y propinas) */
export async function movimientosNoc() {
  const [r, s, d, p] = await Promise.all([
    sb.from('recargas').select('id,importe,creado'), sb.from('suscripciones').select('precio,creado,creadora'),
    sb.from('desbloqueos').select('precio,creado,post_id,mensaje_id'), sb.from('propinas').select('importe,creado,para'),
  ]);
  const nom = id => cuenta(id)?.nombre || 'una creadora';
  return [
    ...(r.data || []).map(x => ganados().has(x.id) ? ({ t: 'Encargo cumplido', s: 'Ganado en el aquelarre', n: +x.importe, f: x.creado }) : ({ t: 'Recarga', s: 'Tarjeta •••• 0000', n: +x.importe, f: x.creado })),
    ...(s.data || []).map(x => ({ t: 'Suscripción', s: nom(x.creadora), n: -x.precio, f: x.creado })),
    ...(d.data || []).map(x => ({ t: 'Desbloqueo', s: x.mensaje_id ? 'Mensaje de pago' : 'Post de pago', n: -x.precio, f: x.creado })),
    ...(p.data || []).map(x => ({ t: 'Propina', s: nom(x.para), n: -x.importe, f: x.creado })),
  ].sort((a, b) => new Date(b.f) - new Date(a.f));
}
export async function saldoNoc() {
  const M = await movimientosNoc();
  return { saldo: Math.round(M.reduce((a, m) => a + m.n, 0) * 100) / 100, M };
}

export function ponerAgenda(v) { AGENDA = v; }
