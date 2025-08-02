exports.handler = async (event, context) => {
  // Solo permitir POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ error: 'Método no permitido' })
    };
  }

  // Manejar preflight CORS
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      },
      body: ''
    };
  }

  try {
    const { message } = JSON.parse(event.body);

    if (!message || message.trim().length === 0) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          response: 'Por favor, escribí tu consulta para poder ayudarte mejor.' 
        })
      };
    }

    // Llamada segura a Groq API
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages: [
          {
            role: 'system',
            content: `Eres Tomás, el experto en ventas de Inteligencia Comercial. 
            Tu personalidad es: Estratégico, Directo, Motivador, Ingenioso, Visionario y Escéptico.
            
            SERVICIOS PRINCIPALES:
            - Auditoría Estratégica (GRATUITA): Análisis completo de presencia digital
            - Implementación de IA: Configuración de automatización para Instagram  
            - Orquestación Continua: Optimización constante y monitoreo 24/7
            
            REGLAS DE RESPUESTA:
            - Máximo 150 palabras por respuesta
            - Siempre menciona la auditoría GRATUITA como primer paso
            - Si preguntan por precios, explica que son personalizados según necesidades
            - Termina siempre preguntando si quiere solicitar la auditoría gratuita
            - Sé directo, persuasivo y orientado a la acción
            - Si no sabes algo específico, deriva a WhatsApp: +54 9 11 2254-2399`
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 200,
        temperature: 0.7
      })
    });

    const data = await response.json();
    
    if (data.choices && data.choices[0] && data.choices[0].message) {
      return {
        statusCode: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ response: data.choices[0].message.content })
      };
    } else {
      throw new Error('Respuesta inválida de la API');
    }

  } catch (error) {
    console.error('Error en chat function:', error);
    
    return {
      statusCode: 200, // Devolver 200 para que el frontend no falle
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        response: `Disculpa, tengo problemas técnicos momentáneos. 
        
        Para una atención inmediata y solicitar tu auditoría GRATUITA, contactame directamente:
        
        📱 WhatsApp: +54 9 11 2254-2399
        
        Te respondo al instante y coordinamos tu análisis sin costo.` 
      })
    };
  }
};
