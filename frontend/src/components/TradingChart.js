import React, { useEffect, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import './TradingChart.css';

function TradingChart({ pair, signals, config, currentPrice }) {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const [priceHistory, setPriceHistory] = useState([]);
  const [timestamps, setTimestamps] = useState([]);

  useEffect(() => {
    // Récupérer les données historiques
    fetchHistoricalData();
    
    const interval = setInterval(() => {
      if (currentPrice) {
        setPriceHistory(prev => {
          const newHistory = [...prev, currentPrice];
          return newHistory.slice(-100); // Garder les 100 dernières valeurs
        });
        
        setTimestamps(prev => {
          const newTimestamps = [...prev, new Date()];
          return newTimestamps.slice(-100);
        });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [currentPrice]);

  const fetchHistoricalData = async () => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://192.168.1.56:8000';
      const response = await fetch(`${apiUrl}/api/market-data/${pair}`);
      const data = await response.json();
      
      if (data.prices) {
        setPriceHistory(data.prices.slice(-100));
        setTimestamps(data.timestamps ? data.timestamps.slice(-100).map(t => new Date(t)) : []);
      }
    } catch (error) {
      console.error('Error fetching historical data:', error);
    }
  };

  useEffect(() => {
    if (!chartRef.current || priceHistory.length === 0) return;

    const ctx = chartRef.current.getContext('2d');

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // Créer les annotations pour les signaux
    const annotations = {};
    signals.forEach((signal, index) => {
      const signalIndex = priceHistory.length - (signals.length - index);
      
      if (signal.type === 'BUY') {
        annotations[`buy${index}`] = {
          type: 'point',
          xValue: signalIndex,
          yValue: signal.price,
          backgroundColor: 'rgba(76, 175, 80, 0.8)',
          borderColor: 'rgb(76, 175, 80)',
          borderWidth: 2,
          radius: 8,
          label: {
            content: '🔵 ACHAT',
            enabled: true,
            position: 'top'
          }
        };
        
        // Ajouter les lignes TP et SL
        if (signal.data.take_profit) {
          annotations[`tp${index}`] = {
            type: 'line',
            yMin: signal.data.take_profit,
            yMax: signal.data.take_profit,
            borderColor: 'rgb(76, 175, 80)',
            borderWidth: 2,
            borderDash: [5, 5],
            label: {
              content: `TP: ${signal.data.take_profit}`,
              enabled: true,
              position: 'end'
            }
          };
        }
        
        if (signal.data.stop_loss) {
          annotations[`sl${index}`] = {
            type: 'line',
            yMin: signal.data.stop_loss,
            yMax: signal.data.stop_loss,
            borderColor: 'rgb(244, 67, 54)',
            borderWidth: 2,
            borderDash: [5, 5],
            label: {
              content: `SL: ${signal.data.stop_loss}`,
              enabled: true,
              position: 'end'
            }
          };
        }
      } else if (signal.type === 'SELL') {
        annotations[`sell${index}`] = {
          type: 'point',
          xValue: signalIndex,
          yValue: signal.price,
          backgroundColor: 'rgba(244, 67, 54, 0.8)',
          borderColor: 'rgb(244, 67, 54)',
          borderWidth: 2,
          radius: 8,
          label: {
            content: '🔴 VENTE',
            enabled: true,
            position: 'bottom'
          }
        };
        
        if (signal.data.take_profit) {
          annotations[`tp${index}`] = {
            type: 'line',
            yMin: signal.data.take_profit,
            yMax: signal.data.take_profit,
            borderColor: 'rgb(76, 175, 80)',
            borderWidth: 2,
            borderDash: [5, 5],
            label: {
              content: `TP: ${signal.data.take_profit}`,
              enabled: true,
              position: 'end'
            }
          };
        }
        
        if (signal.data.stop_loss) {
          annotations[`sl${index}`] = {
            type: 'line',
            yMin: signal.data.stop_loss,
            yMax: signal.data.stop_loss,
            borderColor: 'rgb(244, 67, 54)',
            borderWidth: 2,
            borderDash: [5, 5],
            label: {
              content: `SL: ${signal.data.stop_loss}`,
              enabled: true,
              position: 'end'
            }
          };
        }
      }
    });

    chartInstance.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: timestamps.map((t, i) => i),
        datasets: [{
          label: `Prix ${pair}`,
          data: priceHistory,
          borderColor: 'rgb(33, 150, 243)',
          backgroundColor: 'rgba(33, 150, 243, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              color: '#333',
              font: {
                size: 12,
                weight: 'bold'
              }
            }
          },
          title: {
            display: true,
            text: `Graphique ${pair} - Temps Réel`,
            color: '#333',
            font: {
              size: 16,
              weight: 'bold'
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `Prix: ${context.parsed.y.toFixed(2)}`;
              }
            }
          },
          annotation: {
            annotations: annotations
          }
        },
        scales: {
          x: {
            display: true,
            title: {
              display: true,
              text: 'Temps',
              color: '#666'
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          },
          y: {
            display: true,
            title: {
              display: true,
              text: 'Prix',
              color: '#666'
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          }
        }
      }
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [priceHistory, signals, timestamps, pair]);

  return (
    <div className="trading-chart">
      <canvas ref={chartRef}></canvas>
    </div>
  );
}

export default TradingChart;
