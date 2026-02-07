import React from 'react';
import './IndicatorPanel.css';

function IndicatorPanel({ indicators, selectedIndicators }) {
  const renderRSI = (data) => {
    if (!data) return null;

    const getRSIColor = (value) => {
      if (value < 30) return '#4caf50'; // Vert - Survente
      if (value > 70) return '#f44336'; // Rouge - Surachat
      return '#2196f3'; // Bleu - Neutre
    };

    return (
      <div className="indicator-card rsi-card">
        <h3>📊 RSI (Relative Strength Index)</h3>
        
        <div className="indicator-value">
          <div 
            className="value-circle" 
            style={{ borderColor: getRSIColor(data.value) }}
          >
            <span className="value-number">{data.value}</span>
          </div>
        </div>

        <div className="rsi-gauge">
          <div className="gauge-bar">
            <div 
              className="gauge-fill" 
              style={{ 
                width: `${data.value}%`,
                backgroundColor: getRSIColor(data.value)
              }}
            ></div>
            <div className="gauge-marker oversold" style={{ left: '30%' }}>30</div>
            <div className="gauge-marker overbought" style={{ left: '70%' }}>70</div>
          </div>
          <div className="gauge-labels">
            <span>Survente</span>
            <span>Neutre</span>
            <span>Surachat</span>
          </div>
        </div>

        <div className="indicator-interpretation">
          <p>{data.interpretation}</p>
        </div>

        {data.signal && (
          <div className={`signal-badge ${data.signal.toLowerCase()}`}>
            {data.signal === 'BUY' ? '🔵 SIGNAL ACHAT' : '🔴 SIGNAL VENTE'}
            <span className="signal-strength">
              Force: {data.signal_strength}%
            </span>
          </div>
        )}
      </div>
    );
  };

  const renderBollinger = (data) => {
    if (!data) return null;

    return (
      <div className="indicator-card boll-card">
        <h3>📈 Bandes de Bollinger</h3>
        
        <div className="bollinger-bands">
          <div className="band-item upper">
            <span className="band-label">Bande Supérieure</span>
            <span className="band-value">{data.upper_band}</span>
          </div>
          
          <div className="band-item middle">
            <span className="band-label">Moyenne Mobile</span>
            <span className="band-value">{data.middle_band}</span>
          </div>
          
          <div className="band-item lower">
            <span className="band-label">Bande Inférieure</span>
            <span className="band-value">{data.lower_band}</span>
          </div>
          
          <div className="band-item current">
            <span className="band-label">Prix Actuel</span>
            <span className="band-value highlight">{data.current_price}</span>
          </div>
        </div>

        <div className="band-visualization">
          {(() => {
            const range = data.upper_band - data.lower_band;
            const position = ((data.current_price - data.lower_band) / range) * 100;
            
            return (
              <div className="band-visual">
                <div className="band-zone upper-zone"></div>
                <div className="band-zone middle-zone"></div>
                <div className="band-zone lower-zone"></div>
                <div 
                  className="price-marker" 
                  style={{ bottom: `${position}%` }}
                >
                  <span>Prix</span>
                </div>
              </div>
            );
          })()}
        </div>

        <div className="indicator-interpretation">
          <p>{data.interpretation}</p>
        </div>

        {data.signal && (
          <div className={`signal-badge ${data.signal.toLowerCase()}`}>
            {data.signal === 'BUY' ? '🔵 SIGNAL ACHAT' : '🔴 SIGNAL VENTE'}
            <span className="signal-strength">
              Force: {data.signal_strength}%
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="indicator-panel">
      <h2>📊 Indicateurs Techniques</h2>
      
      <div className="indicators-container">
        {selectedIndicators.includes('RSI') && renderRSI(indicators.RSI)}
        {selectedIndicators.includes('BOLL') && renderBollinger(indicators.BOLL)}
        
        {Object.keys(indicators).length === 0 && (
          <div className="no-data">
            <p>⏳ En attente des données...</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default IndicatorPanel;
