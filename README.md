# FotoListo 1.4

[Aplicación](https://foto-listo.vercel.app/) · [Código](https://github.com/Adriangmw/FotoListo)

FotoListo convierte imágenes en un PDF ordenado y permite conservar la estructura de una entrega entre sesiones. Las fotos y el PDF se procesan en el dispositivo. La nube guarda nombres, secciones, orden, rotaciones y anotaciones. Al cambiar de dispositivo hay que asociar las imágenes de nuevo.

## Arquitectura y privacidad

La interfaz llama a POST /api/data en el mismo origen. El servidor valida solicitudes y claves de acceso. Supabase mantiene proyectos y páginas con relaciones y transacciones. Atlas guarda plantillas de secciones variables y anotaciones. Al crear un proyecto desde una plantilla, el servidor lee Atlas y genera las páginas en PostgreSQL. Cada nota referencia el proyecto y la página por UUID.

Las conexiones usan TLS con verificación de certificados. Conserva el enlace de edición como una contraseña. Quien lo tenga puede modificar el proyecto. No incluyas enlaces privados en evidencias. Usa roles limitados a la aplicación y restringe las IP de Atlas cuando la infraestructura lo permita.

## Ejecución

1. Instala Node 22 o posterior, pnpm y Edge para las pruebas. Ejecuta pnpm install --frozen-lockfile.
2. Para una instalación nueva, aplica supabase/001_proyectos_paginas.sql una vez y configura el acceso del servidor. Copia .env.example a .env y completa las variables solo en el servidor. Para desarrollo usa APP_ORIGIN=http://127.0.0.1:8774.
3. Inicializa una base vacía con pnpm setup:atlas usando permisos de configuración. Para la operación normal utiliza un usuario de aplicación. No repitas la inicialización en producción.
4. Inicia con pnpm dev. Ejecuta pnpm test con motores locales y pnpm build para generar dist. La primera prueba puede descargar el motor local de MongoDB.
5. En Vercel configura las mismas variables por entorno y el origen HTTPS exacto sin diagonal final. Despliega el repositorio completo con la función api/data.js. La carpeta dist sola permite únicamente la conversión local.

## Demostración

Crea una plantilla de dos secciones, genera un proyecto y añade una nota a una página. Cambia el nombre, gira la página y edita la nota. Recarga y verifica la persistencia. Asocia fotos, genera el PDF y revisa el orden. Elimina únicamente los datos de la demostración y verifica su ausencia en ambas bases.
