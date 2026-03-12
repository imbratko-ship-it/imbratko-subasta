import React from 'react';

interface OfferCompositionProps {
  offerAmount: number;
  decretoUrl: string | null;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
  }).format(amount);
};

export const OfferComposition: React.FC<OfferCompositionProps> = ({
  offerAmount,
  decretoUrl,
}) => {
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm max-w-md space-y-6">
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <span className="text-green-600">●</span> Última oferta registrada
        </h2>
        
        <div className="bg-indigo-600 p-6 rounded-lg text-white text-center">
          <p className="text-sm font-semibold uppercase opacity-90">Monto actual</p>
          <p className="text-4xl font-bold mt-2">{formatCurrency(offerAmount)}</p>
        </div>

        <div className="p-4 bg-gray-50 border border-gray-200 rounded text-sm text-gray-700 space-y-3">
          <p className="font-semibold text-gray-900">Nota importante sobre costos finales:</p>
          <p>
            El valor final de adjudicación está sujeto a comisiones, impuestos (sellos, tasas) y gastos que son determinados por la normativa provincial vigente y el decreto específico de cada subasta.
          </p>
          <p>
            Para obtener la liquidación exacta y los conceptos aplicables a esta subasta, <strong>por favor consulte el detalle de costos en el sitio oficial del Portal de Subastas</strong> antes de realizar su oferta.
          </p>
        </div>
      </div>

      <div className="space-y-4 pt-6 border-t border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Documentación oficial</h2>
        {decretoUrl && (
          <a href={decretoUrl} target="_blank" rel="noopener noreferrer" className="block w-full text-center bg-white border-2 border-indigo-600 text-indigo-600 py-2 rounded-lg font-semibold hover:bg-indigo-50">
            Ver decreto oficial (Edicto)
          </a>
        )}
      </div>
    </div>
  );
};
