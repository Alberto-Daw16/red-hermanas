/* arranque */
import { lsG, lsS, pantallaBloqueo } from './acceso.js';
import { S, cargarCuentas, cargarMio, ponerAgenda, sb } from './raven-datos.js';
import { APPS } from './raven-html.js';
import { ruta } from './raven-vistas.js';
import { montarEscritorio, sesionEscritorio, vigilarSesion } from './escritorio.js';

export async function arrancar() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return pantallaBloqueo();
  if (session.user.email && lsG('aq-correo') !== session.user.email) lsS('aq-correo', session.user.email);  // patch-claude-10: el correo, solo la primera vez
  // 12/12: todo se carga en paralelo y empieza mientras se teclea el código (antes eran ~6 viajes seguidos al servidor después de teclearlo)
  const prep = Promise.all([
    sb.rpc('es_alberto'),
    sb.from('config').select('clave,valor').in('clave', ['nombre_red', 'agenda', 'nocturna', 'vapid_publica', 'nombres', 'directo']),
    cargarCuentas().then(cargarMio),
  ]);
  prep.catch(() => {});
  S.email = session.user.email || '';
  const [{ data: ok, error }, { data: cfgs }] = await prep;
  if (error || !ok) return pantallaBloqueo(`Esta cuenta (${session.user.email}) no tiene acceso.`, true);
  for (const c of cfgs || []) {
    if (c.clave === 'nombre_red') S.red = (c.valor && c.valor !== '(sin nombre)') ? c.valor : '';
    else if (c.clave === 'agenda' && Array.isArray(c.valor)) ponerAgenda(c.valor); else S[c.clave] = c.valor;
  }
  if (S.nombres) { const N = S.nombres; if (N.chat) APPS.find(a => a.id === 'hilo').nombre = N.chat; if (N.red) APPS.find(a => a.id === 'vox').nombre = N.red; if (N.nocturna) APPS.find(a => a.id === 'nocturna').nombre = N.nocturna; if (N.movil) document.title = N.movil; }
  if (S.red) APPS.find(a => a.id === 'vox').nombre = S.red;
  addEventListener('hashchange', ruta);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && /^#\/vox(\/md)?$/.test(location.hash)) ruta(); });
  montarEscritorio();
  return ruta();
}

vigilarSesion();
sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') location.reload(); });
await sesionEscritorio();
await arrancar();
document.getElementById('inicioEscritorio').remove();
