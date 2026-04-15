import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, ReferenceLine
} from 'recharts';
import { selectFeatures } from '../utils/mlPipeline';

const GRADIENT_COLORS = [
  '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
  '#f59e0b', '#ef4444', '#14b8a6', '#6366f1', '#84cc16'
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">Feature {payload[0]?.payload?.feature}</div>
      <div className="value">Correlation: {payload[0]?.value?.toFixed(4)}</div>
    </div>
  );
};

export default function FeatureSelection({ data, headers }) {
  const { scores, selected, threshold } = useMemo(
    () => selectFeatures(data, headers, 0.1),
    [data, headers]
  );

  const chartData = scores.slice(0, 20);
  const rejected = scores.filter(s => !selected.includes(s.feature));

  return (
    <div className="section">
      <div className="section-title">
        <span className="emoji">🎯</span> Feature Selection
      </div>

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-label">Total Features</div>
          <div className="stat-value">{scores.length}</div>
          <div className="stat-detail">Evaluated</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Selected Features</div>
          <div className="stat-value">{selected.length}</div>
          <div className="stat-detail">Above threshold</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Rejected Features</div>
          <div className="stat-value">{rejected.length}</div>
          <div className="stat-detail">Below threshold</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Threshold</div>
          <div className="stat-value">{threshold}</div>
          <div className="stat-detail">Min |correlation|</div>
        </div>
      </div>

      <div className="two-col">
        {/* Feature Importance Chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-icon blue">📊</div>
            <div>
              <div className="card-title">Feature Importance Ranking</div>
              <div className="card-subtitle">|Correlation| with GRADE (top 20)</div>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 'auto']} />
                <YAxis dataKey="feature" type="category" width={50} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine x={threshold} stroke="#f59e0b" strokeDasharray="5 5" label={{ value: 'Threshold', fill: '#f59e0b', fontSize: 10 }} />
                <Bar dataKey="correlation" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={entry.correlation >= threshold ? GRADIENT_COLORS[i % GRADIENT_COLORS.length] : 'rgba(148, 163, 184, 0.2)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Selected Features List */}
        <div className="card">
          <div className="card-header">
            <div className="card-icon green">✅</div>
            <div>
              <div className="card-title">Selected Features</div>
              <div className="card-subtitle">Features used for model training</div>
            </div>
          </div>
          <div style={{ maxHeight: 350, overflowY: 'auto' }}>
            {scores.map((item, i) => (
              <div className="feature-bar" key={item.feature}>
                <span className="feature-name">{item.feature}</span>
                <div className="feature-bar-track">
                  <div
                    className="feature-bar-fill"
                    style={{
                      width: `${item.correlation * 100 / (scores[0]?.correlation || 1)}%`,
                      background: selected.includes(item.feature)
                        ? 'linear-gradient(90deg, #10b981, #06b6d4)'
                        : 'rgba(148, 163, 184, 0.15)',
                    }}
                  />
                </div>
                <span className="feature-value">{item.correlation.toFixed(3)}</span>
                {selected.includes(item.feature)
                  ? <span className="badge green" style={{ fontSize: 10 }}>✔</span>
                  : <span className="badge red" style={{ fontSize: 10 }}>✘</span>
                }
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
