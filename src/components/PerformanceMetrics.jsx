import React, { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import { selectFeatures, trainTestSplit, trainModels } from '../utils/mlPipeline';

const MODEL_COLORS = {
  'KNN (k=5)': '#3b82f6',
  'Decision Tree': '#10b981',
  'Random Forest': '#8b5cf6'
};

export default function PerformanceMetrics({ data, headers }) {
  const [selectedModel, setSelectedModel] = useState('KNN (k=5)');

  const { selected } = useMemo(() => selectFeatures(data, headers, 0.1), [data, headers]);
  const split = useMemo(() => trainTestSplit(data, selected, 'GRADE', 0.2, 42), [data, selected]);
  const { results } = useMemo(
    () => trainModels(split.train, split.test),
    [split.train, split.test]
  );

  const modelNames = Object.keys(results);
  const currentMetrics = results[selectedModel]?.metrics;

  // Overall comparison data
  const overallData = modelNames.map(name => ({
    name,
    accuracy: +(results[name].metrics.accuracy * 100).toFixed(1),
    precision: +(results[name].metrics.macroPrecision * 100).toFixed(1),
    recall: +(results[name].metrics.macroRecall * 100).toFixed(1),
    f1: +(results[name].metrics.macroF1 * 100).toFixed(1)
  }));

  // Best model
  const bestModel = modelNames.reduce((best, name) =>
    results[name].metrics.accuracy > results[best].metrics.accuracy ? name : best
  , modelNames[0]);

  return (
    <div className="section">
      <div className="section-title">
        <span className="emoji">📊</span> Performance Metrics
      </div>

      {/* Overall Summary */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div className="card-icon green">🏆</div>
          <div>
            <div className="card-title">Final Model Comparison</div>
            <div className="card-subtitle">Overall performance summary</div>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Accuracy</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1-Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {overallData.map(row => (
                <tr key={row.name}>
                  <td style={{ fontWeight: 700, color: MODEL_COLORS[row.name] }}>{row.name}</td>
                  <td>{row.accuracy}%</td>
                  <td>{row.precision}%</td>
                  <td>{row.recall}%</td>
                  <td>{row.f1}%</td>
                  <td>
                    {row.name === bestModel
                      ? <span className="badge green">🏆 Best</span>
                      : <span className="badge blue">Evaluated</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Per-Model Deep Dive */}
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Detailed view:</span>
        {modelNames.map(name => (
          <button
            key={name}
            className={`tab-btn ${selectedModel === name ? 'active' : ''}`}
            onClick={() => setSelectedModel(name)}
            style={{
              borderColor: selectedModel === name ? MODEL_COLORS[name] : 'transparent',
              color: selectedModel === name ? MODEL_COLORS[name] : undefined
            }}
          >
            {name}
          </button>
        ))}
      </div>

      {currentMetrics && (
        <div className="two-col">
          {/* Per-class metrics */}
          <div className="card">
            <div className="card-header">
              <div className="card-icon" style={{ background: `${MODEL_COLORS[selectedModel]}20`, color: MODEL_COLORS[selectedModel] }}>
                📋
              </div>
              <div>
                <div className="card-title">{selectedModel} — Per-Class Metrics</div>
                <div className="card-subtitle">Precision, Recall, F1 per class</div>
              </div>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>TP</th>
                    <th>FP</th>
                    <th>FN</th>
                    <th>Precision</th>
                    <th>Recall</th>
                    <th>F1-Score</th>
                  </tr>
                </thead>
                <tbody>
                  {currentMetrics.perClass.map(pc => (
                    <tr key={pc.label}>
                      <td style={{ fontWeight: 700 }}>Grade {pc.label}</td>
                      <td>{pc.tp}</td>
                      <td>{pc.fp}</td>
                      <td>{pc.fn}</td>
                      <td className={`metric-value ${pc.precision >= 0.5 ? 'good' : 'medium'}`}>
                        {(pc.precision * 100).toFixed(1)}%
                      </td>
                      <td className={`metric-value ${pc.recall >= 0.5 ? 'good' : 'medium'}`}>
                        {(pc.recall * 100).toFixed(1)}%
                      </td>
                      <td className={`metric-value ${pc.f1 >= 0.5 ? 'good' : 'medium'}`}>
                        {(pc.f1 * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Confusion Matrix */}
          <div className="card">
            <div className="card-header">
              <div className="card-icon amber">🔢</div>
              <div>
                <div className="card-title">{selectedModel} — Confusion Matrix</div>
                <div className="card-subtitle">Rows: Actual, Columns: Predicted</div>
              </div>
            </div>
            <div style={{ overflowX: 'auto', marginTop: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
                <span>← Predicted →</span>
                <span>↓ Actual</span>
              </div>
              <div
                className="confusion-grid"
                style={{
                  gridTemplateColumns: `50px repeat(${currentMetrics.labels.length}, 48px)`,
                  gap: 3
                }}
              >
                <div className="cm-header" />
                {currentMetrics.labels.map(l => (
                  <div key={l} className="cm-header" style={{ fontWeight: 700 }}>{l}</div>
                ))}
                {currentMetrics.labels.map(actual => {
                  const maxVal = Math.max(
                    ...currentMetrics.labels.map(p => currentMetrics.confusionMatrix[actual]?.[p] || 0)
                  );
                  return (
                    <React.Fragment key={actual}>
                      <div className="cm-header" style={{ fontWeight: 700 }}>{actual}</div>
                      {currentMetrics.labels.map(pred => {
                        const val = currentMetrics.confusionMatrix[actual]?.[pred] || 0;
                        const intensity = maxVal > 0 ? val / maxVal : 0;
                        const isDiag = actual === pred;
                        return (
                          <div
                            key={pred}
                            className="cm-cell"
                            style={{
                              width: 48,
                              height: 48,
                              background: isDiag
                                ? `rgba(16, 185, 129, ${0.1 + intensity * 0.7})`
                                : `rgba(239, 68, 68, ${0.05 + intensity * 0.4})`,
                              color: intensity > 0.3 ? 'white' : 'var(--text-secondary)',
                              fontWeight: isDiag ? 700 : 400
                            }}
                          >
                            {val}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Per-class F1 Bar Chart */}
      {currentMetrics && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-header">
            <div className="card-icon purple">📊</div>
            <div>
              <div className="card-title">{selectedModel} — F1-Score by Class</div>
              <div className="card-subtitle">Per-class F1 performance</div>
            </div>
          </div>
          <div className="chart-container-sm">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentMetrics.perClass.map(pc => ({ name: `G${pc.label}`, f1: +(pc.f1 * 100).toFixed(1) }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={val => `${val}%`}
                  contentStyle={{
                    background: 'rgba(26, 31, 53, 0.95)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 8
                  }}
                />
                <Bar dataKey="f1" name="F1-Score" radius={[6, 6, 0, 0]}>
                  {currentMetrics.perClass.map((pc, i) => (
                    <Cell
                      key={i}
                      fill={pc.f1 >= 0.5 ? '#10b981' : pc.f1 >= 0.25 ? '#f59e0b' : '#ef4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
