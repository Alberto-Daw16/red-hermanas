# red-hermanas

Web de la app. Está en `docs/`.

La app de Windows abre `docs/escritorio.html`, no el índice móvil. Su mapa de importación usa variantes `*.pc.js` de `app`, `acceso`, `raven-datos` y `raven-vistas` basadas en `2a3844d`. Al actualizar la web, comparar estos cuatro módulos con esa base y trasladar las novedades que correspondan a escritorio. El resto de módulos, incluida Nocturna, se comparten. Actualizar las versiones del mapa al publicar.

En PC la sesión de Supabase vive en memoria. Solo el contenedor nativo de origen comprobado recibe el token de renovación para guardarlo cifrado. Abrir la entrada PC fuera de la app no establece ese puente.
