import React, { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, ScatterChart, Scatter
} from 'recharts';
import { getDistributions, getGradeDistribution, getCorrelationMatrix } from '../utils/mlPipeline';

const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">{label || payload[0]?.name}</div>
      {payload.map((p, i) => (
        <div key={i} className="value" style={{ color: p.color }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  );
};

export default function EDA({ data, headers }) {
  const [selectedFeature, setSelectedFeature] = useState('1');
  const [tab, setTab] = useState('distributions');

  const distributions = useMemo(() => getDistributions(data, headers), [data, headers]);
  const gradeDistribution = useMemo(() => getGradeDistribution(data), [data]);
  const { cols: corrCols, matrix: corrMatrix } = useMemo(
    () => getCorrelationMatrix(data, headers), [data, headers]
  );

  const featureCols = headers.filter(h => h !== 'STUDENT ID' && h !== 'GRADE');

  // Compute top correlations with GRADE
  const gradeCorrelations = useMemo(() => {
    const gradeIdx = corrCols.indexOf('GRADE');
    if (gradeIdx === -1) return [];
    return corrCols
      .filter(c => c !== 'GRADE')
      .map(col => {
        const entry = corrMatrix.find(m => m.x === col && m.y === 'GRADE');
        return { feature: col, correlation: entry ? entry.value : 0 };
      })
      .sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation))
      .slice(0, 15);
  }, [corrCols, corrMatrix]);

  return (
    <div className="section">
      <div className="section-title">
        <span className="emoji">🔍</span> Exploratory Data Analysis
      </div>

      {/* Tab bar */}
      <div className="tab-bar">
        <button className={`tab-btn ${tab === 'distributions' ? 'active' : ''}`} onClick={() => setTab('distributions')}>
          Distributions
        </button>
        <button className={`tab-btn ${tab === 'grade' ? 'active' : ''}`} onClick={() => setTab('grade')}>
          Grade Analysis
        </button>
        <button className={`tab-btn ${tab === 'correlations' ? 'active' : ''}`} onClick={() => setTab('correlations')}>
          Correlations
        </button>
        <button className={`tab-btn ${tab === 'heatmap' ? 'active' : ''}`} onClick={() => setTab('heatmap')}>
          Correlation Heatmap
        </button>
      </div>

      {/* Distributions Tab */}
      {tab === 'distributions' && (
        <div>
          <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Select Feature:</span>
            <select
              className="select-control"
              value={selectedFeature}
              onChange={e => setSelectedFeature(e.target.value)}
            >
              {featureCols.map(f => (
                <option key={f} value={f}>Feature {f}</option>
              ))}
            </select>
          </div>
          <div className="two-col">
            <div className="card">
              <div className="card-header">
                <div className="card-icon blue">📊</div>
                <div>
                  <div className="card-title">Feature {selectedFeature} Distribution</div>
                  <div className="card-subtitle">Value frequency histogram</div>
                </div>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distributions[selectedFeature] || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="value" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                      {(distributions[selectedFeature] || []).map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-icon cyan">📋</div>
                <div>
                  <div className="card-title">Feature {selectedFeature} — Statistics</div>
                  <div className="card-subtitle">Value counts and percentages</div>
                </div>
              </div>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Value</th>
                      <th>Count</th>
                      <th>Percentage</th>
                      <th>Visual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(distributions[selectedFeature] || []).map((d, i) => (
                      <tr key={d.value}>
                        <td style={{ fontWeight: 700 }}>{d.value}</td>
                        <td>{d.count}</td>
                        <td>{((d.count / data.length) * 100).toFixed(1)}%</td>
                        <td>
                          <div className="progress-bar-container" style={{ width: 120 }}>
                            <div
                              className="progress-bar-fill blue"
                              style={{ width: `${(d.count / data.length) * 100}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grade Analysis Tab */}
      {tab === 'grade' && (
        <div className="two-col">
          <div className="card">
            <div className="card-header">
              <div className="card-icon green">🎯</div>
              <div>
                <div className="card-title">Grade Distribution</div>
                <div className="card-subtitle">Target variable breakdown</div>
              </div>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gradeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="grade" label={{ value: 'Grade', position: 'insideBottom', offset: -5 }} />
                  <YAxis label={{ value: 'Count', angle: -90, position: 'insideLeft' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {gradeDistribution.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-icon purple">🥧</div>
              <div>
                <div className="card-title">Grade Proportion</div>
                <div className="card-subtitle">Pie chart showing class balance</div>
              </div>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={gradeDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    innerRadius={60}
                    dataKey="count"
                    nameKey="grade"
                    label={({ grade, count }) => `G${grade}:${count}`}
                    labelLine={false}
                  >
                    {gradeDistribution.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Correlations Tab */}
      {tab === 'correlations' && (
        <div className="card">
          <div className="card-header">
            <div className="card-icon amber">📐</div>
            <div>
              <div className="card-title">Top Feature Correlations with GRADE</div>
              <div className="card-subtitle">Pearson correlation coefficients (absolute value)</div>
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            {gradeCorrelations.map((item, i) => (
              <div className="feature-bar" key={item.feature}>
                <span className="feature-name">{item.feature}</span>
                <div className="feature-bar-track">
                  <div
                    className="feature-bar-fill"
                    style={{
                      width: `${Math.abs(item.correlation) * 100}%`,
                      background: item.correlation >= 0
                        ? 'linear-gradient(90deg, #3b82f6, #06b6d4)'
                        : 'linear-gradient(90deg, #ef4444, #f59e0b)',
                    }}
                  />
                </div>
                <span className="feature-value">
                  {item.correlation > 0 ? '+' : ''}{item.correlation.toFixed(3)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Heatmap Tab — simplified subset */}
      {tab === 'heatmap' && (
        <div className="card">
          <div className="card-header">
            <div className="card-icon pink">🗺️</div>
            <div>
              <div className="card-title">Correlation Heatmap</div>
              <div className="card-subtitle">Feature-to-feature Pearson correlations (subset: top features + GRADE + COURSE ID)</div>
            </div>
          </div>
          <HeatmapView corrCols={corrCols} corrMatrix={corrMatrix} gradeCorrelations={gradeCorrelations} />
        </div>
      )}
    </div>
  );
}

function HeatmapView({ corrCols, corrMatrix, gradeCorrelations }) {
  // Show top 10 features + GRADE + COURSE ID
  const shown = [
    ...gradeCorrelations.slice(0, 10).map(g => g.feature),
    'COURSE ID',
    'GRADE'
  ].filter(c => corrCols.includes(c));

  const getColor = (val) => {
    if (val >= 0.7) return 'rgba(16, 185, 129, 0.85)';
    if (val >= 0.4) return 'rgba(59, 130, 246, 0.7)';
    if (val >= 0.2) return 'rgba(59, 130, 246, 0.35)';
    if (val >= 0) return 'rgba(59, 130, 246, 0.15)';
    if (val >= -0.2) return 'rgba(239, 68, 68, 0.15)';
    if (val >= -0.4) return 'rgba(239, 68, 68, 0.35)';
    return 'rgba(239, 68, 68, 0.7)';
  };

  return (
    <div className="heatmap-container">
      <div
        className="heatmap-grid"
        style={{ gridTemplateColumns: `60px repeat(${shown.length}, 42px)` }}
      >
        {/* Header row */}
        <div></div>
        {shown.map(col => (
          <div key={col} className="heatmap-label" style={{ transform: 'rotate(-45deg)', fontSize: 9 }}>
            {col}
          </div>
        ))}

        {/* Data rows */}
        {shown.map(rowCol => (
          <React.Fragment key={rowCol}>
            <div className="heatmap-label" style={{ justifyContent: 'flex-end', paddingRight: 6, fontSize: 9 }}>
              {rowCol}
            </div>
            {shown.map(colCol => {
              const entry = corrMatrix.find(m => m.x === rowCol && m.y === colCol);
              const val = entry ? entry.value : 0;
              return (
                <div
                  key={colCol}
                  className="heatmap-cell"
                  style={{ background: getColor(val), color: Math.abs(val) > 0.3 ? 'white' : 'var(--text-secondary)' }}
                  title={`${rowCol} vs ${colCol}: ${val}`}
                >
                  {val.toFixed(1)}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
