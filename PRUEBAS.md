# Verificación de FotoListo 1.0

Realizada el 27 de septiembre de 2026 con Microsoft Edge (Chromium) mediante automatización del navegador. Se usaron imágenes de prueba sintéticas; no fotos personales.

## Resultado

- Selección de varios JPG y PNG; miniaturas y contador correctos.
- Cambio de orden mediante subir/bajar y arrastrar tarjetas en computadora.
- Giro de 90°, 180° y 270°, eliminación y desactivación de controles en los extremos.
- Nombre personalizado y nombre vacío con alternativa `Mis fotos.pdf`.
- Generación, progreso al 100 % y descarga real capturada por el navegador.
- Rechazo de JPG dañado, extensión inválida, resolución excesiva y archivo mayor de 30 MB.
- Selección de más de 15 archivos: se conservan hasta 15 y se explica lo omitido.
- Fallo de memoria simulado: mensaje visible, controles recuperados y ningún PDF parcial ofrecido.
- Invalidación del PDF y su progreso después de editar fotos; liberación de las URL temporales.
- Apertura directa de `index.html` mediante `file://` y generación de PDF funcional.
- Vista de escritorio de 1440 px y celular de 390 px, temas claro y oscuro; comprobación de ancho de 320 px sin desplazamiento horizontal.
- No se observaron solicitudes externas, errores JavaScript ni uso de almacenamiento web. Inspección del código sin llamadas a IndexedDB.

## Inspección independiente del PDF

Se reabrieron los PDFs descargados con `pypdf` y se renderizaron con PDFium:

- Una imagen por página; dimensiones A4 correctas.
- Márgenes mínimos de 24 puntos y proporciones conservadas, sin recortar.
- Comparación de píxeles con el original para los cuatro giros.
- Páginas horizontales y verticales según el giro; orientación EXIF respetada.
- Transparencia PNG sobre blanco.
- Revisión visual de las nueve páginas producidas en tres PDFs de prueba.

Las capturas de la entrega contienen archivos sintéticos, no contenido precargado en el sitio.

## Límites de esta validación

Las vistas de celular se probaron ajustando el tamaño del navegador. No se probó en un teléfono físico ni en Safari/iOS o Firefox reales. No se provocó un agotamiento real de toda la memoria del equipo; el fallo se simuló. El comportamiento de abrir/guardar descargas depende del navegador.

El ZIP original no estaba disponible; no se pudo verificar su contenido. El sitio permanece local y no fue publicado.

## Correcciones de la revisión 1.0

- Pulsar FotoListo no navega ni cambia el tema. El modo oscuro se activa únicamente con el icono, aunque el sistema use tema oscuro.
- Limpieza al salir y al restaurar desde el historial; después de solicitar la descarga, también al ocultarse la pestaña.
- Cancelación de trabajo pendiente para que la carga o generación no vuelva a colocar fotos o PDFs después de salir.
- Verificados en Edge: descarga real, navegación de salida y regreso, cero URL temporales tras limpiar y campos restablecidos. Los eventos de caché de historial y visibilidad, y la salida durante operaciones pendientes, también se probaron mediante eventos simulados.

## Revalidación para GitHub y Vercel — 28 de septiembre de 2026

Los cuatro archivos de aplicación se compararon mediante SHA-256 con la última versión corregida: idénticos, sin cambios de funciones ni diseño. La carpeta de publicación responde en la raíz `/` por HTTP local.

Se ejecutaron otra vez las suites de navegador sobre esta entrega: selección JPG/PNG; subir/bajar; arrastre en escritorio; giros; eliminar; nombre personalizado y vacío; generación y descarga real; progreso; límite de 15 fotos; archivos dañados, formato inválido, exceso de resolución y 30 MB; modo claro/oscuro y nombre sin navegación; tamaños de 320, 390 y 1440 px; liberación de URL temporales; salida/regreso; cancelación de operaciones pendientes; ausencia de solicitudes externas y almacenamiento web. Fallo de memoria, eventos de visibilidad y restauración de caché de historial comprobados mediante simulación, no mediante agotamiento real de memoria.

Se reabrieron y renderizaron los PDFs descargados: A4, una imagen por página, márgenes, proporciones completas, cuatro giros, EXIF y transparencia sobre blanco. No se observaron errores JavaScript en las suites.

Estas pruebas son locales en Edge/Chromium automatizado. No equivalen a verificar la integración GitHub/Vercel ni el sitio público: esas comprobaciones están PENDIENTES por falta de sesión Vercel y repositorio accesible. El usuario indicó haber revisado el apartado móvil, pero no hay registro del modelo, navegador, red ni descarga en un teléfono físico. iPhone/Safari real, Android/Chrome real y acceso por datos móviles siguen PENDIENTES. Ver PUBLICAR.md para los pasos exactos.

## Versión 1.1 — 1 de octubre de 2026
Cambio de versión visible y atribución © 2026 WILLIAM ADRIAN GUERRA MACARENO. Sin cambios en app.js ni pdf.js. El usuario confirmó pruebas en móvil y PC de giro, eliminación, descarga y bloqueo al alcanzar el límite. No especificó modelo de teléfono, navegador ni conexión con datos móviles.
