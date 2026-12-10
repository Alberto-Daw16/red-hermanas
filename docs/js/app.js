/* arranque */
import { bloqueoLocal, lsG, lsS, pantallaBloqueo } from './acceso.js';
import { S, cargarCuentas, cargarMio, ponerAgenda, sb } from './raven-datos.js';
import { $home, APPS, esc } from './raven-html.js';
import { iniciarMarco, pintarHome, ruta } from './raven-vistas.js';

export async function arrancar() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return pantallaBloqueo();
  if (session.user.email && lsG('aq-correo') !== session.user.email) lsS('aq-correo', session.user.email);  // patch-claude-10: el correo, solo la primera vez
  if (lsG('aq-pin-h') && !sessionStorage.getItem('aq-ok')) await bloqueoLocal();
  S.email = session.user.email || '';
  const { data: ok, error } = await sb.rpc('es_alberto');
  if (error || !ok) return pantallaBloqueo(`Esta cuenta (${session.user.email}) no tiene acceso.`, true);
  const { data: cfg } = await sb.from('config').select('valor').eq('clave', 'nombre_red').maybeSingle();
  S.red = (cfg?.valor && cfg.valor !== '(sin nombre)') ? cfg.valor : '';
  const { data: cfgs } = await sb.from('config').select('clave,valor').in('clave', ['agenda', 'nocturna', 'vapid_publica', 'nombres', 'directo']);
  for (const c of cfgs || []) { if (c.clave === 'agenda' && Array.isArray(c.valor)) ponerAgenda(c.valor); else S[c.clave] = c.valor; }
  if (S.nombres) { const N = S.nombres; if (N.chat) APPS.find(a => a.id === 'hilo').nombre = N.chat; if (N.red) APPS.find(a => a.id === 'vox').nombre = N.red; if (N.nocturna) APPS.find(a => a.id === 'nocturna').nombre = N.nocturna; if (N.movil) document.title = N.movil; }
  if (S.red) APPS.find(a => a.id === 'vox').nombre = S.red;
  await cargarCuentas(); await cargarMio();
  addEventListener('hashchange', ruta);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (!S.appAbierta) pintarHome(); else if (/^#\/vox(\/md)?$/.test(location.hash)) ruta(); } });
  pintarHome(); ruta();
}

iniciarMarco();
sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') location.reload(); });
arrancar().catch(e => { console.error(e); $home.innerHTML = `<div class="vacio">Error al arrancar: ${esc(e.message || e)}</div>`; });
