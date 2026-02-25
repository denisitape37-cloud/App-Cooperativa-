import React from 'react';
import { motion } from 'motion/react';
import { Map, Recycle, Navigation, Info } from 'lucide-react';

interface HomeProps {
  onNavigateToMap: () => void;
  onDeposit: () => void;
  isDepositing: boolean;
}

export const Home: React.FC<HomeProps> = ({ onNavigateToMap, onDeposit, isDepositing }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-full p-6 space-y-8 bg-gradient-to-b from-emerald-50 to-white">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="w-24 h-24 bg-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-200">
          <Recycle className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-emerald-900 tracking-tight">Recycling</h1>
        <p className="text-slate-600 max-w-xs mx-auto">
          Coleta seletiva em Sarapuí / SP. Ajude a manter nossa cidade limpa e sustentável.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 w-full max-w-sm">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNavigateToMap}
          className="flex items-center justify-between p-6 bg-white border-2 border-emerald-100 rounded-2xl shadow-sm hover:border-emerald-500 transition-colors group"
        >
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition-colors">
              <Map className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="text-left">
              <span className="block text-lg font-semibold text-slate-900">Mapa</span>
              <span className="text-sm text-slate-500">Ver pontos de coleta</span>
            </div>
          </div>
          <Navigation className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onDeposit}
          disabled={isDepositing}
          className="flex items-center justify-between p-6 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-colors disabled:opacity-50"
        >
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Recycle className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <span className="block text-lg font-semibold text-white">Depositar Resíduo</span>
              <span className="text-sm text-emerald-100">Registrar material aqui</span>
            </div>
          </div>
          {isDepositing ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Navigation className="w-5 h-5 text-white/50" />
          )}
        </motion.button>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex items-center space-x-2 text-slate-400 text-sm"
      >
        <Info className="w-4 h-4" />
        <span>Uso imediato, sem cadastro.</span>
      </motion.div>
    </div>
  );
};
