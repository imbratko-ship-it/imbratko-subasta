import React from 'react';
import { Home, MapPin, Maximize, FileText, Activity, DollarSign, AlertTriangle } from 'lucide-react';
import { InmuebleData } from '../types';

const DataField = ({ label, value }: { label: string, value: string | null | undefined }) => (
  <div>
    <p className="text-xs text-gray-500 uppercase tracking-wider">{label}</p>
    <p className={`font-bold ${value ? 'text-gray-900' : 'text-gray-400 italic'}`}>
      {value || '(NO SE INFORMA)'}
    </p>
  </div>
);

export function InmuebleSpecs({ inmueble }: { inmueble: InmuebleData }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Datos del Inmueble */}
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Home size={20} className="text-emerald-600" />
            Detalles del Inmueble
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DataField label="Superficie" value={inmueble.superficie} />
            <DataField label="Matrícula / Partida" value={inmueble.matricula_catastral} />
            <div className="col-span-1 sm:col-span-2">
              <p className="text-xs text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <MapPin size={14} /> Ubicación Física
              </p>
              <p className="font-bold text-gray-900">{inmueble.ubicacion_fisica || '(NO SE INFORMA)'}</p>
            </div>
          </div>
        </div>

        {/* Estado y Ocupación */}
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Activity size={20} className="text-emerald-600" />
            Estado y Ocupación
          </h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider">Estado de Ocupación</p>
              <div className={`mt-1 inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${
                inmueble.estado_ocupacion?.toLowerCase().includes('desocupado') 
                  ? 'bg-emerald-100 text-emerald-700' 
                  : inmueble.estado_ocupacion 
                    ? 'bg-amber-100 text-amber-700' 
                    : 'bg-gray-100 text-gray-600'
              }`}>
                {inmueble.estado_ocupacion || '(NO SE INFORMA)'}
              </div>
            </div>
            <div className="bg-white/60 rounded-xl p-4 border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                <FileText size={14} /> Nota Importante
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                La información sobre ocupación y estado es referencial según el edicto judicial. Se recomienda la constatación física si el juzgado lo permite.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Estado Legal y Deudas */}
      <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <DollarSign size={100} className="text-blue-500" />
        </div>
        <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2 relative z-10">
          <FileText size={20} className="text-blue-600" />
          Estado Legal y Deudas
        </h3>
        <div className="space-y-4 relative z-10">
          {inmueble.deudas_informadas && inmueble.deudas_informadas.includes('$') ? (
            <div className="bg-white/60 rounded-xl p-4 border border-blue-100 flex gap-3">
              <AlertTriangle className="text-blue-500 shrink-0" size={20} />
              <div>
                <p className="text-xs text-blue-700/70 uppercase tracking-wider mb-1">Deudas Detectadas</p>
                <p className="font-bold text-blue-900 text-sm">{inmueble.deudas_informadas}</p>
              </div>
            </div>
          ) : (
            <div className="bg-white/60 rounded-xl p-4 border border-blue-100">
              <p className="text-xs text-blue-700/70 uppercase tracking-wider mb-1">Información de Deudas</p>
              <p className="text-sm text-blue-800 font-medium">
                {inmueble.deudas_informadas || 'Consultar deudas en el portal oficial'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
