# FotoListo 1.2

Tus fotos, un solo PDF. Sitio estático: HTML, CSS y JavaScript, sin backend ni dependencias externas.

Sitio: https://foto-listo.vercel.app/
Repositorio: https://github.com/Adriangmw/FotoListo (privado).
Vercel publica automáticamente los cambios de main. El código que ejecuta el navegador es público por naturaleza; no contiene secretos.

## Ejecutar localmente

Desde esta carpeta: `python -m http.server 8765 --bind 127.0.0.1`
Abre http://127.0.0.1:8765 y detén con Ctrl+C. No requiere administrador.
El servidor Python no aplica las cabeceras de vercel.json: compruébalas en la vista previa de Vercel antes de publicar.

## Uso y límites

Selecciona JPG/PNG, ordena con flechas (o arrastrando en computadora), gira, elimina y escribe el nombre. Crea y descarga el PDF. Una foto completa por página A4, orientación automática y margen de 24 puntos.

Hasta 15 fotos, 30 MiB por archivo, 80 MiB acumulados, 24 megapíxeles por imagen y 16 384 píxeles por lado. La interfaz abrevia MiB como MB. Se revisan hasta 15 archivos por selección. JPEG de salida al 92 %, lado largo de hasta 3508 píxeles y transparencia sobre blanco. Límite de 40 MiB de imágenes codificadas para el PDF (el archivo incorpora además una pequeña estructura PDF). No es conversión sin pérdida.

Cancelar proceso espera a que termine la operación de imagen en curso y libera sus recursos. Conserva las fotos ya aceptadas. No interrumpe por la fuerza una decodificación nativa. Los límites reducen el riesgo de falta de memoria, pero no garantizan compatibilidad con todos los dispositivos.

## Privacidad y seguridad

Fotos, miniaturas, nombres y PDF permanecen en memoria del navegador: sin localStorage, IndexedDB, analítica ni peticiones de subida. Se liberan URLs, bitmaps y lienzos. Al salir o regresar desde el historial se limpia la sesión. Al solicitar una descarga se retiran las fotos y se reinicia el nombre; el PDF se conserva temporalmente para reintentar el guardado. Empezar de nuevo, seleccionar otras fotos o salir libera también el PDF. No se borra al ocultar la pestaña, para no interrumpir el menú de compartir del teléfono. El navegador no confirma si se guardó o canceló la descarga. El PDF descargado permanece donde lo guarde el usuario.

Vercel recibe las solicitudes de los archivos de la web y puede registrar información técnica de visitas, no las fotos mediante esta aplicación. vercel.json añade CSP, protección contra marcos, nosniff, política de referencia y restricciones de cámara/micrófono/geolocalización. La CSP en HTML conserva protección básica en servidores locales.

## Cambios 1.2

Cabeceras de seguridad; recuperación si no carga el generador; presupuesto de procesamiento; cancelación; novedades desplegables al pie. Se mantiene © 2026 WILLIAM ADRIAN GUERRA MACARENO.

Consulta PUBLICAR.md y PRUEBAS.md para despliegue y alcance de verificación.

## Corrección de guardado — 2 de octubre de 2026

Guardar o compartir PDF usa la función nativa de compartir archivos cuando está disponible; envía un archivo PDF con nombre, nunca una URL temporal. El usuario elige el destino (por ejemplo, Guardar en Archivos). Si se cancela o falla, se conserva el trabajo. El éxito de esta API no prueba que un archivo haya quedado guardado en disco. Descargar PDF se mantiene como alternativa y abre visores en otra pestaña para conservar el original. En navegadores internos como WhatsApp puede ser necesario abrir la página principal en Safari. No se puede crear un enlace público permanente al PDF sin subirlo a un servidor.
