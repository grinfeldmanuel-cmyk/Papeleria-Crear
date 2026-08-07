// Esta función se ejecuta de forma segura en Netlify.
// La clave privada de Mercado Pago se lee desde MERCADOPAGO_ACCESS_TOKEN.

const catalog = {
  1: { title: 'Block de acuarela A4', unit_price: 16800 },
  2: { title: 'Set de marcadores pastel', unit_price: 24500 },
  3: { title: 'Cartón gris 1 mm', unit_price: 8900 },
  4: { title: 'Cuaderno punteado A5', unit_price: 14200 },
  5: { title: 'Regla metálica 30 cm', unit_price: 9700 },
  6: { title: 'Lápiz portaminas 0.5', unit_price: 11800 },
  7: { title: 'Papel calco A3', unit_price: 12400 },
  8: { title: 'Cutter de precisión', unit_price: 13900 }
};

export default async (request) => {
  if (request.method !== 'POST') {
    return new Response('Método no permitido', { status: 405 });
  }

  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  const siteUrl = process.env.URL || process.env.SITE_URL;
  if (!accessToken || !siteUrl) {
    return Response.json({ error: 'Falta configurar Mercado Pago o la URL del sitio en Netlify.' }, { status: 500 });
  }

  try {
    const { items } = await request.json();
    if (!Array.isArray(items) || items.length === 0) {
      return Response.json({ error: 'El carrito está vacío.' }, { status: 400 });
    }

    // Los precios se toman del catálogo del servidor, no del navegador.
    const preferenceItems = items.map(({ id, qty }) => {
      const product = catalog[id];
      const quantity = Number(qty);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        throw new Error('El carrito contiene un producto inválido.');
      }
      return { id: String(id), title: product.title, quantity, currency_id: 'ARS', unit_price: product.unit_price };
    });

    const paymentResponse = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: preferenceItems,
        back_urls: {
          success: `${siteUrl}/pago-exitoso.html`,
          pending: `${siteUrl}/pago-pendiente.html`,
          failure: `${siteUrl}/pago-error.html`
        },
        auto_return: 'approved',
        external_reference: `papelera-crear-${Date.now()}`
      })
    });

    const preference = await paymentResponse.json();
    if (!paymentResponse.ok || !preference.init_point) {
      console.error('Mercado Pago:', preference);
      return Response.json({ error: 'No se pudo iniciar el pago. Revisá la configuración de Mercado Pago.' }, { status: 502 });
    }
    return Response.json({ checkoutUrl: preference.init_point });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message || 'No se pudo procesar el pedido.' }, { status: 400 });
  }
};
