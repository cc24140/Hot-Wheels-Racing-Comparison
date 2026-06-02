import { useEffect, useState } from 'react';
import mqtt from 'mqtt';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Clock, BarChart3, Gauge } from 'lucide-react';
import './App.css';

const MQTT_TOPIC = 'velocidade/carrinho';

const mqttClient = mqtt.connect('wss://615a88cb0705404783bfb16f8937a6f7.s1.eu.hivemq.cloud:8884/mqtt', {
  username: 'esp32',
  password: 'Senha123',
  reconnectPeriod: 2000,
});

function extrairVelocidade(mensagem) {
  const match = mensagem.match(/['"]?kmh['"]?\s*:\s*([0-9.]+)/i);
  return match ? Number(match[1]) : null;
}

function App() {
  const [isLaunching, setIsLaunching] = useState(false);
  const [launchHistory, setLaunchHistory] = useState([]);

  useEffect(() => {
    const assinarTopico = () => {
      mqttClient.subscribe(MQTT_TOPIC, (error) => {
        if (error) {
          console.error('Erro ao assinar tópico MQTT:', error);
        }
      });
    };

    const receberMensagem = (topic, payload) => {
      if (topic !== MQTT_TOPIC) return;

      const mensagem = payload.toString();
      const velocidade = extrairVelocidade(mensagem);

      if (velocidade === null) return;

      setLaunchHistory(prev => {
        if (prev.length === 0) {
          const now = new Date();
          const timestamp = now.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          });

          return [{
            id: Date.now(),
            velocity: velocidade,
            distance: 30,
            timestamp
          }];
        }

        return prev.map((record, index) => (
          index === 0 ? { ...record, velocity: velocidade } : record
        ));
      });

      setIsLaunching(false);
    };

    if (mqttClient.connected) {
      assinarTopico();
    }

    mqttClient.on('connect', assinarTopico);
    mqttClient.on('message', receberMensagem);

    return () => {
      mqttClient.off('connect', assinarTopico);
      mqttClient.off('message', receberMensagem);
    };
  }, []);

  const launchCar = () => {
    //fazer a comunicação com o python para lançar aqui o carrinho
    if (isLaunching) return;
    setIsLaunching(true);

    const now = new Date();
    const timestamp = now.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    setLaunchHistory(prev => [{
      id: Date.now(),
      velocity: null,
      distance: 30,
      timestamp
    }, ...prev]);

    mqttClient.publish(MQTT_TOPIC, 'soltar carrinho', (error) => {
      if (error) {
        console.error('Erro ao enviar comando MQTT:', error);
        setIsLaunching(false);
      }
    });

    setTimeout(() => {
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
                          <div className="stat-value velocity">
                            {record.velocity === null ? 'Aguardando...' : `${record.velocity.toFixed(2)} km/h`}
                          </div>
                        </div>
                      </div>
                      <div className="stat">
                        <Zap size={20} className="stat-icon-distance" />
                        <div>
                          <div className="stat-label">Distância</div>
                          <div className="stat-value distance">{record.distance} cm</div>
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
