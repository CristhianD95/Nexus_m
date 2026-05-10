import { useState, useContext } from 'react';
import { useNavigate } from 'react-router';
import { Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { UserContext } from '../context/UserContext';

export function Register() {
  const navigate = useNavigate();
  const { setName, setShowWelcome } = useContext(UserContext);
  
  const [formData, setFormData] = useState({
    nombre: '',
    edad: '',
    grupoSanguineo: '',
    alergias: '',
    contactoEmergencia: '',
    placaMoto: '',
    eps: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if(formData.nombre) {
      setName(formData.nombre.split(' ')[0]);
    }
    setShowWelcome(true);
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-white flex flex-col items-center py-10 px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg bg-neutral-800 p-8 rounded-2xl shadow-xl border border-neutral-700"
      >
        <div className="flex items-center gap-3 mb-8">
          <Shield className="w-8 h-8 text-blue-500" />
          <h2 className="text-2xl font-bold">Registro Nexus-M</h2>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">Nombre Completo</label>
            <input 
              type="text" name="nombre" required
              value={formData.nombre} onChange={handleChange}
              className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Juan Pérez"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Edad</label>
              <input 
                type="number" name="edad" required
                value={formData.edad} onChange={handleChange}
                className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="25"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Grupo Sanguíneo</label>
              <select 
                name="grupoSanguineo" required
                value={formData.grupoSanguineo} onChange={handleChange}
                className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selecciona...</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">Posibles Alergias</label>
            <input 
              type="text" name="alergias"
              value={formData.alergias} onChange={handleChange}
              className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ej: Penicilina (Dejar en blanco si ninguna)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">Contacto de Emergencia</label>
            <input 
              type="tel" name="contactoEmergencia" required
              value={formData.contactoEmergencia} onChange={handleChange}
              className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="+57 300 000 0000"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Placa Motocicleta</label>
              <input 
                type="text" name="placaMoto" required
                value={formData.placaMoto} onChange={handleChange}
                className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="ABC-12D"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">EPS</label>
              <input 
                type="text" name="eps" required
                value={formData.eps} onChange={handleChange}
                className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Nombre EPS"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-4 py-3 mt-6 transition-colors"
          >
            Completar Registro
          </button>
          
          <button 
            type="button"
            onClick={() => navigate('/login')}
            className="w-full bg-transparent hover:bg-neutral-800 text-neutral-400 font-medium rounded-lg px-4 py-3 mt-2 transition-colors border border-neutral-700"
          >
            Volver
          </button>
        </form>
      </motion.div>
    </div>
  );
}
