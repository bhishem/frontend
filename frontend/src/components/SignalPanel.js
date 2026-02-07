import React from 'react';
import './SignalPanel.css';

function SignalPanel({ signals, config }) {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('fr-FR');
  };

  const calculateProfit = (signal) => {
    if (!signal.data) return null;
    
    const entry = signal.data.entry_price;
    const tp = signal.data.take_profit;
    const sl = signal.data.stop_loss;
    
    return {
      entry,
      takeProfit: tp,
      stopLoss: sl,
      potentialGain: signal.type === 'BUY' ? 
        ((tp - entry) / entry * 100).toFixed(2) :
        ((entry - tp) / entry * 100).toFixed(2),
      potentialLoss: signal.type === 'BUY' ?
        ((entry - sl) / entry * 100).toFixed(2) :
        ((sl - entry) / entry * 100).toFixed(2)
    };
  };

  return (
    <div className="signal-panel">
      <h2>🔔 Signaux de Trading</h2>
      
      <div className="signals-list">
        {signals.length === 0 ? (
          <div className="no-signals">
            <div className="waiting-icon">⏳</div>
            <p>En attente de signaux...</p>
            <small>Les signaux apparaîtront lorsque les conditions seront remplies</small>
          </div>
        ) : (
          signals.slice().reverse().map((signal, index) => {
            const profit = calculateProfit(signal);
            
            return (
              <div 
                key={index} 
                className={`signal-card ${signal.type.toLowerCase()}`}
              >
                <div className="signal-header">
                  <div className={`signal-type ${signal.type.toLowerCase()}`}>
                    {signal.type === 'BUY' ? '🔵 ACHAT' : '🔴 VENTE'}
                  </div>
                  <div className="signal-time">{formatTime(signal.timestamp)}</div>
                </div>

                <div className="signal-body">
                  <div className="signal-info">
                    <span className="info-label">Paire</span>
                    <span className="info-value">{config.pair}</span>
                  </div>

                  <div className="signal-info">
                    <span className="info-label">Indicateur</span>
                    <span className="info-value">{signal.indicator}</span>
                  </div>

                  <div className="signal-info highlight">
                    <span className="info-label">Prix d'entrée</span>
                    <span className="info-value">{signal.price.toFixed(2)}</span>
                  </div>

                  {profit && (
                    <>
                      <div className="signal-info success">
                        <span className="info-label">Take Profit</span>
                        <span className="info-value">
                          {profit.takeProfit.toFixed(2)}
                          <small className="profit-percent">
                            +{profit.potentialGain}%
                          </small>
                        </span>
                      </div>

                      <div className="signal-info danger">
                        <span className="info-label">Stop Loss</span>
                        <span className="info-value">
                          {profit.stopLoss.toFixed(2)}
                          <small className="loss-percent">
                            -{profit.potentialLoss}%
                          </small>
                        </span>
                      </div>
                    </>
                  )}

                  {signal.data && signal.data.signal_strength && (
                    <div className="signal-strength-bar">
                      <div className="strength-label">
                        Force du signal: {signal.data.signal_strength}%
                      </div>
                      <div className="strength-bar">
                        <div 
                          className="strength-fill"
                          style={{ width: `${signal.data.signal_strength}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                {signal.data && signal.data.interpretation && (
                  <div className="signal-footer">
                    <p className="interpretation">{signal.data.interpretation}</p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {signals.length > 0 && (
        <div className="signals-summary">
          <div className="summary-item">
            <span className="summary-label">Total signaux</span>
            <span className="summary-value">{signals.length}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Signaux ACHAT</span>
            <span className="summary-value buy">
              {signals.filter(s => s.type === 'BUY').length}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Signaux VENTE</span>
            <span className="summary-value sell">
              {signals.filter(s => s.type === 'SELL').length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default SignalPanel;
