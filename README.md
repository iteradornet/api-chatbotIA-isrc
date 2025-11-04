# Chatbot Backend con Gemini AI

Backend simple para un chatbot inteligente que utiliza Google Gemini AI para responder preguntas categorizadas sobre una empresa.

## Características

- ✨ Clasificación automática de preguntas (PRODUCTOS, ENVIOS, VARIOS)
- 🤖 Integración con Google Gemini AI
- 📦 Respuestas contextualizadas según la categoría
- 🛡️ Manejo de errores robusto
- 🔍 Búsqueda en productos simulados

## Instalación

1. **Clona o descarga los archivos**

2. **Instala las dependencias:**
```bash
npm install
```

3. **Configura las variables de entorno:**
   - Edita el archivo `.env`
   - Agrega tu API key de Google Gemini:
   ```
   GEMINI_API_KEY=tu_api_key_aqui
   ```
   - Obtén tu API key en: https://makersuite.google.com/app/apikey

4. **Inicia el servidor:**
```bash
# Modo desarrollo (con auto-reload)
npm run dev

# Modo producción
npm start
```

## Uso

### Endpoint principal
```
POST http://localhost:3001/api/consultaIA
```

### Ejemplo de request:
```javascript
const data = {
  pregunta: "¿Cuánto cuesta el mouse gaming?"
};

const response = await axios.post('http://localhost:3001/api/consultaIA', data);
console.log(response.data.respuesta);
```

### Ejemplo de response:
```json
{
  "respuesta": "El Mouse Gaming RGB tiene un precio de $45.50 y tenemos 23 unidades en stock.",
  "categoria": "PRODUCTOS"
}
```

## Endpoints disponibles

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/consultaIA` | Procesa preguntas del chatbot |
| GET | `/api/test` | Verifica que el servidor funcione |
| GET | `/api/productos` | Obtiene lista de productos |

## Categorías de preguntas

### PRODUCTOS
- Preguntas sobre artículos específicos
- Consultas de precios y stock
- Características de productos

### ENVIOS
- Tiempos de entrega
- Costos de envío
- Zonas de cobertura
- Seguimiento de pedidos

### VARIOS
- Información general de la empresa
- Políticas y garantías
- Atención al cliente

## Estructura del proyecto

```
chatbot-backend/
├── server.js          # Servidor principal
├── package.json       # Dependencias y scripts
├── .env              # Variables de entorno
└── README.md         # Documentación
```

## Personalización

### Modificar productos
Edita el array `productos` en `server.js`:

```javascript
const productos = [
  { id: 1, nombre: "Tu producto", precio: 99.99, stock: 10 },
  // Agrega más productos...
];
```

### Cambiar textos de la empresa
Modifica el objeto `textos` en `server.js`:

```javascript
const textos = {
  VARIOS: "Tu información de empresa...",
  ENVIOS: "Tu información de envíos...",
  PRODUCTOS: "Tu texto para productos..."
};
```

## Integración con React

### Código de ejemplo para el frontend:

```javascript
import axios from 'axios';

const ChatBot = () => {
  const [pregunta, setPregunta] = useState('');
  const [respuesta, setRespuesta] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!pregunta.trim()) return;
    
    setLoading(true);
    try {
      const data = { pregunta };
      const response = await axios.post('http://localhost:3001/api/consultaIA', data);
      setRespuesta(response.data.respuesta);
    } catch (error) {
      setRespuesta('Error al procesar la consulta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <input 
        value={pregunta}
        onChange={(e) => setPregunta(e.target.value)}
        placeholder="Escribe tu pregunta..."
      />
      <button onClick={handleSubmit} disabled={loading}>
        {loading ? 'Procesando...' : 'Enviar'}
      </button>
      {respuesta && <p>{respuesta}</p>}
    </div>
  );
};
```

## Problemas comunes

### Error: "API key not found"
- Verifica que el archivo `.env` tenga la variable `GEMINI_API_KEY`
- Asegúrate de que la API key sea válida

### Error: "models/gemini-1.5-flash is not found"
- El backend usa automáticamente `gemini-pro` que es más estable
- Si persiste el error, verifica tu API key

### Error de CORS
- El backend ya incluye configuración CORS
- Si persiste, verifica que el frontend use la URL correcta

### Puerto ocupado
- Cambia el puerto en `.env`: `PORT=3002`
- O usa otro puerto disponible

## Verificación de funcionamiento

### 1. Prueba básica del servidor:
```
GET http://localhost:3001/api/test
```

### 2. Prueba de conexión con Gemini AI:
```
GET http://localhost:3001/api/test-ai
```

### 3. Prueba del chatbot:
```
POST http://localhost:3001/api/consultaIA
Body: {"pregunta": "¿Qué productos tienen?"}
```

## Próximos pasos

- [ ] Integrar base de datos real (MongoDB, PostgreSQL)
- [ ] Agregar autenticación
- [ ] Implementar cache para respuestas frecuentes
- [ ] Agregar logging avanzado
- [ ] Crear tests unitarios

## Licencia

ISC