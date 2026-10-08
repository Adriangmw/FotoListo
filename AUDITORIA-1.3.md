# Revisión de FotoListo — 7 de octubre de 2026

Alcance: código local de index.html, app.js, pdf.js, styles.css, vercel.json y archivos de despliegue; comparación con el último commit mostrado por GitHub (1533184, corrección de descarga del 2 de octubre); observación del sitio público y cabeceras. No es un pentest exhaustivo ni una certificación. No se han realizado pruebas destructivas, de agotamiento de memoria o de carga masiva.

## Hallazgos y correcciones

| Riesgo | Hallazgo | Evidencia y efecto | Corrección / archivo |
|---|---|---|---|
| Medio, funcionamiento | Corte rígido de 24 millones de píxeles | app.js de 1.2 rechazaba width × height > 24.000.000. Por ejemplo, 5712 × 4284 = 24.470.208: una foto comercialmente llamada 24 MP puede excederlo. La captura del usuario confirma el rechazo, pero la copia recibida de su foto mide 1200 × 1600 y no prueba las dimensiones del original. | 1.3 admite hasta 50 MP manteniendo 16.384 px/lado y límites de bytes. app.js, index.html. |
| Medio, estabilidad | Decodificación repetida y segundo intento completo | 1.2 retenía el File original y lo decodificaba tanto para miniatura como para PDF. Su catch de createImageBitmap volvía a intentar con Image. Aumentar solo el límite empeoraría los picos de memoria. No se observó un cierre real del navegador durante esta revisión. | Preparación secuencial reducida, selección guarda JPEG normalizado, reutilización directa sin giro, presupuesto preparado de 40 MiB. Si falla reducción de >26 MP, no hay segundo intento completo. app.js. |
| Bajo, descubrimiento | SEO básico incompleto | Título genérico y sin canónica, robots.txt ni sitemap.xml en el repositorio 1.2. Esto no demuestra que Google impida indexar ni constituye vulnerabilidad. | Título y descripción pedidos, canónica, robots.txt y sitemap.xml en la raíz. Solicitud de indexación requiere propiedad Search Console. |
| Informativo | CORS abierto en archivos públicos | Respuesta pública presenta Access-Control-Allow-Origin: *. No se encontraron endpoints privados ni respuestas con fotos o datos de sesión. | No se confirma fuga por este encabezado en este sitio estático. Revisarlo si se añade backend/autenticación; no cambiarlo por un aviso genérico del escáner. |
| Informativo | JavaScript legible públicamente | app.js/pdf.js se entregan al navegador para funcionar. GitHub muestra repositorio privado. | Comportamiento esperado, no secreto expuesto. Mantener secretos fuera de los archivos; ofuscar no aporta confidencialidad. |

## Seguridad y privacidad observadas

- HTTPS abre sin advertencia en navegador. SecurityHeaders, 07 Oct 2026 23:02:23 UTC, devuelve 200 y A+: CSP restrictiva, frame-ancestors none, X-Frame-Options DENY, nosniff, no-referrer, Permissions-Policy y HSTS max-age=63072000; includeSubDomains; preload. A+ evalúa cabeceras, no toda la seguridad. No se auditó la negociación TLS/cifrados.
- Código sin fetch, XMLHttpRequest, WebSocket, subida de fotos, cookies, localStorage, sessionStorage o IndexedDB. CSP connect-src none se mantiene. Esto no equivale a inspección completa de tráfico ni de extensiones del navegador.
- Los nombres de archivo y mensajes se insertan con textContent. innerHTML solo recibe SVG constante de la aplicación. No se identificó un flujo de entrada de usuario a HTML ejecutable; no se hizo fuzzing exhaustivo de XSS.
- Fotos validadas por extensión, firma, dimensiones, peso individual y acumulado, además del decodificador nativo. Se rasterizan sobre blanco, eliminando metadatos del original en el JPEG preparado y PDF. Las miniaturas y PDFs usan URLs temporales revocables.
- Sin backend, base de datos, sesiones, login ni panel administrador en los archivos revisados: SQLi, CSRF y separación usuario/administrador no aplican a este código actual. Cuentas GitHub/Vercel, MFA, colaboradores y permisos de integración requieren revisión aparte del propietario.
- No hay librerías externas/CDN, paquetes npm ni claves en los archivos de aplicación revisados. pdf.js es un escritor PDF pequeño propio; no es Mozilla PDF.js. Se depende de los decodificadores del navegador, por lo que conviene actualizarlo.
- .vercelignore excluye .git y documentación Markdown. La revisión de hoy no vuelve a probar todas las rutas sensibles remotas ni todo el historial Git: no se afirma ausencia absoluta de secretos o archivos expuestos fuera de los archivos revisados.
- Errores para usuarios sin rutas del sistema, credenciales ni trazas. La selección se reinicia al solicitar descarga, conservando el PDF temporal para reintentar. El navegador no confirma el guardado efectivo en disco.

## Limitaciones de imágenes grandes

La API nativa recibe una solicitud de reducción y el bitmap retornado se comprueba antes de guardarlo. Su implementación puede utilizar memoria interna adicional; ninguna cifra de MP garantiza funcionar en todos los teléfonos. El método antiguo solo se intenta para fuentes de hasta 26 MP. No se admiten HEIC/HEIF, RAW ni SVG. La reducción pierde detalle; comprobar legibilidad de apuntes en el PDF. No se añadió reconocimiento de texto (OCR).

## Plan

1. Prioridad 1: resolver el rechazo de fotos habituales y evitar volver a decodificar originales grandes (implementado en 1.3; comprobar con originales del usuario en iPhone).
2. Prioridad 2: completar recorrido real de selección/reducción/giro/PDF, contrastar despliegue y probar Safari físico antes de dar por resuelta toda compatibilidad móvil.
3. Prioridad 3: verificar Search Console, enviar sitemap y solicitar indexación; revisar MFA/permisos de cuentas y mantener navegador actualizado. No añadir cuentas, almacenamiento ni analítica para resolver estos problemas.

## Referencias

- Cabeceras observadas: https://securityheaders.com/?q=https%3A%2F%2Ffoto-listo.vercel.app%2F&followRedirects=on
- Reducción nativa: https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap
- Indexación: https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl

Consultar PRUEBAS.md para distinguir comprobaciones automáticas, navegador real y pendientes físicos.
