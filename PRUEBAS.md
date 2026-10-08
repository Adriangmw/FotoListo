# Registro de pruebas — FotoListo

## Versión 1.3 — 7 de octubre de 2026

- Sintaxis app.js: correcta.
- resolution-1.3.cjs: validación de cabeceras JPG/PNG de 24,47, 48,77 y 50 MP; rechazo por encima de 50 MP, lado >16.384, tamaño >30 MiB, formato inválido y archivo corrupto. Opciones de reducción proporcional, cierre de bitmap, alternativa antigua limitada y ausencia de segundo intento completo para originales grandes. Decodificador simulado: no acredita compatibilidad de un teléfono.
- pipeline-1.3.cjs: 15 fotos, presupuestos de originales y copias preparadas, cancelación y liberación, almacenamiento de JPEG preparado, reutilización sin decodificar páginas sin giro, recorrido de giro y recuperación de fallos del generador. APIs de navegador simuladas.
- export-fix.cjs: compartir solo el archivo, reinicio de selección, conservación temporal para reintentos, cancelación de compartir y limpieza al salir. APIs de navegador simuladas.
- Sitio público observado todavía en 1.2 antes de desplegar. Repositorio privado, commit 1533184. Cabeceras verificadas el 7 de octubre: HTTPS, CSP, HSTS, DENY, nosniff, no-referrer y Permissions-Policy; escáner de cabeceras A+.
- Edge real sobre HTTP local: aceptadas juntas cuatro imágenes sintéticas JPEG de 24,47 y 48,77 MP, horizontal, vertical y EXIF 6. Probados orden por botón, giro de 90°, eliminación y creación de PDF de tres páginas. Descarga real de 809.777 bytes; selección vuelve a 0/15 y nombre a Mis fotos, manteniendo opción de reintento. Consola sin errores durante el recorrido.
- Pendiente: validación física de Safari/iPhone con las cuatro fotos originales del usuario, memoria del teléfono y Guardar en Archivos; comprobación mediante datos móviles. Los resultados históricos de abajo no cuentan como pruebas repetidas sobre 1.3.

## Historial 1.2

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

