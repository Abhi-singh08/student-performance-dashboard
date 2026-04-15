import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { selectFeatures, trainTestSplit, trainModels } from '../utils/mlPipeline';

const MODEL_COLORS = {
  'KNN (k=5)': '#3b82f6',
  'Decision Tree': '#10b981',
  'Random Forest': '#8b5cf6'
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">{payload[0]?.payload?.name || payload[0]?.name}</div>
      {payload.map((p, i) => (
        <div key={i} className="value" style={{ color: p.color }}>
          {p.name}: {(p.value * 100).toFixed(1)}%
        </div>
      ))}
    </div>
  );
};

export default function ModelTraining({ data, headers }) {
  const { selected } = useMemo(() => selectFeatures(data, headers, 0.1), [data, headers]);
  const split = useMemo(() => trainTestSplit(data, selected, 'GRADE', 0.2, 42), [data, selected]);
  const { results } = useMemo(
    () => trainModels(split.train, split.test),
    [split.train, split.test]
  );

  const modelNames = Object.keys(results);

  // Comparison bar chart data
  const comparisonData = modelNames.map(name => ({
    name: name,
    accuracy: results[name].metrics.accuracy,
    precision: results[name].metrics.macroPrecision,
    recall: results[name].metrics.macroRecall,
    f1: results[name].metrics.macroF1
  }));

  // Radar chart data
  const radarData = ['accuracy', 'precision', 'recall', 'f1'].map(metric => {
    const entry = { metric: metric.charAt(0).toUpperCase() + metric.slice(1) };
    modelNames.forEach(name => {
      entry[name] = metric === 'accuracy'
        ? results[name].metrics.accuracy
        : results[name].metrics[`macro${metric.charAt(0).toUpperCase() + metric.slice(1)}`] || results[name].metrics.accuracy;
    });
    return entry;
  });

  // Best model
  const bestModel = modelNames.reduce((best, name) =>
    results[name].metrics.accuracy > results[best].metrics.accuracy ? name : best
  , modelNames[0]);

  return (
    <div className="section">
      <div className="section-title">
        <span className="emoji">⚡</span> Model Training & Results
      </div>

      {/* Model Cards */}
      <div className="model-cards-grid">
        {modelNames.map(name => {
          const m = results[name].metrics;
          const isBest = name === bestModel;
          return (
            <div className={`model-card ${isBest ? 'best' : ''}`} key={name}>
              {isBest && (
                <div className="best-badge">
                  <span className="badge green">🏆 Best Model</span>
                </div>
              )}
              <div className="model-name" style={{ color: MODEL_COLORS[name] }}>
                {name}
              </div>
              <div className="metric-row">
                <span className="metric-label">Accuracy</span>
                <span className={`metric-value ${m.accuracy >= 0.5 ? 'good' : m.accuracy >= 0.3 ? 'medium' : 'poor'}`}>
                  {(m.accuracy * 100).toFixed(1)}%
                </span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Precision (Macro)</span>
                <span className={`metric-value ${m.macroPrecision >= 0.5 ? 'good' : 'medium'}`}>
                  {(m.macroPrecision * 100).toFixed(1)}%
                </span>
              </div>
              <div className="metric-row">
                <span className="metric-label">Recall (Macro)</span>
                <span className={`metric-value ${m.macroRecall >= 0.5 ? 'good' : 'medium'}`}>
                  {(m.macroRecall * 100).toFixed(1)}%
                </span>
              </div>
              <div className="metric-row">
                <span className="metric-label">F1-Score (Macro)</span>
                <span className={`metric-value ${m.macroF1 >= 0.5 ? 'good' : 'medium'}`}>
                  {(m.macroF1 * 100).toFixed(1)}%
                </span>
              </div>

              {/* Accuracy bar */}
              <div style={{ marginTop: 16 }}>
                <div className="progress-bar-container" style={{ height: 10 }}>
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${m.accuracy * 100}%`,
                      background: MODEL_COLORS[name]
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="two-col">
        {/* Comparison Chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-icon blue">📊</div>
            <div>
              <div className="card-title">Model Comparison</div>
              <div className="card-subtitle">Accuracy, Precision, Recall, F1</div>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 1]} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="accuracy" name="Accuracy" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="precision" name="Precision" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recall" name="Recall" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="f1" name="F1-Score" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-icon purple">🎯</div>
            <div>
              <div className="card-title">Performance Radar</div>
              <div className="card-subtitle">Multi-metric comparison</div>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(148, 163, 184, 0.15)" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <PolarRadiusAxis domain={[0, 1]} tick={{ fontSize: 9 }} />
                {modelNames.map(name => (
                  <Radar
                    key={name}
                    name={name}
                    dataKey={name}
                    stroke={MODEL_COLORS[name]}
                    fill={MODEL_COLORS[name]}
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                ))}
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Confusion Matrices */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header">
          <div className="card-icon amber">🔢</div>
          <div>
            <div className="card-title">Confusion Matrices</div>
            <div className="card-subtitle">Predicted vs Actual for each model</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
          {modelNames.map(name => {
            const m = results[name].metrics;
            const maxVal = Math.max(...m.labels.map(a => Math.max(...m.labels.map(p => m.confusionMatrix[a]?.[p] || 0))));
            return (
              <div key={name}>
                <div style={{ fontSize: 14, fontWeight: 600, color: MODEL_COLORS[name], marginBottom: 12 }}>
                  {name}
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <div
                    className="confusion-grid"
                    style={{
                      gridTemplateColumns: `40px repeat(${m.labels.length}, 44px)`,
                      gap: 2
                    }}
                  >
                    <div className="cm-header" />
                    {m.labels.map(l => (
                      <div key={l} className="cm-header">{l}</div>
                    ))}
                    {m.labels.map(actual => (
                      <React.Fragment key={actual}>
                        <div className="cm-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {actual}
                        </div>
                        {m.labels.map(pred => {
                          const val = m.confusionMatrix[actual]?.[pred] || 0;
                          const intensity = maxVal > 0 ? val / maxVal : 0;
                          const isDiag = actual === pred;
                          return (
                            <div
                              key={pred}
                              className="cm-cell"
                              style={{
                                background: isDiag
                                  ? `rgba(16, 185, 129, ${0.15 + intensity * 0.65})`
                                  : `rgba(239, 68, 68, ${0.05 + intensity * 0.45})`,
                                color: intensity > 0.4 ? 'white' : 'var(--text-secondary)'
                              }}
                            >
                              {val}
                            </div>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
