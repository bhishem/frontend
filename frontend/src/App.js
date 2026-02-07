import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import ConfigPanel from './components/ConfigPanel';
import TradingChart from './components/TradingChart';
import IndicatorPanel from './components/IndicatorPanel';
import SignalPanel from './components/SignalPanel';

function App() {
  const [sessionId, setSessionId] = useState(null);
  const [config, setConfig] = useState(null);
  const [isTrading, setIsTrading] = useState(false);
  const [marketData, setMarketData] = useState(null);
  const [indicators, setIndicators] = useState({});
  const [signals, setSignals] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(null);
  const wsRef = useRef(null);

  const handleConfigSubmit = async (newConfig) => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://192.168.1.56:8000';
      const response = await fetch(`${apiUrl}/api/config`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newConfig),
      });

      const data = await response.json();
      if (data.session_id) {
        setSessionId(data.session_id);
        setConfig(newConfig);
        setIsTrading(true);
        connectWebSocket(data.session_id);
      }
    } catch (error) {
      console.error('Error submitting config:', error);
      alert('Erreur lors de la configuration');
    }
  };

  const connectWebSocket = (sid) => {
    const wsUrl = process.env.REACT_APP_WS_URL || 'ws://192.168.1.56:8000';
    const ws = new WebSocket(`${wsUrl}/ws/trading/${sid}`);
    
    ws.onopen = () => {
      console.log('WebSocket connecté');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.error) {
        console.error('WebSocket error:', data.error);
        return;
      }

      // Mettre à jour le prix actuel
      if (data.current_price) {
        setCurrentPrice(data.current_price);
      }

      // Mettre à jour les indicateurs
      if (data.indicator && data.data) {
        setIndicators(prev => ({
          ...prev,
          [data.indicator]: data.data
        }));
      }

      // Ajouter les signaux
      if (data.signal) {
        const newSignal = {
          timestamp: data.timestamp,
          type: data.signal,
          price: data.current_price,
          indicator: data.indicator,
          data: data.data
        };
        
        setSignals(prev => [...prev, newSignal]);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket déconnecté');
    };

    wsRef.current = ws;
  };

  const handleStopTrading = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    setIsTrading(false);
    setSessionId(null);
    setSignals([]);
    setIndicators({});
  };

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return (
    <div className="App">
      <header className="app-header">
        <h1>📈 Trading Signals Platform</h1>
        <p className="subtitle">Analyse technique en temps réel</p>
      </header>

      <div className="main-container">
        {!isTrading ? (
          <ConfigPanel onSubmit={handleConfigSubmit} />
        ) : (
          <>
            <div className="trading-header">
              <div className="config-summary">
                <span className="pair-badge">{config.pair}</span>
                <span className="indicators-badge">
                  {config.indicators.join(' + ')}
                </span>
                <span className="profit-badge">
                  TP: {config.take_profit_percent}% | SL: {config.stop_loss_percent}%
                </span>
              </div>
              <button className="stop-button" onClick={handleStopTrading}>
                ⏹ Arrêter
              </button>
            </div>

            {currentPrice && (
              <div className="current-price">
                <div className="price-label">Prix actuel</div>
                <div className="price-value">{currentPrice.toFixed(2)}</div>
              </div>
            )}

            <div className="dashboard-grid">
              <div className="chart-section">
                <TradingChart 
                  pair={config.pair}
                  signals={signals}
                  config={config}
                  currentPrice={currentPrice}
                />
              </div>

              <div className="indicators-section">
                <IndicatorPanel 
                  indicators={indicators}
                  selectedIndicators={config.indicators}
                />
              </div>

              <div className="signals-section">
                <SignalPanel 
                  signals={signals}
                  config={config}
                />
              </div>
            </div>
          </>
        )}
      </div>

      <footer className="app-footer">
        <p>⚠️ Ceci est un outil éducatif. Ne constitue pas un conseil financier.</p>
      </footer>
    </div>
  );
}

export default App;
