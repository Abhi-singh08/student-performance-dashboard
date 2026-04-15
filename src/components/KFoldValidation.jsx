import React, { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { selectFeatures, trainTestSplit, kFoldCrossValidation } from '../utils/mlPipeline';

const MODEL_COLORS = {
  knn: '#3b82f6',
  decisionTree: '#10b981',
  randomForest: '#8b5cf6'
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">Fold {label}</div>
      {payload.map((p, i) => (
        <div key={i} className="value" style={{ color: p.color }}>
          {p.name}: {p.value}%
        </div>
      ))}
    </div>
  );
};

export default function KFoldValidation({ data, headers }) {
  const { selected } = useMemo(() => selectFeatures(data, headers, 0.1), [data, headers]);

  const allX = useMemo(() => data.map(r => selected.map(f => Number(r[f]))), [data, selected]);
  const allY = useMemo(() => data.map(r => Number(r.GRADE)), [data]);

  const { foldResults, averages } = useMemo(
    () => kFoldCrossValidation(allX, allY, 5),
    [allX, allY]
  );

  return (
    <div className="section">
      <div className="section-title">
        <span className="emoji">🔄</span> K-Fold Cross Validation (K=5)
      </div>

      {/* Averages */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-label">KNN Avg Accuracy</div>
          <div className="stat-value">{averages.knn}%</div>
          <div className="stat-detail">5-fold mean</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Decision Tree Avg</div>
          <div className="stat-value">{averages.decisionTree}%</div>
          <div className="stat-detail">5-fold mean</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Random Forest Avg</div>
          <div className="stat-value">{averages.randomForest}%</div>
          <div className="stat-detail">5-fold mean</div>
        </div>
        <div className="stat-card cyan">
          <div className="stat-label">K Folds</div>
          <div className="stat-value">5</div>
          <div className="stat-detail">Cross-validation folds</div>
        </div>
      </div>

      <div className="two-col">
        {/* Fold Results Chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-icon blue">📈</div>
            <div>
              <div className="card-title">Accuracy Across Folds</div>
              <div className="card-subtitle">Model performance per fold</div>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={foldResults}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="fold" label={{ value: 'Fold', position: 'insideBottom', offset: -5 }} />
                <YAxis domain={[0, 100]} label={{ value: 'Accuracy %', angle: -90, position: 'insideLeft' }} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="knn"
                  name="KNN"
                  stroke={MODEL_COLORS.knn}
                  strokeWidth={3}
                  dot={{ r: 5, fill: MODEL_COLORS.knn }}
                  activeDot={{ r: 7 }}
                />
                <Line
                  type="monotone"
                  dataKey="decisionTree"
                  name="Decision Tree"
                  stroke={MODEL_COLORS.decisionTree}
                  strokeWidth={3}
                  dot={{ r: 5, fill: MODEL_COLORS.decisionTree }}
                  activeDot={{ r: 7 }}
                />
                <Line
                  type="monotone"
                  dataKey="randomForest"
                  name="Random Forest"
                  stroke={MODEL_COLORS.randomForest}
                  strokeWidth={3}
                  dot={{ r: 5, fill: MODEL_COLORS.randomForest }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fold Results Table */}
        <div className="card">
          <div className="card-header">
            <div className="card-icon green">📋</div>
            <div>
              <div className="card-title">Fold-by-Fold Results</div>
              <div className="card-subtitle">Accuracy % per model per fold</div>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fold</th>
                  <th>KNN</th>
                  <th>Decision Tree</th>
                  <th>Random Forest</th>
                </tr>
              </thead>
              <tbody>
                {foldResults.map(f => (
                  <tr key={f.fold}>
                    <td style={{ fontWeight: 700 }}>Fold {f.fold}</td>
                    <td style={{ color: MODEL_COLORS.knn }}>{f.knn}%</td>
                    <td style={{ color: MODEL_COLORS.decisionTree }}>{f.decisionTree}%</td>
                    <td style={{ color: MODEL_COLORS.randomForest }}>{f.randomForest}%</td>
                  </tr>
                ))}
                <tr style={{ fontWeight: 700, borderTop: '2px solid var(--border-default)' }}>
                  <td>Average</td>
                  <td style={{ color: MODEL_COLORS.knn }}>{averages.knn}%</td>
                  <td style={{ color: MODEL_COLORS.decisionTree }}>{averages.decisionTree}%</td>
                  <td style={{ color: MODEL_COLORS.randomForest }}>{averages.randomForest}%</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
            {[
              { name: 'KNN (k=5)', color: MODEL_COLORS.knn },
              { name: 'Decision Tree', color: MODEL_COLORS.decisionTree },
              { name: 'Random Forest', color: MODEL_COLORS.randomForest }
            ].map(model => (
              <div key={model.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: model.color }} />
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{model.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Methodology */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header">
          <div className="card-icon purple">📖</div>
          <div>
            <div className="card-title">Cross-Validation Methodology</div>
            <div className="card-subtitle">How K-Fold CV reduces overfitting</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { step: '1', title: 'Split Data', desc: 'Divide dataset into 5 equal folds' },
            { step: '2', title: 'Iterate', desc: 'Use each fold as test set once' },
            { step: '3', title: 'Train', desc: 'Train on remaining 4 folds' },
            { step: '4', title: 'Evaluate', desc: 'Measure accuracy on held-out fold' },
            { step: '5', title: 'Average', desc: 'Compute mean accuracy across all folds' }
          ].map((item, i) => (
            <div
              key={i}
              style={{
                padding: 16,
                background: 'rgba(148, 163, 184, 0.04)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                textAlign: 'center'
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: 'var(--gradient-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                  fontWeight: 700,
                  color: 'white',
                  margin: '0 auto 10px'
                }}
              >
                {item.step}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                {item.title}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
