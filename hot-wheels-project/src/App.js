import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Clock, BarChart3, Gauge } from 'lucide-react';
import './App.css';

function App() {
  const [isLaunching, setIsLaunching] = useState(false);
  const [launchHistory, setLaunchHistory] = useState([]);

  const launchCar = () => {
    if (isLaunching) return;
    setIsLaunching(true);

    setTimeout(() => {
      const calculatedVelocity = Math.round((Math.random() * 50 + 80) * 10) / 10;
      const calculatedDistance = Math.round((Math.random() * 30 + 40) * 10) / 10;
      const now = new Date();
      const timestamp = now.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      setLaunchHistory(prev => [{
        id: Date.now(),
        velocity: calculatedVelocity,
        distance: calculatedDistance,
        timestamp
      }, ...prev]);

      setIsLaunching(false);
    }, 2000);
  };

  return (
    <div className="app-container">
      <div className="grid-background"></div>

      <AnimatePresence>
        {isLaunching && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            className="speed-effect"
          >
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="speed-line"
                style={{ top: `${Math.random() * 100}%` }}
                animate={{ x: ['-100%', '100%'] }}
                transition={{
                  duration: 0.5,
                  repeat: Infinity,
                  delay: i * 0.1,
                  ease: 'linear'
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="content-wrapper">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, type: 'spring' }}
          className="header"
        >
          <h1 className="title">HOT WHEELS RACING</h1>
          <p className="subtitle">Sistema de Lançamento Turbo</p>
        </motion.div>

        <motion.div className="launch-button-container">
          <motion.button
            onClick={launchCar}
            disabled={isLaunching}
            whileHover={{ scale: isLaunching ? 1 : 1.1 }}
            whileTap={{ scale: isLaunching ? 1 : 0.95 }}
            className={`launch-button ${isLaunching ? 'launching' : ''}`}
          >
            {!isLaunching && <div className="button-shine"></div>}
            <span className="button-content">
              <Zap size={32} />
              {isLaunching ? 'LANÇANDO...' : launchHistory.length > 0 ? 'LANÇAR NOVAMENTE' : 'LANÇAR CARRINHO'}
            </span>
          </motion.button>
        </motion.div>

        {isLaunching && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="status"
          >
            <p>Status: <span className="status-active">CALCULANDO VELOCIDADE...</span></p>
          </motion.div>
        )}

        {launchHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="history-container"
          >
            <div className="history-header">
              <BarChart3 className="history-icon" size={28} />
              <h2>Histórico de Lançamentos</h2>
            </div>

            <div className="history-list">
              {launchHistory.map((record, index) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="history-item"
                >
                  <div className="history-item-content">
                    <div className="history-number">#{launchHistory.length - index}</div>
                    <div className="history-stats">
                      <div className="stat">
                        <Gauge size={20} className="stat-icon-velocity" />
                        <div>
                          <div className="stat-label">Velocidade</div>
                          <div className="stat-value velocity">{record.velocity} km/h</div>
                        </div>
                      </div>
                      <div className="stat">
                        <Zap size={20} className="stat-icon-distance" />
                        <div>
                          <div className="stat-label">Distância</div>
                          <div className="stat-value distance">{record.distance} m</div>
                        </div>
                      </div>
                    </div>
                    <div className="history-time">
                      <Clock size={16} />
                      <span>{record.timestamp}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="history-footer">
              <p>Total de lançamentos: <span className="total-count">{launchHistory.length}</span></p>
            </div>
          </motion.div>
        )}
      </div>

      <div className="particles">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0]
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 2
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
