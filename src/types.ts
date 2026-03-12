import { VehiculoData } from './components/VehiculoSpecs';

export interface Subasta {
  id_interno: string;
  metadatos_origen: { url_origen: string };
  datos_expediente: { caratula: string; nro_expediente: string; juzgado: string };
  fechas_y_lugar: { estado: string; fecha_inicio: string | null; fecha_fin: string | null; lugar_remate: string };
  financiero: { precio_base: number; oferta_actual: number; moneda: string; garantia_participacion: number; incremento_minimo: number; deudas_impuestos: string };
  bien_subastado: { tipo: string; titulo: string; descripcion_completa: string; imagenes: string[]; videos: string[] };
  martillero: { nombre: string; matricula: string; telefono: string };
  decretoUrl: string | null;
  vehiculo?: VehiculoData;
}
