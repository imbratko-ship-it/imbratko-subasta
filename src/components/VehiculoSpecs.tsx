import React from 'react';
import { Key, Fuel, AlertTriangle, FileText, MapPin, Settings, Car, Activity, DollarSign } from 'lucide-react';

export interface VehiculoData {
  datos_registrales?: {
    dominio?: string | null;
    marca?: string | null;
    modelo?: string | null;
    anio?: number | null;
    motor?: string | null;
    chasis?: string | null;
  };
  estado_fisico?: {
    kilometraje?: number | null;
    color?: string | null;
    tiene_llave?: boolean | null;
    condicion_general?: string | null;
    observaciones_danos?: string | null;
  };
  ficha_tecnica?: {
    combustible?: string | null;
    transmision?: string | null;
    tipo_vehiculo?: string | null;
  };
  estado_legal?: {
    deudas_informadas?: string | null;
    radicacion?: string | null;
  };
}

const DataField = ({ label, value, unit = '' }: { label: string, value: string | number | null | undefined, unit?: string }) => (
  <div>
    <p className="text-xs text-gray-500 uppercase tracking-wider">{label}</p>
    <p className={`font-bold ${value ? 'text-gray-900' : 'text-gray-400 italic'}`}>
      {value ? `${value}${unit}` : '(NO SE INFORMA)'}
    </p>
  </div>
);

export function VehiculoSpecs({ vehiculo }: { vehiculo: VehiculoData }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Datos Registrales */}
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FileText size={20} className="text-emerald-600" />
            Datos Registrales
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <DataField label="Dominio" value={vehiculo.datos_registrales?.dominio} />
            <DataField label="Año" value={vehiculo.datos_registrales?.anio} />
            <div className="col-span-2">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Marca y Modelo</p>
              <p className="font-bold text-gray-900">
                {vehiculo.datos_registrales?.marca || '(NO SE INFORMA)'} {vehiculo.datos_registrales?.modelo || ''}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Motor</p>
              <p className="font-bold text-gray-900 text-sm break-all">{vehiculo.datos_registrales?.motor || '(NO SE INFORMA)'}</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Chasis</p>
              <p className="font-bold text-gray-900 text-sm break-all">{vehiculo.datos_registrales?.chasis || '(NO SE INFORMA)'}</p>
            </div>
          </div>
        </div>

        {/* Ficha Técnica */}
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Settings size={20} className="text-emerald-600" />
            Ficha Técnica
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <DataField label="Combustible" value={vehiculo.ficha_tecnica?.combustible} />
            <DataField label="Transmisión" value={vehiculo.ficha_tecnica?.transmision} />
            <div className="col-span-2">
              <p className="text-xs text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <Car size={14} /> Tipo de Vehículo
              </p>
              <p className="font-bold text-gray-900">{vehiculo.ficha_tecnica?.tipo_vehiculo || '(NO SE INFORMA)'}</p>
            </div>
            <DataField label="Kilometraje" value={vehiculo.estado_fisico?.kilometraje} unit=" km" />
            <DataField label="Color" value={vehiculo.estado_fisico?.color} />
            <DataField label="Combustible" value={vehiculo.ficha_tecnica?.combustible} />
            <DataField label="Transmisión" value={vehiculo.ficha_tecnica?.transmision} />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Estado Físico y Daños */}
        <div className="bg-red-50 rounded-2xl p-6 border border-red-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <AlertTriangle size={100} className="text-red-500" />
          </div>
          <h3 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2 relative z-10">
            <AlertTriangle size={20} className="text-red-600" />
            Estado Físico y Daños
          </h3>
          <div className="grid grid-cols-2 gap-4 relative z-10 mb-4">
            <DataField label="Condición General" value={vehiculo.estado_fisico?.condicion_general} />
            <div>
              <p className="text-xs text-red-700/70 uppercase tracking-wider flex items-center gap-1">
                <Key size={14} /> Llaves
              </p>
              <p className="font-bold text-red-900">
                {vehiculo.estado_fisico?.tiene_llave === true ? 'Sí posee' : vehiculo.estado_fisico?.tiene_llave === false ? 'No posee' : '(NO SE INFORMA)'}
              </p>
            </div>
          </div>
          <div className="relative z-10 bg-white/60 rounded-xl p-4 border border-red-100">
            <p className="text-xs text-red-700/70 uppercase tracking-wider mb-1">Observaciones / Daños</p>
            <p className="font-medium text-red-900 text-sm leading-relaxed">
              {vehiculo.estado_fisico?.observaciones_danos || '(NO SE INFORMA)'}
            </p>
          </div>
        </div>

        {/* Estado Legal */}
        <div className="bg-orange-50 rounded-2xl p-6 border border-orange-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <DollarSign size={100} className="text-orange-500" />
          </div>
          <h3 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2 relative z-10">
            <DollarSign size={20} className="text-orange-600" />
            Estado Legal y Deudas
          </h3>
          <div className="space-y-4 relative z-10">
            <DataField label="Radicación" value={vehiculo.estado_legal?.radicacion} />
            
            {vehiculo.estado_legal?.deudas_informadas ? (
              <div className="bg-white/60 rounded-xl p-4 border border-orange-100 flex gap-3">
                <AlertTriangle className="text-orange-500 shrink-0" size={20} />
                <div>
                  <p className="text-xs text-orange-700/70 uppercase tracking-wider mb-1">Deudas Informadas</p>
                  <p className="font-bold text-orange-900 text-sm">{vehiculo.estado_legal.deudas_informadas}</p>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 flex gap-3">
                <p className="text-xs text-emerald-800 leading-relaxed">
                  ✅ Nada que informar / Sin deudas mencionadas.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
