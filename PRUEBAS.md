# Registro de pruebas — FotoListo 1.2

Fecha: 1 de octubre de 2026. Estado: verificación local antes de despliegue. El resultado publicado se comunica aparte tras comprobar Vercel y el dominio público.

## Verificado en esta actualización

- Sintaxis de app.js y pdf.js con Node.
- Pruebas aisladas en memoria del código real: generador ausente, constructor que falla, cancelación durante decodificación y liberación de recursos, presupuesto acumulado antes de decodificar, límite de 15 fotos, rechazo de más de 24 MP y límite de imágenes del PDF. Archivo de pruebas de desarrollo: work/tests/release-1.2.cjs (no se publica).
- Edge real sobre HTTP local con las mismas cabeceras de vercel.json: JPG/PNG, orden por botones, giro, eliminación, rechazo de JPG dañado y cabecera de resolución excesiva, creación y descarga real.
- PDF descargado reabierto con pypdf: dos páginas A4 verticales según el giro elegido.
- Sin errores de consola durante ese recorrido. Panel de novedades abre y muestra versión 1.2. Ancho móvil de 320 px sin desbordamiento horizontal.

## Pruebas anteriores

En 1.0 se verificaron arrastre en escritorio, cuatro giros, EXIF, transparencia y liberación de URLs. En 1.1 el usuario confirmó funcionamiento en móvil y PC, giro, eliminación, descarga y límite de fotos. Es evidencia histórica, no una repetición de todas esas pruebas sobre 1.2.

## Pendientes y límites

Revalidar 1.2 en teléfonos físicos: Safari/iOS y Chrome/Android, con modelo y versión identificados; acceso por datos móviles; comportamiento de descarga al cambiar de aplicación. La cancelación y fallos de recursos se prueban también mediante simulación, no con agotamiento deliberado de memoria. No se garantiza que todos los equipos puedan procesar los límites máximos. La revisión de MFA, permisos de cuentas y protocolos TLS no forma parte de estas pruebas de aplicación.

## Corrección de exportación — 2 de octubre de 2026

Pruebas aisladas del código real: compartir únicamente File PDF con nombre; éxito limpia la selección y conserva el PDF para reintentos; cancelar o fallar conserva las fotos; descarga reinicia selección/nombre; Empezar de nuevo revoca el PDF; navegación durante compartir no recupera datos antiguos. Prueba: work/tests/export-fix.cjs. Suite release-1.2.cjs también pasa. La hoja nativa Guardar en Archivos en iPhone físico queda pendiente: una simulación no la sustituye.

Edge local, 2 de octubre: descarga real Prueba reinicio octubre 2.pdf, contador 0/15 y nombre Mis fotos sin cambiar de pestaña; PDF reabierto con pypdf, una página A4. Sin errores de consola durante el recorrido.

