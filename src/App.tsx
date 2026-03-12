/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useState, useMemo } from 'react';
import { Subasta } from './types';
import { OfferComposition } from './components/OfferComposition';
import { 
  Search, 
  Filter, 
  Clock, 
  Info, 
  ExternalLink, 
  ChevronLeft, 
  Car, 
  Home, 
  Package, 
  AlertCircle,
  TrendingUp,
  User,
  Gavel,
  MapPin,
  Calendar,
  Phone,
  Mail,
  FileText
} from 'lucide-react';
import { formatDistanceToNow, isAfter, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

import { VehiculoSpecs, VehiculoData } from './components/VehiculoSpecs';

// --- Helper Components ---


function CountdownTimer({ endDate }: { endDate: string | null }) {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!endDate) return;

    const targetDate = parseISO(endDate);
    
    const updateTimer = () => {
      const now = new Date();
      if (isAfter(now, targetDate)) {
        setTimeLeft('Finalizada');
        setIsExpired(true);
        return;
      }

      const diff = targetDate.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [endDate]);

  if (!endDate) return null;

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${isExpired ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'}`}>
      <Clock size={16} />
      <span>{timeLeft}</span>
    </div>
  );
}

function FinancialBox({ subasta }: { subasta: Subasta }) {
  const oferta = subasta.financiero.oferta_actual || subasta.financiero.precio_base;

  return (
    <OfferComposition 
      offerAmount={oferta}
      decretoUrl={subasta.decretoUrl}
    />
  );
}

function TabbedDescription({ data }: { data: any }) {
  const tabs = [
    { id: 'judicial', label: 'Info. Judicial', hidden: data.judicial.length === 0 },
    { id: 'financiero', label: 'Gastos', hidden: data.financiero.length === 0 },
    { id: 'preguntas', label: 'Preguntas', hidden: data.preguntas.length === 0 },
    { id: 'videos', label: 'Videos', hidden: data.videos.length === 0 },
    { id: 'ubicacion', label: 'Ubicación', hidden: data.ubicacion.length === 0 },
  ].filter(t => !t.hidden);

  const [activeTab, setActiveTab] = useState(tabs[0]?.id || '');

  const formatLine = (line: string, i: number) => {
    if (line.includes(':')) {
      const [key, ...value] = line.split(':');
      return (
        <div key={i} className="mb-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 text-justify">
          <span className="font-bold text-emerald-800 underline decoration-emerald-300/50 underline-offset-4 shrink-0">{key.trim()}:</span>
          <span className="text-gray-700">{value.join(':').trim()}</span>
        </div>
      );
    }
    return <p key={i} className="mb-3 text-gray-700 text-justify">{line}</p>;
  };

  return (
    <div className="space-y-6">
      <div className="flex border-b border-gray-200 overflow-x-auto no-scrollbar">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.id 
              ? 'border-emerald-600 text-emerald-700' 
              : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-[200px] bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        {activeTab === 'judicial' && (
          <div className="prose prose-emerald max-w-none">
            <div className="space-y-1">
              {data.judicial.map((d: string, i: number) => formatLine(d, i))}
            </div>
          </div>
        )}
        {activeTab === 'financiero' && (
          <div className="prose prose-emerald max-w-none">
            {data.financiero.map((line: string, i: number) => formatLine(line, i))}
          </div>
        )}
        {activeTab === 'preguntas' && (
          <div className="prose prose-emerald max-w-none">
            {data.preguntas.map((line: string, i: number) => <p key={i} className="mb-3 text-gray-700">{line}</p>)}
          </div>
        )}
        {activeTab === 'videos' && (
          <div className="prose prose-emerald max-w-none">
            {data.videos.map((line: string, i: number) => {
              const trimmed = line.trim();
              if (trimmed.startsWith('http')) {
                return (
                  <div key={i} className="mb-6">
                    <video controls className="w-full rounded-xl shadow-md">
                      <source src={trimmed} type="video/mp4" />
                      Tu navegador no soporta el formato de video.
                    </video>
                  </div>
                );
              }
              return <p key={i} className="mb-3 text-gray-700">{line}</p>;
            })}
          </div>
        )}
        {activeTab === 'ubicacion' && (
          <div className="space-y-6">
            <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-xl">
              <MapPin className="text-emerald-600 shrink-0 mt-1" />
              <p className="text-gray-700 font-medium leading-relaxed">{data.ubicacion.join(' - ')}</p>
            </div>
            <div className="w-full h-[400px] rounded-xl overflow-hidden border border-gray-200">
              <iframe
                width="100%"
                height="100%"
                frameBorder="0"
                style={{ border: 0 }}
                src={`https://www.google.com/maps/embed/v1/search?key=${process.env.VITE_GOOGLE_MAPS_API_KEY || ''}&q=${encodeURIComponent(data.ubicacion.join(', '))}`}
                allowFullScreen
              ></iframe>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


// --- Main Views ---

function DetailView({ subasta, onBack }: { subasta: Subasta; onBack: () => void }) {
  const [activeImage, setActiveImage] = useState(0);
  const images = subasta.bien_subastado.imagenes;

  const parseDescription = (rawText: string) => {
    const sections = {
      detalles: [] as string[],
      detallesImportantes: [] as string[],
      structuredDetails: {} as Record<string, string>,
      ubicacion: [] as string[],
      exhibicion: [] as string[],
      informes: [] as string[],
      preguntas: [] as string[],
      videos: [] as string[],
      financiero: [] as string[],
      martillero: [] as string[],
      judicial: [] as string[]
    };

    // Force newlines before known section headers in case the raw text is a single line
    let formattedText = rawText
      .replace(/(Exhibici[oó]n:?)/gi, '\n$1')
      .replace(/(Informes:?)/gi, '\n$1')
      .replace(/(Preguntas al martillero:?)/gi, '\n$1')
      .replace(/(Videos?:?)/gi, '\n$1')
      .replace(/(Composici[oó]n de la pr[oó]xima oferta)/gi, '\n$1')
      .replace(/(Ubicaci[oó]n:?)/gi, '\n$1')
      .replace(/(Informaci[oó]n detallada del veh[ií]culo:?)/gi, '\n$1')
      .replace(/(Descripcion vehiculo:?)/gi, '\n$1')
      .replace(/(Oferta\s+\$)/gi, '\n$1')
      .replace(/(Comisi[oó]n Martillero\s+\$)/gi, '\n$1')
      .replace(/(Servicio de subastas electr[oó]nicas\s+\$)/gi, '\n$1')
      .replace(/(Subtotal a pagar)/gi, '\n$1')
      .replace(/(Porcentaje a abonar:?)/gi, '\n$1');

    // Split by lines and clean
    const lines = formattedText.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    let currentSection = 'detalles';

    lines.forEach(line => {
      const upperLine = line.toUpperCase();
      
      // Ignore documentation lines
      if (upperLine.includes('DOCUMENTACIÓN')) {
        return;
      }

      // Extract email if present
      const emailMatch = line.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
      if (emailMatch) {
        if (!sections.martillero.some(l => l.includes(emailMatch[0]))) {
          sections.martillero.push(`Mail: ${emailMatch[0]}`);
        }
        line = line.replace(emailMatch[0], '').trim();
      }
      
      // Extract phone/contact if present
      const phoneMatch = line.match(/(?:Te\.|Tel\.|Teléfono:?|)\s*(\d{8,15})/i);
      if (phoneMatch) {
        if (!sections.martillero.some(l => l.includes(phoneMatch[1]))) {
          sections.martillero.push(`Tel: ${phoneMatch[1]}`);
        }
        line = line.replace(phoneMatch[1], '').trim();
      }
      
      // Remove contact labels if they are empty or just trailing
      line = line.replace(/(Mail:|Tel:|Te\.|Tel\.|Teléfono:?)\s*[-–]*\s*$/i, '').trim();
      
      // Clean up trailing separators
      line = line.replace(/[-–]\s*$/, '').trim();
      
      // Final check for contact labels
      if (line.match(/^(Mail:|Tel:|Te\.|Tel\.|Teléfono:?)\s*$/i)) return;
      
      if (!line) return;

      if (upperLine.startsWith('EXHIBICION') || upperLine.startsWith('EXHIBICIÓN') || upperLine.includes('DÍAS Y HORARIOS DE EXHIBICIÓN')) {
        currentSection = 'exhibicion';
        sections.exhibicion.push(line.replace(/^(EXHIBICI[OÓ]N:?|D[IÍ]AS Y HORARIOS DE EXHIBICI[OÓ]N:?)/i, '').trim());
      } else if (upperLine.startsWith('INFORMES')) {
        currentSection = 'informes';
        const cleanLine = line.replace(/^INFORMES:?/i, '').trim();
        if (cleanLine) sections.informes.push(cleanLine);
      } else if (upperLine.startsWith('PREGUNTAS AL MARTILLERO')) {
        currentSection = 'preguntas';
      } else if (upperLine.startsWith('VIDEO')) {
        currentSection = 'videos';
        sections.videos.push(line.replace(/^VIDEOS?:?/i, '').trim());
      } else if (upperLine.includes('MARTILLERO') || upperLine.includes('VENDEDOR')) {
        currentSection = 'martillero';
        sections.martillero.push(line);
      } else if (upperLine.includes('PROCESO') || upperLine.includes('VARA') || upperLine.includes('JUEZ') || upperLine.includes('EXEQUENTE') || upperLine.includes('EXECUTADA')) {
        currentSection = 'judicial';
        if (!sections.judicial) sections.judicial = [];
        sections.judicial.push(line);
      } else if (upperLine.includes('COMPOSICIÓN DE LA PRÓXIMA OFERTA') || upperLine.includes('OFERTA') || upperLine.includes('COMISIÓN') || upperLine.includes('SERVICIO DE') || upperLine.includes('SUBTOTAL') || upperLine.includes('PORCENTAJE')) {
        currentSection = 'financiero';
        sections.financiero.push(line);
      } else if (upperLine.startsWith('UBICACION') || upperLine.startsWith('UBICACIÓN') || upperLine.includes('EN CALLE') || upperLine.includes('AVDA')) {
        currentSection = 'ubicacion';
        sections.ubicacion.push(line);
      } else if (currentSection === 'financiero') {
        sections.financiero.push(line);
      } else if (currentSection === 'preguntas') {
        sections.preguntas.push(line);
      } else if (currentSection === 'martillero') {
        sections.martillero.push(line);
      } else if (currentSection === 'judicial') {
        sections.judicial.push(line);
      } else if (currentSection === 'exhibicion') {
        // ... (rest of exhibicion parsing)
      } else if (currentSection === 'ubicacion') {
        if (!sections.ubicacion.includes(line)) sections.ubicacion.push(line);
      } else {
        // Logic to extract structured details
        const keyMap: Record<string, string> = {
          'DOMINIO': 'Dominio',
          'AÑO': 'Año',
          'MARCA': 'Marca',
          'TIPO': 'Tipo',
          'MODELO': 'Modelo',
          'CHASIS': 'Chasis',
          'MOTOR': 'Motor',
          'KM': 'Kilometraje',
          'KILOMETRAJE': 'Kilometraje',
          'COLOR': 'Color',
          'COMBUSTIBLE': 'Combustible'
        };
        
        let found = false;
        for (const [key, label] of Object.entries(keyMap)) {
          if (upperLine.includes(key)) {
            const value = line.split(':').slice(1).join(':').trim() || line.replace(new RegExp(key, 'i'), '').replace(':', '').trim();
            if (value) {
              sections.structuredDetails[label] = value;
              found = true;
              break;
            }
          }
        }
        
        if (!found) {
          if (line.includes(':') || line.length < 50) {
            sections.detallesImportantes.push(line);
          } else {
            sections.detalles.push(line);
          }
        }
      }
    });


    // Ensure location has province
    if (sections.ubicacion.length > 0) {
      const fullLocation = sections.ubicacion.join(' ').toUpperCase();
      if (!fullLocation.includes('ENTRE RÍOS') && !fullLocation.includes('ENTRE RIOS')) {
        sections.ubicacion.push('Entre Ríos');
      }
    }
    
    return sections;
  };


  const filteredDescription = subasta.bien_subastado.descripcion_completa
    .split('\n')
    .filter(l => !l.toUpperCase().includes('DOCUMENTACIÓN'))
    .filter(l => !l.toUpperCase().match(/DOCUMENTACIÓN\s*\d+:/))
    .filter(l => !l.match(/\.(pdf|doc|docx|xls|xlsx)$/i))
    .join('\n');

  const data = parseDescription(filteredDescription);
  if (subasta.bien_subastado.videos && subasta.bien_subastado.videos.length > 0) {
    data.videos = subasta.bien_subastado.videos;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header Navigation */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-emerald-600 transition-colors font-medium"
          >
            <ChevronLeft size={20} />
            Volver al listado
          </button>
          <div className="hidden md:block">
            <CountdownTimer endDate={subasta.fechas_y_lugar.fecha_fin} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Content */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              {images.length > 0 ? (
                <div className="relative">
                  <img 
                    src={images[activeImage]} 
                    alt={`${subasta.bien_subastado.titulo} - Imagen ${activeImage + 1}`}
                    className="w-full h-[400px] md:h-[500px] object-contain bg-gray-100"
                    referrerPolicy="no-referrer"
                  />
                  {images.length > 1 && (
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 px-4">
                      {images.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveImage(idx)}
                          className={`w-3 h-3 rounded-full transition-all ${activeImage === idx ? 'bg-emerald-600 w-8' : 'bg-white/80 hover:bg-white'}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-[400px] bg-gray-100 flex items-center justify-center text-gray-400">
                  <Package size={64} />
                </div>
              )}
              
              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 p-4 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${activeImage === idx ? 'border-emerald-600' : 'border-transparent'}`}
                    >
                      <img src={img} alt="Thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              )}
              
              <div className="p-8">
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-wider">
                    {subasta.bien_subastado.tipo}
                  </span>
                  <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold uppercase tracking-wider">
                    {subasta.fechas_y_lugar.estado}
                  </span>
                </div>
                
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
                  {subasta.bien_subastado.titulo}
                </h1>

                <div className="space-y-6">
                  {subasta.vehiculo && (
                    <div className="border-t border-gray-100 pt-6">
                      <VehiculoSpecs vehiculo={subasta.vehiculo} />
                    </div>
                  )}
                  <div className="border-t border-gray-100 pt-6">
                    <TabbedDescription data={data} />
                  </div>
                  <div className="border-t border-gray-100 pt-6">
                    <button
                      onClick={() => alert(filteredDescription)}
                      className="text-sm text-gray-500 hover:text-emerald-700 underline"
                    >
                      Ver texto original legal
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Martillero Contact Info */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <User size={20} className="text-emerald-600" /> Martillero Responsable
              </h4>
              <div className="flex items-start gap-3">
                <div>
                  <p className="text-sm font-bold text-gray-900">{subasta.martillero.nombre}</p>
                  <p className="text-xs text-gray-500">Matrícula: {subasta.martillero.matricula}</p>
                  <p className="text-sm text-gray-600 mt-2 flex items-center gap-1">
                    <Phone size={14} /> {subasta.martillero.telefono}
                  </p>
                  {data.martillero.find((l: string) => l.startsWith('Mail:')) && (
                    <p className="text-sm text-emerald-700 font-medium mt-1 flex items-center gap-1">
                      <Mail size={14} /> {data.martillero.find((l: string) => l.startsWith('Mail:'))}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Legal Notice */}
            <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex gap-4">
              <AlertCircle className="text-red-500 shrink-0" size={24} />
              <div className="space-y-2">
                <h4 className="font-bold text-red-900">Aviso Legal Importante</h4>
                <p className="text-sm text-red-800 leading-relaxed text-justify">
                  Las comisiones y gastos adicionales mencionados en esta plataforma corresponden exclusivamente al servicio de subastas electrónicas. Otros conceptos como impuestos (sellos, tasas), honorarios de transferencia u otros gastos derivados de la normativa provincial son ajenos a este servicio y deben ser consultados en el decreto oficial de la subasta.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Financial & Actions */}
          <div className="lg:col-span-4 space-y-6">
            <div className="md:hidden">
              <CountdownTimer endDate={subasta.fechas_y_lugar.fecha_fin} />
            </div>
            
            <FinancialBox subasta={subasta} />

            <div className="bg-emerald-900 text-white rounded-2xl p-6 shadow-lg shadow-emerald-900/20">
              <h4 className="font-bold mb-2 flex items-center gap-2">
                <TrendingUp size={18} />
                Ofertas en Tiempo Real
              </h4>
              <p className="text-sm text-emerald-100 mb-6 leading-relaxed">
                Para ver las ofertas actualizadas al segundo y participar de la puja, debe iniciar sesión en el portal oficial.
              </p>
              <a 
                href={subasta.metadatos_origen.url_origen} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 bg-white text-emerald-900 rounded-xl font-bold hover:bg-emerald-50 transition-colors"
              >
                Ir a e-subastas
                <ExternalLink size={18} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState<Subasta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<string>('TODOS');
  const [search, setSearch] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    // Check URL for ID on load
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) setSelectedId(id);

    fetch('/api/test-scrape')
      .then(res => res.json())
      .then(result => {
        if (result.success) {
          // Inject mock vehiculo data for demonstration purposes based on the user's prompt
          const enrichedData = result.data.map((s: Subasta) => {
            if (s.bien_subastado.tipo.toUpperCase() === 'VEHICULO' || s.bien_subastado.titulo.toUpperCase().includes('KANGOO')) {
              return {
                ...s,
                vehiculo: {
                  datos_registrales: {
                    dominio: "AA848SH",
                    marca: "RENAULT",
                    modelo: "KANGOO PH3 CONFORT 1.6",
                    anio: 2016,
                    motor: "K4MJ730Q185571",
                    chasis: "8A1FC1315HL586905"
                  },
                  estado_fisico: {
                    kilometraje: 65953,
                    color: "Plata",
                    tiene_llave: false,
                    condicion_general: "Regular",
                    observaciones_danos: "El vehículo NO TIENE BATERIA. TIENE EL PARABRISAS DELANTERO RAJADO."
                  },
                  ficha_tecnica: {
                    combustible: "Nafta",
                    transmision: "Manual",
                    tipo_vehiculo: "Furgón"
                  },
                  estado_legal: {
                    deudas_informadas: "Patente $150.000, Multas $25.000",
                    radicacion: "Paraná, Entre Ríos"
                  }
                }
              };
            }
            return s;
          });
          setData(enrichedData);
        } else {
          setError(result.error);
        }
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const selectedSubasta = useMemo(() => data.find(s => s.id_interno === selectedId), [data, selectedId]);

  const filteredData = data.filter(s => {
    const matchesType = activeType === 'TODOS' || s.bien_subastado.tipo === activeType;
    const matchesSearch = s.bien_subastado.titulo.toLowerCase().includes(search.toLowerCase()) || 
                          s.bien_subastado.descripcion_completa.toLowerCase().includes(search.toLowerCase()) ||
                          s.datos_expediente.nro_expediente.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleSelect = (id: string) => {
    setSelectedId(id);
    window.history.pushState({}, '', `?id=${id}`);
  };

  const handleBack = () => {
    setSelectedId(null);
    window.history.pushState({}, '', window.location.pathname);
  };

  if (selectedId && selectedSubasta) {
    return <DetailView subasta={selectedSubasta} onBack={handleBack} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-emerald-900 text-white pt-20 pb-32 px-4">
        <div className="max-w-7xl mx-auto text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight">
            SUBASTAS <span className="text-emerald-400">ENTRE RÍOS</span>
          </h1>
          <p className="text-emerald-100 max-w-2xl mx-auto text-lg">
            Portal unificado de subastas judiciales electrónicas. Información actualizada y transparente para inversores y ciudadanos.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 -mt-16 pb-20">
        {/* Search & Filter Bar */}
        <div className="bg-white rounded-3xl shadow-xl shadow-emerald-900/5 p-4 md:p-6 mb-12 space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text"
                placeholder="Buscar por título, descripción o expediente..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
            <div className="flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100 overflow-x-auto no-scrollbar">
              {['TODOS', 'VEHICULO', 'INMUEBLE', 'OTROS'].map((type) => (
                <button
                  key={type}
                  onClick={() => setActiveType(type)}
                  className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                    activeType === type 
                    ? 'bg-white text-emerald-700 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {type === 'VEHICULO' ? 'Vehículos' : type === 'INMUEBLE' ? 'Inmuebles' : type === 'OTROS' ? 'Otros' : 'Todos'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
            <p className="text-gray-500 font-medium animate-pulse">Sincronizando con el portal judicial...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-100 rounded-3xl p-12 text-center">
            <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
            <h3 className="text-xl font-bold text-red-900 mb-2">Error de Conexión</h3>
            <p className="text-red-700">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredData.length > 0 ? filteredData.map((subasta) => (
              <div 
                key={subasta.id_interno} 
                className="group bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-64 overflow-hidden">
                  {subasta.bien_subastado.imagenes[0] ? (
                    <img 
                      src={subasta.bien_subastado.imagenes[0]} 
                      alt={subasta.bien_subastado.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-300">
                      <Package size={48} />
                    </div>
                  )}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-gray-900 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                      {subasta.bien_subastado.tipo}
                    </span>
                  </div>
                  <div className="absolute bottom-4 right-4">
                    <CountdownTimer endDate={subasta.fechas_y_lugar.fecha_fin} />
                  </div>
                </div>

                <div className="p-6 flex-grow flex flex-col">
                  <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                    {subasta.bien_subastado.titulo}
                  </h2>
                  <p className="text-sm text-gray-500 mb-6 line-clamp-2 leading-relaxed">
                    {subasta.bien_subastado.descripcion_completa}
                  </p>
                  
                  <div className="mt-auto pt-6 border-t border-gray-50 flex items-end justify-between">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Oferta Actual</p>
                      <p className="text-2xl font-black text-emerald-600">
                        {subasta.financiero.oferta_actual.toLocaleString('es-AR', { style: 'currency', currency: subasta.financiero.moneda })}
                      </p>
                    </div>
                    <button 
                      onClick={() => handleSelect(subasta.id_interno)}
                      className="px-6 py-3 bg-gray-900 text-white rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-gray-900/10 active:scale-95"
                    >
                      Ver Detalles
                    </button>
                  </div>
                </div>
              </div>
            )) : (
              <div className="col-span-full py-20 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
                  <Search size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No se encontraron subastas</h3>
                <p className="text-gray-500">Intenta ajustar los filtros o la búsqueda para encontrar lo que necesitas.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm font-medium">
            © 2026 Portal de Subastas Judiciales - Entre Ríos. Datos obtenidos del portal oficial.
          </p>
        </div>
      </footer>
    </div>
  );
}
