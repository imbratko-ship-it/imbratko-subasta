import axios from 'axios';
import * as cheerio from 'cheerio';
import axiosRetry from 'axios-retry';
import { VehiculoData } from './components/VehiculoSpecs';

/**
 * Función genérica para extraer datos de vehículos desde el texto del edicto.
 * Implementa la regla de "Cero Hallucination": si no encuentra el dato, retorna null.
 */
export function extractVehicleData(text: string): VehiculoData {
  const findMatch = (regex: RegExp): string | null => {
    const match = text.match(regex);
    return match ? match[1].trim() : null;
  };

  // 1. Extracción Dinámica (Cero Hardcodeo)
  const dominio = findMatch(/(?:Dominio|Patente|Chapa)[\s:.-]*([A-Z0-9]{6,7})\b/i);
  const marca = findMatch(/(?:Marca)[\s:.-]*([A-Za-z0-9\s]+?)(?=\s*(?:Modelo|Tipo|Año|Motor|Chasis|Dominio|Patente|KM|Kilometraje|Kms|,|\.|$))/i);
  const modelo = findMatch(/(?:Modelo)[\s:.-]*([A-Za-z0-9\s]+?)(?=\s*(?:Marca|Tipo|Año|Motor|Chasis|Dominio|Patente|KM|Kilometraje|Kms|,|\.|$))/i);
  const tipo = findMatch(/(?:Tipo)[\s:.-]*([A-Za-z0-9\s]+?)(?=\s*(?:Marca|Modelo|Año|Motor|Chasis|Dominio|Patente|KM|Kilometraje|Kms|,|\.|$))/i);
  
  const anioMatch = findMatch(/(?:Año)[\s:.-]*(\d{4})\b/i);
  const anio = anioMatch ? parseInt(anioMatch, 10) : null;

  const motor = findMatch(/(?:Motor N°|Motor Nro|Motor)[\s:.-]*([A-Za-z0-9]+)\b/i);
  const chasis = findMatch(/(?:Chasis N°|Chasis Nro|Chasis)[\s:.-]*([A-Za-z0-9]+)\b/i);

  const kilometrajeMatch = findMatch(/(?:KM|Kilometraje|Kms)[\s:.-]*([\d.,]+)\b/i);
  const kilometraje = kilometrajeMatch ? parseInt(kilometrajeMatch.replace(/[.,]/g, ''), 10) : null;

  // 2. Regla estricta para Estado Legal / Deudas
  let deudas_informadas = "Para conocer el estado de deudas y condiciones de dominio, el comprador debe revisar la documentación adjunta en el portal oficial.";
  
  const deudaRegex = /((?:Deuda|Multa|Patente adeudada)[^.]*?\$\s*[\d.,]+[^.]*)/i;
  const deudaMatch = text.match(deudaRegex);
  if (deudaMatch) {
    deudas_informadas = deudaMatch[1].trim();
  }

  // 3. Mapeo al Objeto
  return {
    datos_registrales: {
      dominio: dominio || null,
      marca: marca || null,
      modelo: modelo || null,
      anio: anio,
      motor: motor || null,
      chasis: chasis || null,
    },
    estado_fisico: {
      kilometraje: kilometraje,
      color: null,
      tiene_llave: null,
      condicion_general: null,
      observaciones_danos: null,
    },
    ficha_tecnica: {
      combustible: null,
      transmision: null,
      tipo_vehiculo: tipo || null,
    },
    estado_legal: {
      deudas_informadas: deudas_informadas,
      radicacion: null,
    }
  };
}
axiosRetry(axios, {
  retries: 3,
  retryDelay: (retryCount) => {
    return retryCount * 2000; // Espera 2s, 4s, 6s entre reintentos
  },
  retryCondition: (error) => {
    return axiosRetry.isNetworkOrIdempotentRequestError(error) || error.response?.status === 429;
  },
});

// Modelo de datos estandarizado
export interface SubastaEstandarizada {
  id_interno: string;
  metadatos_origen: {
    provincia: string;
    fuente: string;
    url_origen: string;
    tipo_extraccion: string;
    numero_boletin: string | null;
  };
  datos_expediente: {
    caratula: string;
    nro_expediente: string;
    juzgado: string;
    acreedor: string;
    deudor: string;
  };
  fechas_y_lugar: {
    modalidad: string;
    estado: string;
    fecha_inicio: string | null;
    fecha_fin: string | null;
    fecha_subasta_presencial: string | null;
    lugar_remate: string;
  };
  financiero: {
    moneda: string;
    precio_base: number;
    oferta_actual: number;
    garantia_participacion: number;
    incremento_minimo: number;
    deudas_impuestos: string;
  };
  bien_subastado: {
    tipo: string;
    titulo: string;
    descripcion_completa: string;
    vehiculo: any;
    imagenes: string[];
    videos: string[];
  };
  martillero: {
    nombre: string;
    matricula: string;
    telefono: string;
  };
  decreto_url: string | null;
}

const BASE_URL = "https://subastas.jusentrerios.gob.ar";

/**
 * Extrae todos los IDs de las subastas usando la API oculta del portal.
 */
async function extractAllIds(): Promise<number[]> {
  const allIds: number[] = [];
  let offset = 0;
  const limit = 50;
  
  console.log("Consultando API de búsqueda de subastas...");
  
  while (true) {
    try {
      const url = `${BASE_URL}/api/good_search/?limit=${limit}&offset=${offset}`;
      console.log(`Obteniendo listado desde offset ${offset}...`);
      
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json'
        }
      });
      
      const results = response.data.results;
      if (!results || results.length === 0) {
        break;
      }
      
      for (const item of results) {
        if (item.id) {
          allIds.push(item.id);
        }
      }
      
      // Si no hay 'next' o devolvió menos del límite, terminamos
      if (!response.data.next || results.length < limit) {
        break;
      }
      
      offset += limit;
      
      // Pequeña pausa
      await new Promise(resolve => setTimeout(resolve, 500));
      
    } catch (error: any) {
      console.error(`Error obteniendo la lista de subastas en offset ${offset}:`, error.response?.data || error.message || error);
      break;
    }
  }
  
  return allIds;
}

/**
 * Extrae los detalles de una subasta individual usando la API y los mapea al modelo estandarizado.
 */
async function extractDetails(id: number): Promise<SubastaEstandarizada | null> {
  const url = `${BASE_URL}/api/public_good/${id}/`;
  
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json'
      }
    });
    
    const data = response.data;
    
    // Limpiar HTML de la descripción usando cheerio
    let descripcionLimpia = data.description || "";
    if (descripcionLimpia) {
      // Reemplazar etiquetas de bloque con saltos de línea para preservar la estructura
      descripcionLimpia = descripcionLimpia
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n\n')
        .replace(/<\/div>/gi, '\n')
        .replace(/<\/li>/gi, '\n');
      
      const $ = cheerio.load(descripcionLimpia);
      descripcionLimpia = $('body').text().trim()
        .replace(/[ \t]+/g, ' ') // Solo reemplaza espacios múltiples y tabs por un espacio
        .replace(/\n\s*\n/g, '\n\n'); // Normaliza múltiples saltos de línea a dos
    }
    
    // Inferir tipo de bien con un sistema robusto de puntuación y prioridad de título
    let tipoBien = "OTROS";
    const title = (data.name || "").toLowerCase();
    const description = (data.description || "").toLowerCase();
    
    // 1. Reglas estrictas basadas en el TÍTULO (alta prioridad)
    // Usamos boundaries (\b) para evitar falsos positivos
    const titleVehiculoRegex = /\b(auto|autos|automovil|automoviles|automóvil|automóviles|automotor|automotores|vehiculo|vehiculos|vehículo|vehículos|camioneta|camionetas|pick-up|pick up|moto|motos|motocicleta|motocicletas|furgon|furgones|furgón|utilitario|utilitarios|acoplado|acoplados|semirremolque|semirremolques|tractor|tractores|rodado|rodados|renault|ford|chevrolet|volkswagen|vw|fiat|peugeot|toyota|honda|yamaha|suzuki|kawasaki|bmw|mercedes|audi|nissan|citroen|citroën|kangoo|gol|corsa|clio|hilux|ranger|amarok)\b/i;
    const titleInmuebleRegex = /\b(inmueble|inmuebles|casa|casas|lote|lotes|terreno|terrenos|departamento|departamentos|depto|deptos|ph|cochera|cocheras|campo|campos|fraccion|fracciones|fracción|quinta|quintas|local|locales|vivienda|viviendas|edificio|edificios|galpon|galpones|galpón|deposito|depositos|depósito|depósitos|nave industrial|naves industriales|unidad funcional|unidades funcionales|parcela|parcelas|finca|fincas)\b/i;

    if (titleVehiculoRegex.test(title) && !titleInmuebleRegex.test(title)) {
      tipoBien = "VEHICULO";
    } else if (titleInmuebleRegex.test(title) && !titleVehiculoRegex.test(title)) {
      tipoBien = "INMUEBLE";
    } else {
      // 2. Sistema de puntuación basado en título y descripción (para casos ambiguos)
      let scoreVehiculo = 0;
      let scoreInmueble = 0;
      const textToSearch = title + " " + description;

      // Palabras clave específicas de vehículos con sus pesos
      const vehiculoKeywords = [
        { word: 'dominio', weight: 3 }, { word: 'patente', weight: 3 }, { word: 'chasis', weight: 2 },
        { word: 'motor', weight: 2 }, { word: 'automotor', weight: 3 }, { word: 'modelo', weight: 1 },
        { word: 'marca', weight: 1 }, { word: 'sedan', weight: 2 }, { word: 'hatchback', weight: 2 },
        { word: 'km', weight: 1 }, { word: 'kilometros', weight: 1 }, { word: 'rodado', weight: 2 }
      ];

      // Palabras clave específicas de inmuebles con sus pesos
      const inmuebleKeywords = [
        { word: 'partida inmobiliaria', weight: 3 }, { word: 'mensura', weight: 3 }, { word: 'superficie', weight: 2 },
        { word: 'metros cuadrados', weight: 2 }, { word: 'm2', weight: 2 }, { word: 'hectareas', weight: 2 },
        { word: 'manzana', weight: 2 }, { word: 'parcela', weight: 2 }, { word: 'folio', weight: 2 },
        { word: 'tomo', weight: 2 }, { word: 'finca', weight: 3 }, { word: 'edificado', weight: 2 },
        { word: 'construido', weight: 2 }, { word: 'plano', weight: 1 }, { word: 'matricula', weight: 1 }
      ];

      vehiculoKeywords.forEach(k => {
        const matches = textToSearch.match(new RegExp(`\\b${k.word}\\b`, 'gi'));
        if (matches) scoreVehiculo += matches.length * k.weight;
      });

      inmuebleKeywords.forEach(k => {
        const matches = textToSearch.match(new RegExp(`\\b${k.word}\\b`, 'gi'));
        if (matches) scoreInmueble += matches.length * k.weight;
      });

      // Sumar puntos extra si el título tiene alguna palabra clave (aunque haya conflicto)
      if (titleVehiculoRegex.test(title)) scoreVehiculo += 5;
      if (titleInmuebleRegex.test(title)) scoreInmueble += 5;

      // Decisión final basada en el puntaje
      if (scoreVehiculo > scoreInmueble && scoreVehiculo >= 3) {
        tipoBien = "VEHICULO";
      } else if (scoreInmueble > scoreVehiculo && scoreInmueble >= 3) {
        tipoBien = "INMUEBLE";
      } else {
        tipoBien = "OTROS";
      }
    }
    
    // Extraer imágenes
    const imagenes = (data.photos || []).map((p: any) => p.url).filter(Boolean);
    if (imagenes.length === 0 && data.mini_photo) {
      imagenes.push(data.mini_photo);
    }
    
    // Calcular incremento mínimo
    const precioActual = parseFloat(data.price || "0");
    const proximaOferta = parseFloat(data.next_offer || "0");
    let incrementoMinimo = proximaOferta - precioActual;
    if (incrementoMinimo < 0) incrementoMinimo = 0;
    
    // Formatear impuestos/deudas
    const deudasImpuestos = data.taxes && data.taxes.length > 0 
      ? data.taxes.map((t: any) => `${t.nombre}: ${t.monto}`).join(' | ')
      : "No especificado";
    
    return {
      id_interno: `er-${data.id}`,
      metadatos_origen: {
        provincia: "Entre Ríos",
        fuente: "Justicia Entre Ríos - Portal Electrónico",
        url_origen: `${BASE_URL}${data.uri || `/product/er/${data.id}/`}`,
        tipo_extraccion: "API",
        numero_boletin: null
      },
      datos_expediente: {
        caratula: data.decree?.title || data.name || "No especificada",
        nro_expediente: data.decree?.proceeding || "No especificado",
        juzgado: data.decree?.vendor?.name || "No especificado",
        acreedor: "No especificado",
        deudor: "No especificado"
      },
      fechas_y_lugar: {
        modalidad: "ELECTRONICA",
        estado: data.status || "EN_CURSO",
        fecha_inicio: data.start_date || null,
        fecha_fin: data.end_date || null,
        fecha_subasta_presencial: null,
        lugar_remate: "Portal Web"
      },
      financiero: {
        moneda: data.currency?.code || "ARS",
        precio_base: parseFloat(data.base_price || data.price || "0"),
        oferta_actual: precioActual, 
        garantia_participacion: parseFloat(data.warranty || "0"), 
        incremento_minimo: incrementoMinimo, 
        deudas_impuestos: deudasImpuestos
      },
      bien_subastado: {
        tipo: tipoBien,
        titulo: data.name || "Sin título",
        descripcion_completa: descripcionLimpia,
        vehiculo: {},
        imagenes: imagenes,
        videos: data.video ? [data.video] : (data.videos || [])
      },
      martillero: {
        nombre: data.auctioneer?.name || "Martillero Oficial",
        matricula: data.auctioneer?.doc || "No especificada",
        telefono: data.auctioneer?.phone || "No especificado"
      },
      decreto_url: data.decree?.file || null
    };
  } catch (error: any) {
    console.error(`Error procesando detalle de la subasta ${id}:`, error.message);
    return null; // Retorna null para que el Promise.all no falle por completo
  }
}

/**
 * Función principal que orquesta el scraping.
 * Utiliza la API oculta del portal para obtener los datos estructurados.
 */
export async function scrapeEntreRios(): Promise<SubastaEstandarizada[]> {
  console.log("Iniciando scraping de Entre Ríos (Modo API JSON)...");
  
  try {
    const ids = await extractAllIds();
    console.log(`Se encontraron ${ids.length} subastas. Extrayendo detalles en paralelo...`);
    
    const subastasDetalladas: SubastaEstandarizada[] = [];
    
    // Procesar en lotes (chunks) de a 3 para no saturar el servidor
    const chunkSize = 3;
    for (let i = 0; i < ids.length; i += chunkSize) {
      const chunk = ids.slice(i, i + chunkSize);
      console.log(`Procesando lote ${Math.floor(i / chunkSize) + 1} de ${Math.ceil(ids.length / chunkSize)}...`);
      
      const promises = chunk.map(id => extractDetails(id));
      const results = await Promise.all(promises);
      
      for (const res of results) {
        if (res) subastasDetalladas.push(res);
      }
      
      // Pequeña pausa entre lotes para ser amigables con el servidor
      if (i + chunkSize < ids.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    console.log(`Scraping finalizado. Se extrajeron ${subastasDetalladas.length} subastas estandarizadas.`);
    
    return subastasDetalladas;
  } catch (error) {
    console.error("Error crítico en scrapeEntreRios:", error);
    throw error;
  }
}
