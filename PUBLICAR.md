# Publicar FotoListo

El repositorio privado Adriangmw/FotoListo está conectado con el proyecto foto-listo en Vercel. El dominio público es https://foto-listo.vercel.app/. Las actualizaciones de main generan despliegues automáticos.

## Preparar un cambio

1. Mantén index.html, styles.css, app.js, pdf.js y vercel.json en la raíz del repositorio. Incluye .gitignore y .vercelignore; no subas ZIP, fotos ni PDFs de prueba.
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
