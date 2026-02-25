import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home } from './components/Home';
import { MapView } from './components/MapView';
import { Deposit, Location } from './types';
import { ArrowLeft, CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'home' | 'map'>('home');
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [isDepositing, setIsDepositing] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    fetchDeposits();
    watchLocation();
  }, []);

  const fetchDeposits = async () => {
    try {
      const response = await fetch('/api/deposits');
      const data = await response.json();
      setDeposits(data);
    } catch (error) {
      console.error('Failed to fetch deposits:', error);
    }
  };

  const watchLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.watchPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
        },
        { enableHighAccuracy: true }
      );
    }
  };

  const handleDeposit = async () => {
    if (!userLocation) {
      setNotification({
        type: 'error',
        message: 'Não foi possível obter sua localização. Verifique o GPS.'
      });
      return;
    }

    setIsDepositing(true);
    try {
      const response = await fetch('/api/deposits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          latitude: userLocation.lat,
          longitude: userLocation.lng,
        }),
      });

      if (response.ok) {
        setNotification({
          type: 'success',
          message: 'Seu depósito foi feito com sucesso. Em breve a cooperativa fará a coleta. Muito obrigado por colaborar com o Meio Ambiente.'
        });
        fetchDeposits();
      } else if (response.status === 409) {
        setNotification({
          type: 'error',
          message: 'Já existe um registro de material neste local.'
        });
      } else {
        throw new Error('Failed to deposit');
      }
    } catch (error) {
      setNotification({
        type: 'error',
        message: 'Ocorreu um erro ao registrar o depósito. Tente novamente.'
      });
    } finally {
      setIsDepositing(false);
    }
  };

  return (
    <div className="h-screen w-full bg-slate-50 font-sans overflow-hidden flex flex-col">
      <AnimatePresence mode="wait">
        {view === 'home' ? (
          <motion.div
            key="home"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1"
          >
            <Home 
              onNavigateToMap={() => setView('map')} 
              onDeposit={handleDeposit}
              isDepositing={isDepositing}
            />
          </motion.div>
        ) : (
          <motion.div
            key="map"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 flex flex-col"
          >
            <header className="bg-white border-b border-slate-100 p-4 flex items-center space-x-4">
              <button 
                onClick={() => setView('home')}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-slate-600" />
              </button>
              <h2 className="text-lg font-bold text-slate-900">Mapa de Coleta</h2>
            </header>
            <div className="flex-1 relative">
              <MapView deposits={deposits} userLocation={userLocation} />
              
              <button
                onClick={handleDeposit}
                disabled={isDepositing}
                className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-8 py-4 rounded-full shadow-2xl shadow-emerald-200 font-bold flex items-center space-x-2 hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50"
              >
                {isDepositing ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
                <span>Depositar Aqui</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-6 right-6 z-50"
          >
            <div className={`p-4 rounded-2xl shadow-xl flex items-start space-x-3 ${
              notification.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
            }`}>
              {notification.type === 'success' ? (
                <CheckCircle2 className="w-6 h-6 shrink-0" />
              ) : (
                <AlertCircle className="w-6 h-6 shrink-0" />
              )}
              <div className="flex-1">
                <p className="font-medium leading-tight">{notification.message}</p>
              </div>
              <button onClick={() => setNotification(null)} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
