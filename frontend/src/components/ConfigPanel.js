import React, { useState, useEffect } from 'react';
import './ConfigPanel.css';

function ConfigPanel({ onSubmit }) {
  const [pair, setPair] = useState('BTC/USDT');
  const [indicators, setIndicators] = useState(['RSI']);
  const [takeProfit, setTakeProfit] = useState(2);
  const [stopLoss, setStopLoss] = useState(1);
  
  // Notifications
  const [enableNotifications, setEnableNotifications] = useState(false);
  const [email, setEmail] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [enableEmail, setEnableEmail] = useState(false);
  const [enableTelegram, setEnableTelegram] = useState(false);

  const cryptoPairs = [
    { value: 'BTC/USDT', label: '₿ BTC/USDT', icon: '₿' },
    { value: 'ETH/USDT', label: 'Ξ ETH/USDT', icon: 'Ξ' },
    { value: 'BNB/USDT', label: '🔶 BNB/USDT', icon: '🔶' },
    { value: 'SOL/USDT', label: '◎ SOL/USDT', icon: '◎' },
    { value: 'ADA/USDT', label: '₳ ADA/USDT', icon: '₳' },
    { value: 'XRP/USDT', label: '✕ XRP/USDT', icon: '✕' },
  ];

  const forexPairs = [
    { value: 'EUR/USD', label: '€ EUR/USD', icon: '€' },
    { value: 'GBP/USD', label: '£ GBP/USD', icon: '£' },
    { value: 'USD/JPY', label: '¥ USD/JPY', icon: '¥' },
    { value: 'AUD/USD', label: '$ AUD/USD', icon: '$' },
  ];

  const availableIndicators = [
    { value: 'RSI', label: 'RSI', description: 'Relative Strength Index' },
    { value: 'BOLL', label: 'BOLL', description: 'Bandes de Bollinger' },
    { value: 'MACD', label: 'MACD', description: 'Moving Average Convergence Divergence' },
    { value: 'EMA', label: 'EMA', description: 'Exponential Moving Average' },
    { value: 'STOCH', label: 'STOCH', description: 'Oscillateur Stochastique' },
  ];

  const handleIndicatorToggle = (indicator) => {
    setIndicators(prev => {
      if (prev.includes(indicator)) {
        return prev.filter(i => i !== indicator);
      } else {
        return [...prev, indicator];
      }
    });
  };

  const saveNotificationConfig = async () => {
    if (!enableNotifications) return;

    try {
      const response = await fetch('http://192.168.1.56:8003/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email || null,
          telegram_chat_id: telegramChatId || null,
          enable_email: enableEmail,
          enable_telegram: enableTelegram
        }),
      });

      if (response.ok) {
        console.log('Configuration des notifications enregistrée');
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des notifications:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (indicators.length === 0) {
      alert('Veuillez sélectionner au moins un indicateur');
      return;
    }

    // Sauvegarder la config des notifications
    if (enableNotifications) {
      await saveNotificationConfig();
    }

    onSubmit({
      pair,
      indicators,
      take_profit_percent: parseFloat(takeProfit),
      stop_loss_percent: parseFloat(stopLoss)
    });
  };

  return (
    <div className="config-panel">
      <h2>⚙️ Configuration du Trading</h2>
      
      <form onSubmit={handleSubmit} className="config-form">
        
        {/* Paires Crypto */}
        <div className="form-group">
          <label>Paires Crypto</label>
          <div className="pair-grid">
            {cryptoPairs.map(p => (
              <button
                key={p.value}
                type="button"
                className={`pair-btn ${pair === p.value ? 'active' : ''}`}
                onClick={() => setPair(p.value)}
              >
                <span className="crypto-icon">{p.icon}</span>
                {p.label.split(' ')[1]}
              </button>
            ))}
          </div>
        </div>

        {/* Paires Forex */}
        <div className="form-group">
          <label>Paires Forex</label>
          <div className="pair-grid">
            {forexPairs.map(p => (
              <button
                key={p.value}
                type="button"
                className={`pair-btn ${pair === p.value ? 'active' : ''}`}
                onClick={() => setPair(p.value)}
              >
                <span className="crypto-icon">{p.icon}</span>
                {p.label.split(' ')[1]}
              </button>
            ))}
          </div>
        </div>

        {/* Indicateurs */}
        <div className="form-group">
          <label>Indicateurs Techniques</label>
          <div className="indicator-checkboxes">
            {availableIndicators.map(ind => (
              <div 
                key={ind.value}
                className={`indicator-option ${indicators.includes(ind.value) ? 'selected' : ''}`}
                onClick={() => handleIndicatorToggle(ind.value)}
              >
                <input
                  type="checkbox"
                  checked={indicators.includes(ind.value)}
                  onChange={() => {}}
                />
                <div className="indicator-info">
                  <strong>{ind.label}</strong>
                  <small>{ind.description}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Take Profit */}
        <div className="form-group">
          <label>
            Take Profit (%)
            <span className="value-display">{takeProfit}%</span>
          </label>
          <input
            type="range"
            min="0.5"
            max="10"
            step="0.5"
            value={takeProfit}
            onChange={(e) => setTakeProfit(e.target.value)}
            className="slider"
          />
          <div className="range-labels">
            <span>0.5%</span>
            <span>10%</span>
          </div>
        </div>

        {/* Stop Loss */}
        <div className="form-group">
          <label>
            Stop Loss (%)
            <span className="value-display">{stopLoss}%</span>
          </label>
          <input
            type="range"
            min="0.5"
            max="5"
            step="0.5"
            value={stopLoss}
            onChange={(e) => setStopLoss(e.target.value)}
            className="slider"
          />
          <div className="range-labels">
            <span>0.5%</span>
            <span>5%</span>
          </div>
        </div>

        {/* Notifications */}
        <div className="form-group">
          <div className="notification-toggle">
            <label>
              <input
                type="checkbox"
                checked={enableNotifications}
                onChange={(e) => setEnableNotifications(e.target.checked)}
              />
              <span>🔔 Activer les notifications</span>
            </label>
          </div>

          {enableNotifications && (
            <div className="notification-config">
              {/* Email */}
              <div className="notification-item">
                <label>
                  <input
                    type="checkbox"
                    checked={enableEmail}
                    onChange={(e) => setEnableEmail(e.target.checked)}
                  />
                  <span>📧 Email</span>
                </label>
                {enableEmail && (
                  <input
                    type="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="notification-input"
                  />
                )}
              </div>

              {/* Telegram */}
              <div className="notification-item">
                <label>
                  <input
                    type="checkbox"
                    checked={enableTelegram}
                    onChange={(e) => setEnableTelegram(e.target.checked)}
                  />
                  <span>💬 Telegram</span>
                </label>
                {enableTelegram && (
                  <input
                    type="text"
                    placeholder="Chat ID Telegram"
                    value={telegramChatId}
                    onChange={(e) => setTelegramChatId(e.target.value)}
                    className="notification-input"
                  />
                )}
              </div>
            </div>
          )}
        </div>

        <button type="submit" className="start-button">
          🚀 Démarrer l'Analyse
        </button>
      </form>

      <div className="info-box">
        <h3>ℹ️ Information</h3>
        <ul>
          <li><strong>RSI :</strong> Détecte les zones de survente (&lt;30) et surachat (&gt;70)</li>
          <li><strong>BOLL :</strong> Utilise les bandes pour identifier les points d'entrée/sortie</li>
          <li><strong>MACD :</strong> Identifie les changements de momentum</li>
          <li><strong>EMA :</strong> Moyenne mobile exponentielle pour suivre les tendances</li>
          <li><strong>STOCH :</strong> Oscillateur pour détecter survente/surachat</li>
        </ul>
        
        {enableNotifications && (
          <>
            <hr />
            <h3>🔔 Notifications</h3>
            <p>Vous recevrez des alertes lorsqu'un signal est détecté.</p>
            {enableTelegram && (
              <small>
                💡 Pour obtenir votre Chat ID Telegram, envoyez un message à @userinfobot
              </small>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ConfigPanel;
