# Publicar FotoListo

El repositorio privado Adriangmw/FotoListo está conectado con el proyecto foto-listo en Vercel. El dominio público es https://foto-listo.vercel.app/. Las actualizaciones de main generan despliegues automáticos.

## Preparar un cambio

1. Mantén index.html, styles.css, app.js, pdf.js, vercel.json, robots.txt y sitemap.xml en la raíz del repositorio. Incluye .gitignore y .vercelignore; no subas ZIP, fotos ni PDFs de prueba.
2. Prueba la versión localmente. Para cambios sensibles, usa una rama y una vista previa de Vercel antes de combinar a main.
3. Revisa el commit y el estado Ready en Vercel. Comprueba el dominio de producción y sus cabeceras, no solo la vista previa.
4. Si hay una regresión, revierte el commit o usa Instant Rollback en Vercel tras identificar el despliegue estable.

## Configuración

Preset Other; raíz ./; salida .; sin instalación ni compilación. No hay variables de entorno necesarias ni servicios de almacenamiento. vercel.json contiene las cabeceras de seguridad para todas las rutas; no elimines las restricciones para resolver un problema sin investigar su causa.

## Acceso a las cuentas

Inicia sesión personalmente en GitHub y Vercel; no compartas contraseñas ni códigos. Recomendado: MFA, acceso mínimo de colaboradores y autorización de la integración únicamente al repositorio necesario. Estas opciones de cuenta requieren revisión del propietario; no se ha cambiado MFA ni permisos al actualizar la aplicación.

## Verificación en teléfono

Apaga Wi-Fi y abre el dominio público por datos móviles. Selecciona fotos JPG/PNG, cambia orden y giro, elimina una y descarga el PDF. Ábrelo en Archivos/Descargas para comprobar páginas y orientación. Verifica Cancelar proceso con una selección que tarde lo suficiente y abre/cierra Actualización reciente. Sal tras la descarga y vuelve: la selección debe estar vacía. Anota modelo, navegador y versión. Una emulación de ancho móvil no sustituye esta prueba.

En iPhone, abre la raíz del sitio en Safari, crea el PDF y pulsa Guardar o compartir PDF → Guardar en Archivos. No uses como enlace compartible la dirección temporal de un visor. Cancela una vez y verifica que puedas reintentar. Al solicitar descarga, la selección debe vaciarse sin salir de la pestaña.

Para 1.3, usa las cuatro fotos originales que fallaron (sin enviarlas por mensajería, que puede reducirlas). Comprueba sus dimensiones en Fotos → Información. Selecciónalas juntas; verifica que se acepten si cumplen 50 MP, 30 MiB por archivo y 80 MiB en total. Revisa que el texto sea legible en el PDF, que no esté deformado y que el giro sea correcto. Repite en Safari con las otras aplicaciones cerradas si faltara memoria.

## Aparecer en Google

El título y la descripción no envían automáticamente la página a Google ni garantizan posición o indexación. robots.txt permite rastrear y anuncia sitemap.xml; el mapa solo incluye la página pública, nunca imágenes ni PDFs temporales.

1. Abre https://search.google.com/search-console e inicia sesión con tu cuenta Google.
2. Añade una propiedad de tipo Prefijo de URL: https://foto-listo.vercel.app/.
3. Elige el método de verificación HTML que ofrezca Google. Añade el archivo de verificación exacto en la raíz o la etiqueta que te proporcione en index.html; no inventes el código. Publica el cambio antes de pulsar Verificar.
4. En Sitemaps, envía https://foto-listo.vercel.app/sitemap.xml.
5. En Inspección de URLs, introduce la raíz y solicita indexación. Revisa ahí el estado posteriormente; no hay un plazo ni una posición garantizados.

Documentación: https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl
