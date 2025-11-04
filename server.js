const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: "*" }));
app.use(express.json());

// Validar API key
if (!process.env.GEMINI_API_KEY) {
  console.error('❌ ERROR: Falta GEMINI_API_KEY en .env');
  process.exit(1);
}

// Inicializar Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Función para obtener productos desde API externa
const obtenerProductos = async () => {
  try {
    const response = await fetch('http://localhost:3000/productos?limit=100');

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    // ✅ Convertir respuesta a JSON
    const data = await response.json();
console.log(data)
    // ✅ Acceder correctamente a los productos
    const productos = await data.data;

    console.log("ver resultado aca!!!!", productos);

    return productos;
  } catch (error) {
    console.error('Error al obtener productos:', error);

    // Fallback con productos básicos en caso de error
    return [
      { id: 1, nombre: "Producto no disponible", descripcion: "API de productos no disponible", precio: 0 }
    ];
  }
};


// Base de conocimiento completa de Mundo Bebé
const textos = {
  EMPRESA: `Mundo Bebé es tu tienda online especializada en productos para bebés y familias. 
           Ofrecemos productos de calidad con garantía y excelente atención al cliente.
           Ubicados en La Calera, Córdoba, con envíos a todo el país.
           
           Contacto:
           📧 contacto@mundobebe.com
           📱 WhatsApp: +54 9 351 xxx-xxxx
           ⏰ Atención: Lunes a Viernes 9 a 18hs, Sábados 9 a 13hs`,

  ENVIOS: `ENVÍOS Y ENTREGAS:
           
           🚚 Envíos a toda Argentina con Correo Argentino y transportes privados
           
           ⏰ Tiempos de entrega:
           - AMBA: 24-48 horas
           - Interior del país: 3-7 días hábiles
           
           💰 Costos de envío:
           - ¡ENVÍO GRATIS en compras superiores a $50.000!
           - CABA y GBA: $3.500 promedio
           - Interior: $4.500 a $8.000 (según ubicación y peso)
           
           📦 Retiro en local:
           - Disponible en La Calera, Córdoba
           - Listo en 24hs generalmente
           - Horario: Lun-Vie 9-18hs, Sáb 9-13hs
           
           📱 Seguimiento:
           - Número de tracking por email y WhatsApp
           - Rastrealo en la web del correo o en "Mis Pedidos"`,

  PAGOS: `FORMAS DE PAGO:
           
           💳 Medios aceptados:
           - Todas las tarjetas de crédito y débito (Visa, Mastercard, Amex, Cabal)
           - Transferencia bancaria
           - Mercado Pago
           - Efectivo en punto de retiro
           - Transacciones 100% seguras y encriptadas
           
           💰 Financiación:
           - Hasta 12 cuotas sin interés con tarjetas participantes
           - Las opciones se muestran en el checkout
           
           🧾 Facturación:
           - Factura A y B disponibles
           - Se emite automáticamente según situación fiscal
           - Recibís la factura por email en 48hs`,

  PRODUCTOS: `PRODUCTOS Y STOCK:
           
           💲 Precios:
           - Todos los precios incluyen IVA
           - Sin sorpresas en el checkout
           
           📦 Stock:
           - Stock actualizado en tiempo real
           - "Avisarme cuando llegue" para productos sin stock
           
           🏬 Compras por mayor:
           - Descuentos especiales disponibles
           - Mínimo 10 unidades por producto
           - Contacto: mayoristas@mundobebe.com
           
           🍼 Sobre pañales:
           - No tienen vencimiento, sí fecha de fabricación
           - Productos de reciente fabricación
           - Recomendación: usar dentro de 2 años`,

  CAMBIOS: `CAMBIOS Y DEVOLUCIONES:
           
           ⏰ Plazo: 30 días corridos desde la recepción
           
           ✅ Condiciones:
           - Producto sin abrir
           - Empaque original
           - Comprobante de compra
           
           💸 Costos:
           - Envío de devolución por cuenta del cliente
           - Excepto productos defectuosos o error nuestro
           
           📝 Proceso:
           1. Ingresá a "Mis Pedidos"
           2. Seleccioná "Solicitar cambio/devolución"
           3. Completá el formulario
           4. Respuesta en 24hs hábiles
           
           💰 Reembolsos:
           - Verificación: 3-5 días hábiles
           - Tarjeta: 1-2 resúmenes
           - Transferencia: 48-72hs hábiles`
};

// Controlador principal del chatbot
const controladorConsultaIA = async (req, res) => {
  try {
    const { pregunta } = req.body;
    
    if (!pregunta || pregunta.trim() === '') {
      return res.status(400).json({ error: 'Pregunta vacía' });
    }

    console.log('Pregunta:', pregunta);

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Paso 1: Clasificación más detallada
    const clasificacion = await model.generateContent(
      `Clasifica esta pregunta sobre Mundo Bebé y responde SOLO con una de estas categorías:
      
      PRODUCTOS: preguntas sobre artículos, precios, stock, pañales, productos para bebés
      ENVIOS: entregas, tiempos, costos de envío, seguimiento, retiro en local
      PAGOS: medios de pago, cuotas, financiación, facturación
      CAMBIOS: devoluciones, cambios, garantías, reembolsos
      EMPRESA: información general, contacto, horarios, ubicación
      
      Pregunta: ${pregunta}`
    );

    const categoria = clasificacion.response.text().trim().toUpperCase();
    console.log('Categoría:', categoria);

    // Paso 2: Preparar contexto según categoría
    let contexto = '';
    
    if (categoria.includes('PRODUCTOS')) {
      // Obtener productos desde la API externa
      const productos = await obtenerProductos();
      let listaProductos = 'PRODUCTOS DISPONIBLES:\n';
      productos.forEach(p => {
        listaProductos += `- ${p.nombre}: $${p.precio.toLocaleString()}`;
        if (p.descripcion) {
          listaProductos += ` - ${p.descripcion}`;
        }
        listaProductos += '\n';
      });
      contexto = `${textos.PRODUCTOS}\n\n${listaProductos}`;
    } 
    else if (categoria.includes('ENVIOS')) {
      contexto = textos.ENVIOS;
    }
    else if (categoria.includes('PAGOS')) {
      contexto = textos.PAGOS;
    }
    else if (categoria.includes('CAMBIOS')) {
      contexto = textos.CAMBIOS;
    }
    else {
      contexto = textos.EMPRESA;
    }

    // Paso 3: Generar respuesta personalizada
    const respuestaFinal = await model.generateContent(
      `Eres el asistente virtual de Mundo Bebé, una tienda online de productos para bebés en Argentina.
      
      INFORMACIÓN DISPONIBLE:
      ${contexto}
      
      INSTRUCCIONES:
      - Responde de manera amigable y profesional pero solo saluda, si te saludan
      - Usa la información proporcionada
      - Si no tienes la información específica, dilo claramente
      - Incluye emojis cuando sea apropiado para hacerlo más amigable
      - Mantén el tono cálido y cercano, apropiado para familias
      
      PREGUNTA DEL CLIENTE: ${pregunta}
      
      Respuesta:`
    );

    const respuesta = respuestaFinal.response.text();
    console.log('Respuesta:', respuesta);

    res.json({
      respuesta: respuesta,
      categoria: categoria,
      empresa: "Mundo Bebé"
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: 'Error del servidor',
      mensaje: error.message
    });
  }
};

// Rutas
app.post('/api/consultaIA', controladorConsultaIA);

app.get('/api/test', (req, res) => {
  res.json({ 
    mensaje: 'Backend Mundo Bebé funcionando', 
    empresa: 'Mundo Bebé - Productos para bebés'
  });
});

app.get('/api/test-ai', async (req, res) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent("Di: Mundo Bebé AI funcionando correctamente");
    
    res.json({
      mensaje: 'Gemini conectado para Mundo Bebé',
      respuesta: result.response.text(),
      modelo: 'gemini-2.5-flash'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error Gemini',
      detalles: error.message
    });
  }
});

// Endpoint para obtener productos (ahora desde API externa)
app.get('/api/productos', async (req, res) => {
  try {
    const productos = await obtenerProductos();
    res.json({
      productos: productos,
      total: productos.length,
      fuente: 'API externa (localhost:3000)'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error al obtener productos',
      mensaje: error.message
    });
  }
});

// Endpoint para obtener información de la empresa
app.get('/api/info-empresa', (req, res) => {
  res.json({
    nombre: "Mundo Bebé",
    descripcion: "Tienda online especializada en productos para bebés",
    ubicacion: "La Calera, Córdoba",
    contacto: {
      email: "contacto@mundobebe.com",
      whatsapp: "+54 9 351 xxx-xxxx",
      horarios: "Lun-Vie 9-18hs, Sáb 9-13hs"
    },
    servicios: [
      "Envíos a todo el país",
      "Envío gratis en compras +$50.000",
      "30 días para cambios y devoluciones",
      "Hasta 12 cuotas sin interés",
      "Retiro en local disponible"
    ]
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor Mundo Bebé en puerto ${PORT}`);
  console.log(`📡 API Chatbot: http://localhost:${PORT}/api/consultaIA`);
  console.log(`🧪 Test AI: http://localhost:${PORT}/api/test-ai`);
  console.log(`🍼 Productos: http://localhost:${PORT}/api/productos`);
  console.log(`ℹ️  Info empresa: http://localhost:${PORT}/api/info-empresa`);
  console.log(`🔗 API productos externa: http://localhost:3000/productos`);
});