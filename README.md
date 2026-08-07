# Plantilla de tienda Papelera Crear

Abrí `index.html` en cualquier navegador para ver la tienda. No requiere instalación ni servidor.

## Personalización rápida

- **Productos, precios e imágenes:** editá el arreglo `products` al comienzo de `app.js`.
- **Marca, textos y secciones:** editá directamente `index.html`.
- **Datos de contacto y redes:** están al final de `index.html`, dentro de `footer`.
- **Colores y tipografías:** están concentrados al comienzo de `styles.css`, en `:root`.
- **Imágenes:** son URLs de ejemplo externas. Reemplazalas por tus propias fotos o rutas locales.

## Cobros con Mercado Pago

La tienda está preparada para cobrar mediante Checkout Pro. Antes de publicar:

1. Descomprimí el ZIP y subí todos sus archivos a un repositorio nuevo de GitHub. Deben incluirse `netlify.toml` y la carpeta `netlify` completa.
2. En Netlify, conectá ese repositorio de GitHub a tu sitio. Esto permite a Netlify detectar y publicar el conector de pago.
3. En Netlify, abrí tu sitio y entrá a **Site configuration → Environment variables**.
4. Agregá `MERCADOPAGO_ACCESS_TOKEN` y pegá ahí tu Access Token privado. Nunca lo agregues a `app.js`.
5. Publicá de nuevo el sitio desde Netlify y verificá que aparezca `create-preference` dentro de la pestaña **Functions**.
6. Hacé una compra de prueba desde la web. El botón **Finalizar compra** te llevará a Mercado Pago.

Para cambiar precios de forma segura, actualizá cada producto tanto en `app.js` como en `netlify/functions/create-preference.mjs`.

## Carrito

El carrito, los filtros, el newsletter y el botón de pago funcionan en el navegador cuando se publica con Netlify y se configura Mercado Pago.
