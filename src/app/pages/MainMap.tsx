import { useState, useContext, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, MapPin, AlertTriangle, ShieldAlert, X, PhoneCall, Navigation, Bike, Send, Route, Menu, Settings, User, History, LogOut } from 'lucide-react';
import { UserContext } from '../context/UserContext';
import { toast } from 'sonner';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix leaflet icon default issues
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const CURRENT_POS: [number, number] = [4.6097, -74.0817]; // Bogotá

// Mock nearby users
const MOCK_USERS = [
  { id: 1, lat: 4.6150, lng: -74.0850, name: 'Laura Gómez', distance: '1.2 km', time: '5 min', role: 'user' },
  { id: 2, lat: 4.6050, lng: -74.0750, name: 'Andrés Felipe', distance: '0.8 km', time: '3 min', role: 'user' },
  { id: 3, lat: 4.6200, lng: -74.0900, name: 'Diana Rojas', distance: '2.5 km', time: '10 min', role: 'user' },
  { id: 4, lat: 4.6110, lng: -74.0820, name: 'Patrulla 123 (CRUE)', distance: '0.5 km', time: '2 min', role: 'official' },
];

interface ChatMessage {
  id: string;
  sender: 'user' | 'ia';
  text: string;
}

// Map Controller for centering and flying
function MapController({ centerPos, flyTrigger, onMapClick }: { centerPos: [number, number], flyTrigger: number, onMapClick: () => void }) {
  const map = useMap();
  
  useEffect(() => {
    if (flyTrigger > 0) {
      // Usa flyTo para un movimiento suave y preciso
      map.flyTo(centerPos, 15, {
        animate: true,
        duration: 1.5
      });
    }
  }, [flyTrigger, centerPos, map]);

  // Manejo de la posición inicial sin animar
  useEffect(() => {
    if (flyTrigger === 0) {
      map.setView(centerPos, 14);
    }
    
    // Add click event listener to the map
    const handleClick = () => onMapClick();
    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [map, onMapClick]);

  return null;
}

export function MainMap() {
  const { name, showWelcome, setShowWelcome } = useContext(UserContext);
  
  const [alertActive, setAlertActive] = useState(false);
  const [countdown, setCountdown] = useState(15);
  const [alertPhase, setAlertPhase] = useState<'validating' | 'scaled' | null>(null);

  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Map State
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(CURRENT_POS);
  const [flyTrigger, setFlyTrigger] = useState(0);

  // UI State
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: 'Carlos Rodríguez',
    plate: 'ABC-123',
    bloodType: 'O+',
    sex: 'Masculino',
    emergencyContact: '300 123 4567'
  });

  useEffect(() => {
    if (showWelcome) {
      toast.success('Bienvenido a Nexus-M');
      setShowWelcome(false);
    }
  }, [showWelcome, setShowWelcome]);

  // Alert simulation timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (alertActive && alertPhase === 'validating' && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    } else if (alertActive && alertPhase === 'validating' && countdown === 0) {
      setAlertPhase('scaled');
    }
    return () => clearTimeout(timer);
  }, [alertActive, alertPhase, countdown]);

  // Initial Chat Greeting
  useEffect(() => {
    const userName = name || formData.name;
    if (userName && messages.length === 0) {
      setMessages([
        { 
          id: Date.now().toString(), 
          sender: 'ia', 
          text: `¡Hola ${userName}! Soy tu asistente IA de Nexus-M. Monitoreo tus sensores en tiempo real. ¿En qué te puedo ayudar?` 
        }
      ]);
    }
  }, [name, formData.name, messages.length]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatOpen]);

  const handleSimulateAccident = () => {
    setAlertActive(true);
    setAlertPhase('validating');
    setCountdown(15);
    setIsChatOpen(false); // Close chat if accident is simulated
    setSelectedUser(null); // Hide user details when simulating accident
  };

  const handleCancelAlert = () => {
    setAlertActive(false);
    setAlertPhase(null);
    toast('Falsa alarma cancelada. ¡Conduce con cuidado!', { icon: '👍' });
  };

  const getIAResponse = (userMessage: string): string => {
    const msg = userMessage.toLowerCase();

    // Emergencias y accidentes
    if (msg.includes('accidente') || msg.includes('choque') || msg.includes('caída') || msg.includes('caí')) {
      return '🚨 Detectando situación de emergencia. ¿Necesitas activar la alerta manual? Puedo enviar tu ubicación y datos médicos al CRUE inmediatamente. ¿Estás en condiciones de responder?';
    }

    // Ayuda y emergencia
    if (msg.includes('ayuda') || msg.includes('auxilio') || msg.includes('emergencia')) {
      return '🆘 Entiendo que necesitas ayuda. ¿Se trata de una emergencia médica? Puedo alertar al CRUE y compartir tu ubicación GPS, tipo de sangre y contacto de emergencia de inmediato.';
    }

    // Rutas y navegación
    if (msg.includes('ruta') || msg.includes('llegar') || msg.includes('cómo llego') || msg.includes('dirección')) {
      return '🗺️ Para trazar una ruta, toca sobre cualquier usuario cercano en el mapa. Te mostraré la distancia, tiempo estimado y el trazado de la ruta más rápida.';
    }

    // Usuarios cercanos
    if (msg.includes('usuario') || msg.includes('cercano') || msg.includes('cerca') || msg.includes('quién')) {
      const userCount = MOCK_USERS.length;
      return `👥 Actualmente detecto ${userCount} usuarios Nexus-M en tu zona. Incluye ${MOCK_USERS.filter(u => u.role === 'official').length} unidad(es) de emergencia (CRUE). Puedes tocar cualquier marcador en el mapa para ver más detalles.`;
    }

    // Estado de sensores
    if (msg.includes('sensor') || msg.includes('dispositivo') || msg.includes('estado') || msg.includes('funciona')) {
      return '✅ Todos los sensores IoT están operativos: Acelerómetro activo, GPS con señal óptima, conexión estable. Temperatura del motor: normal. Batería del dispositivo: 87%. Sistema de detección de impactos en línea.';
    }

    // Información de viaje
    if (msg.includes('viaje') || msg.includes('velocidad') || msg.includes('tiempo')) {
      return '📊 Datos del viaje actual: Velocidad promedio 45 km/h, distancia recorrida 12.3 km, tiempo en ruta 18 minutos. Sin alertas de conducción registradas.';
    }

    // CRUE / Patrullas
    if (msg.includes('crue') || msg.includes('patrulla') || msg.includes('policía') || msg.includes('ambulancia')) {
      const officials = MOCK_USERS.filter(u => u.role === 'official');
      if (officials.length > 0) {
        return `🚔 He detectado ${officials.length} unidad(es) de emergencia cercana(s): ${officials.map(o => o.name).join(', ')}. Distancia aproximada: ${officials[0].distance}. ¿Necesitas que les notifique tu posición?`;
      }
      return '🚔 Buscando unidades de emergencia en tu zona...';
    }

    // Clima y condiciones
    if (msg.includes('clima') || msg.includes('lluvia') || msg.includes('temperatura')) {
      return '🌤️ Condiciones actuales en Bogotá: 18°C, parcialmente nublado, humedad 65%. No se prevé lluvia en las próximas 2 horas. Vía en buenas condiciones para circular.';
    }

    // Contacto de emergencia
    if (msg.includes('contacto') || msg.includes('familia') || msg.includes('avisar')) {
      return `📞 Tu contacto de emergencia registrado es: ${formData.emergencyContact}. Este número será notificado automáticamente si el sistema detecta un accidente y no respondes en 15 segundos.`;
    }

    // Batería y carga
    if (msg.includes('batería') || msg.includes('carga')) {
      return '🔋 Dispositivo IoT: 87% de batería (aproximadamente 6 horas de autonomía). Smartphone conectado: cargando vía USB. Te notificaré cuando la batería del dispositivo baje del 20%.';
    }

    // Historial
    if (msg.includes('historial') || msg.includes('anterior') || msg.includes('antes')) {
      return '📜 Últimos viajes registrados: 1) Hoy 08:30 - Casa a Trabajo (14.2 km), 2) Ayer 18:45 - Trabajo a Centro (8.7 km), 3) Ayer 14:20 - Centro a Casa (15.1 km). Sin incidentes reportados.';
    }

    // Configuración
    if (msg.includes('configurar') || msg.includes('ajuste') || msg.includes('cambiar')) {
      return '⚙️ Puedes acceder a la configuración desde el menú principal (icono de hamburguesa arriba a la izquierda). Allí podrás modificar tu perfil, contactos de emergencia, y ajustes del dispositivo IoT.';
    }

    // Saludos
    if (msg.includes('hola') || msg.includes('buenas') || msg.includes('buenos días') || msg.includes('buenas tardes')) {
      return `¡Hola ${formData.name}! 👋 Estoy monitoreando tu viaje en tiempo real. ¿Hay algo en lo que pueda asistirte?`;
    }

    // Agradecimientos
    if (msg.includes('gracias') || msg.includes('ok') || msg.includes('vale') || msg.includes('entendido')) {
      return '😊 ¡De nada! Aquí estaré si necesitas algo más. Conduce seguro.';
    }

    // Respuesta genérica más robusta
    return `He recibido tu mensaje: "${userMessage}". Puedo ayudarte con: 🚨 Emergencias, 🗺️ Rutas, 👥 Usuarios cercanos, 📊 Estado de sensores, 📞 Contactos de emergencia, o ⚙️ Configuración. ¿Qué necesitas?`;
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessageText = chatInput.trim();
    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userMessageText
    };

    setMessages(prev => [...prev, newUserMsg]);
    setChatInput('');

    // IA Response with intelligent processing
    setTimeout(() => {
      const newIaMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ia',
        text: getIAResponse(userMessageText)
      };
      setMessages(prev => [...prev, newIaMsg]);
    }, 800);
  };

  const handleRecenter = () => {
    // Fuerzo el movimiento suave y centrado al punto original con mayor precisión
    setMapCenter([...CURRENT_POS] as [number, number]);
    setFlyTrigger(Date.now());
    setSelectedUser(null);
  };

  const activeUser = MOCK_USERS.find(u => u.id === selectedUser);

  // Generate a mock path to the user (just a simple zigzag to look like a route)
  const getMockRoute = (targetLat: number, targetLng: number) => {
    const midLat = CURRENT_POS[0] + (targetLat - CURRENT_POS[0]) * 0.5;
    const midLng = CURRENT_POS[1] + (targetLng - CURRENT_POS[1]) * 0.5 + 0.002; // Offset for curve effect
    return [CURRENT_POS, [midLat, midLng] as [number, number], [targetLat, targetLng] as [number, number]];
  };

  // Custom Leaflet Icons via HTML strings
  const createDeviceIcon = (isActive: boolean, role: string, userName: string) => {
    if (role === 'official') {
      return L.divIcon({
        className: 'bg-transparent',
        html: `<div class="relative flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2">
                <div class="relative flex items-center justify-center">
                  ${isActive ? '<div class="absolute w-12 h-12 bg-red-500 rounded-full animate-ping opacity-60"></div>' : '<div class="absolute w-12 h-12 bg-red-500 rounded-full animate-pulse opacity-40"></div>'}
                  <div class="relative z-10 w-10 h-10 ${isActive ? 'bg-red-700' : 'bg-red-600'} rounded-md border-2 border-white flex items-center justify-center shadow-lg transition-colors rotate-45">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white -rotate-45"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                  </div>
                </div>
                <div class="mt-2 bg-red-600/90 px-2 py-0.5 rounded text-[10px] font-bold text-white shadow backdrop-blur-sm whitespace-nowrap">
                  CRUE / 123
                </div>
              </div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });
    }

    return L.divIcon({
      className: 'bg-transparent',
      html: `<div class="relative flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2">
              <div class="relative flex items-center justify-center">
                ${isActive ? '<div class="absolute w-10 h-10 bg-blue-400 rounded-full animate-ping opacity-60"></div>' : ''}
                <div class="relative z-10 w-8 h-8 ${isActive ? 'bg-indigo-600' : 'bg-blue-600'} rounded-full border-2 border-white flex items-center justify-center shadow-lg transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/></svg>
                </div>
              </div>
              <div class="mt-1 bg-black/70 px-2 py-0.5 rounded text-[10px] font-medium text-white shadow backdrop-blur-sm whitespace-nowrap">
                ${userName}
              </div>
            </div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });
  };

  const currentUserIcon = L.divIcon({
    className: 'bg-transparent',
    html: `<div class="relative flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2">
             <div class="w-12 h-12 bg-blue-500 rounded-full absolute animate-ping opacity-30"></div>
             <div class="w-12 h-12 bg-blue-700 rounded-full border-4 border-white flex items-center justify-center shadow-xl relative z-10">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white transform rotate-45"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
             </div>
           </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  });

  return (
    <div className="relative w-full h-screen bg-neutral-900 overflow-hidden flex flex-col font-sans">
      
      {/* LEAFLET MAP CONTAINER */}
      <div className="absolute inset-0 z-0">
        <MapContainer 
          center={CURRENT_POS} 
          zoom={14} 
          zoomControl={false}
          style={{ height: '100%', width: '100%' }}
        >
          <MapController centerPos={mapCenter} flyTrigger={flyTrigger} onMapClick={() => setSelectedUser(null)} />
          {/* Light Theme Basemap similar to Google Maps */}
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />
          
          {/* MOCK NEARBY USERS */}
          {MOCK_USERS.map((user) => (
            <Marker
              key={user.id}
              position={[user.lat, user.lng]}
              icon={createDeviceIcon(selectedUser === user.id, user.role || 'user', user.name)}
              eventHandlers={{
                click: () => {
                  setSelectedUser(user.id);
                  setMapCenter([user.lat, user.lng]);
                  setFlyTrigger(Date.now());
                }
              }}
            />
          ))}
          
          {/* CURRENT USER POSITION */}
          <Marker 
            position={CURRENT_POS} 
            icon={currentUserIcon} 
          />

          {/* ROUTE LINE (if user selected) */}
          {activeUser && (
            <Polyline 
              positions={getMockRoute(activeUser.lat, activeUser.lng)} 
              color="#4f46e5" 
              weight={5} 
              opacity={0.8}
              dashArray="10, 10"
              lineCap="round"
            />
          )}
        </MapContainer>
      </div>

      {/* TOP HEADER (Overlay) */}
      <div className="absolute top-0 left-0 right-0 z-[1000] pt-12 px-6 pointer-events-none">
        <div className="pointer-events-auto bg-neutral-900/90 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-neutral-700/50 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => {
                setIsMenuOpen(true);
                setSelectedUser(null);
              }}
              className="w-10 h-10 bg-neutral-800 hover:bg-neutral-700 transition-colors rounded-full flex items-center justify-center border border-neutral-700"
            >
              <Menu className="w-5 h-5 text-white" />
            </button>
            <div className="flex flex-col">
              <p className="text-neutral-400 text-xs font-medium">Conductor</p>
              <h1 className="text-white font-bold text-sm leading-tight">{formData.name}</h1>
            </div>
          </div>
          <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 border border-green-500/30">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            Sensor Activo
          </div>
        </div>
      </div>

      {/* SLIDING MENU */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[2000]"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 left-0 bottom-0 w-80 bg-neutral-900 z-[2001] shadow-2xl border-r border-neutral-800 flex flex-col"
            >
              <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
                <h2 className="text-white font-bold text-xl">Nexus-M</h2>
                <button onClick={() => setIsMenuOpen(false)} className="text-neutral-400 hover:text-white p-2">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto py-4">
                <button 
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsProfileOpen(true);
                  }}
                  className="w-full flex items-center gap-4 px-6 py-4 hover:bg-neutral-800 transition-colors text-left"
                >
                  <User className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-white font-medium">Mi Cuenta</p>
                    <p className="text-neutral-400 text-xs">Perfil y Contactos</p>
                  </div>
                </button>

                <button className="w-full flex items-center gap-4 px-6 py-4 hover:bg-neutral-800 transition-colors text-left">
                  <History className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-white font-medium">Historial de Rutas</p>
                    <p className="text-neutral-400 text-xs">Tus viajes recientes</p>
                  </div>
                </button>

                <button className="w-full flex items-center gap-4 px-6 py-4 hover:bg-neutral-800 transition-colors text-left">
                  <Settings className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-white font-medium">Ajustes</p>
                    <p className="text-neutral-400 text-xs">Dispositivo IoT y App</p>
                  </div>
                </button>
              </div>

              <div className="p-6 border-t border-neutral-800">
                <button className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 py-3 rounded-xl font-medium transition-colors">
                  <LogOut className="w-5 h-5" />
                  Cerrar Sesión
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* PROFILE CONFIG FORM MODAL */}
      <AnimatePresence>
        {isProfileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProfileOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[2000]"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute left-0 right-0 bottom-0 max-h-[85vh] bg-neutral-900 z-[2001] shadow-2xl rounded-t-3xl border-t border-neutral-800 flex flex-col"
            >
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-12 h-1.5 bg-neutral-700 rounded-full"></div>
              </div>
              
              <div className="p-6 border-b border-neutral-800 flex items-center justify-between shrink-0">
                <h2 className="text-white font-bold text-xl">Mi Cuenta</h2>
                <button onClick={() => setIsProfileOpen(false)} className="bg-neutral-800 text-neutral-400 hover:text-white p-2 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6">
                <div>
                  <label className="block text-neutral-400 text-sm mb-2">Nombre Completo</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-neutral-400 text-sm mb-2">Placa Vehículo</label>
                  <input 
                    type="text" 
                    value={formData.plate}
                    onChange={(e) => setFormData({...formData, plate: e.target.value})}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-white uppercase focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-400 text-sm mb-2">Tipo de Sangre</label>
                    <select 
                      value={formData.bloodType}
                      onChange={(e) => setFormData({...formData, bloodType: e.target.value})}
                      className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                    >
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 text-sm mb-2">Sexo</label>
                    <select 
                      value={formData.sex}
                      onChange={(e) => setFormData({...formData, sex: e.target.value})}
                      className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                    >
                      <option value="Masculino">Masculino</option>
                      <option value="Femenino">Femenino</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-400 text-sm mb-2">Contacto de Emergencia</label>
                  <div className="relative">
                    <PhoneCall className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
                    <input 
                      type="tel" 
                      value={formData.emergencyContact}
                      onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                      className="w-full bg-neutral-800 border border-neutral-700 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <p className="text-neutral-500 text-xs mt-2">
                    Este número será contactado automáticamente en caso de que el sistema detecte un accidente y no respondas.
                  </p>
                </div>
                
                <button 
                  onClick={() => {
                    toast.success('Perfil actualizado correctamente');
                    setIsProfileOpen(false);
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-colors mt-4"
                >
                  Guardar Cambios
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* CHATBOT WIDGET */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="absolute bottom-32 right-6 w-[calc(100vw-3rem)] md:w-96 max-h-[60vh] h-[450px] bg-neutral-800 rounded-2xl shadow-2xl border border-neutral-700 flex flex-col z-[1000] overflow-hidden"
          >
            {/* Chat Header */}
            <div className="bg-blue-600 p-4 flex justify-between items-center shadow-md z-10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">Asistente IA Nexus</h3>
                  <p className="text-blue-200 text-xs flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-400 inline-block"></span> En línea
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-white hover:bg-white/20 p-1.5 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-900/50 backdrop-blur-sm">
              {messages.map((msg) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : 'bg-neutral-700 text-neutral-100 rounded-bl-sm border border-neutral-600'
                    }`}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendMessage} className="p-3 bg-neutral-800 border-t border-neutral-700 shrink-0">
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Escribe tu mensaje..."
                  className="flex-1 bg-neutral-900 border border-neutral-700 rounded-full px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="bg-blue-600 disabled:bg-neutral-600 disabled:text-neutral-400 w-11 h-11 rounded-full flex items-center justify-center text-white hover:bg-blue-500 transition-colors flex-shrink-0"
                >
                  <Send className="w-5 h-5 ml-[-2px]" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING ACTION BUTTONS */}
      <div className="absolute right-6 bottom-32 flex flex-col gap-4 z-[1000]">
        <button 
          onClick={handleRecenter}
          className="w-14 h-14 bg-neutral-800 rounded-full shadow-lg border border-neutral-700 flex items-center justify-center hover:bg-neutral-700 transition-colors"
          title="Centrar en mi ubicación"
        >
          <MapPin className="w-6 h-6 text-blue-400" />
        </button>
        <button 
          onClick={() => {
            setIsChatOpen(!isChatOpen);
            if (!isChatOpen) setSelectedUser(null);
          }}
          className={`w-14 h-14 rounded-full shadow-lg border flex items-center justify-center transition-colors relative ${
            isChatOpen ? 'bg-blue-700 border-blue-600' : 'bg-blue-600 border-blue-500 hover:bg-blue-500'
          }`}
          title="Asistente IA"
        >
          {isChatOpen ? <X className="w-6 h-6 text-white" /> : <Bot className="w-6 h-6 text-white" />}
          
          {/* Notification Dot */}
          {!isChatOpen && messages.length <= 1 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-neutral-900"></span>
            </span>
          )}
        </button>
      </div>

      {/* SELECTED USER ROUTE INFO PANEL */}
      <AnimatePresence>
        {activeUser && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute left-6 right-24 bottom-32 z-[1000]"
          >
            <div className="bg-neutral-900/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-neutral-700">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-500/20 rounded-lg">
                    <Route className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold">{activeUser.name}</h3>
                    <p className="text-neutral-400 text-xs">Ruta más rápida</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedUser(null)}
                  className="text-neutral-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex gap-4 mt-3 pt-3 border-t border-neutral-800">
                <div className="flex flex-col">
                  <span className="text-xs text-neutral-500">Distancia</span>
                  <span className="text-white font-semibold text-lg">{activeUser.distance}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-neutral-500">Tiempo est.</span>
                  <span className="text-indigo-400 font-semibold text-lg">{activeUser.time}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ACCIDENT SIMULATION BUTTON */}
      <div className="absolute left-0 right-0 bottom-8 px-6 z-[1000] pointer-events-none">
        <button
          onClick={handleSimulateAccident}
          className="pointer-events-auto w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-2xl shadow-lg border border-red-500/50 flex items-center justify-center gap-3 transition-all active:scale-95"
        >
          <ShieldAlert className="w-6 h-6" />
          ALERTA DE IMPACTO
        </button>
      </div>

      {/* ALERT OVERLAY */}
      <AnimatePresence>
        {alertActive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm z-[2000] flex flex-col items-center justify-center p-6"
          >
            {alertPhase === 'validating' ? (
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-neutral-900 border-2 border-red-500 rounded-3xl p-8 w-full max-w-sm flex flex-col items-center text-center shadow-2xl shadow-red-500/20"
              >
                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
                  <AlertTriangle className="w-10 h-10 text-red-500 animate-pulse" />
                </div>
                
                <h2 className="text-2xl font-bold text-white mb-2">¡Impacto Detectado!</h2>
                <p className="text-neutral-400 mb-6">
                  Comunicando con el conductor a través del sistema de audio...
                </p>

                <div className="text-5xl font-mono font-bold text-red-500 mb-8">
                  00:{countdown.toString().padStart(2, '0')}
                </div>

                <button 
                  onClick={handleCancelAlert}
                  className="w-full bg-neutral-800 hover:bg-neutral-700 text-white font-semibold py-4 rounded-xl border border-neutral-700 transition-colors flex items-center justify-center gap-2"
                >
                  <X className="w-5 h-5" />
                  Falsa Alarma (Cancelar)
                </button>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-red-600 rounded-3xl p-8 w-full max-w-sm flex flex-col items-center text-center shadow-2xl"
              >
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-6">
                  <PhoneCall className="w-10 h-10 text-red-600 animate-bounce" />
                </div>
                
                <h2 className="text-2xl font-bold text-white mb-2">Alerta Escalada</h2>
                <p className="text-red-100 mb-6">
                  No hubo respuesta. Las coordenadas GPS e información médica han sido enviadas al CRUE / 123.
                </p>

                <button 
                  onClick={() => setAlertActive(false)}
                  className="w-full bg-white text-red-600 font-bold py-4 rounded-xl transition-colors"
                >
                  Cerrar
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
