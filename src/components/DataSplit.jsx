import React, { useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer
} from 'recharts';
import { selectFeatures, trainTestSplit } from '../utils/mlPipeline';

export default function DataSplit({ data, headers }) {
  const { selected } = useMemo(() => selectFeatures(data, headers, 0.1), [data, headers]);
  const split = useMemo(() => trainTestSplit(data, selected, 'GRADE', 0.2, 42), [data, selected]);

  const pieData = [
    { name: 'Training Set', value: split.trainSize, color: '#3b82f6' },
    { name: 'Test Set', value: split.testSize, color: '#8b5cf6' }
  ];

  // Class distribution in train vs test
  const getClassDist = (rawData) => {
    const freq = {};
    rawData.forEach(r => { freq[r.GRADE] = (freq[r.GRADE] || 0) + 1; });
    return Object.entries(freq).sort((a, b) => +a[0] - +b[0]).map(([g, c]) => ({ grade: g, count: c }));
  };

  const trainDist = getClassDist(split.trainRaw);
  const testDist = getClassDist(split.testRaw);

  return (
    <div className="section">
      <div className="section-title">
        <span className="emoji">✂️</span> Data Split (Train / Test)
      </div>

      {/* Summary */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-label">Training Samples</div>
          <div className="stat-value">{split.trainSize}</div>
          <div className="stat-detail">80% of data</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Test Samples</div>
          <div className="stat-value">{split.testSize}</div>
          <div className="stat-detail">20% of data</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Features Used</div>
          <div className="stat-value">{selected.length}</div>
          <div className="stat-detail">Selected features</div>
        </div>
        <div className="stat-card cyan">
          <div className="stat-label">Random Seed</div>
          <div className="stat-value">42</div>
          <div className="stat-detail">Reproducible split</div>
        </div>
      </div>

      <div className="two-col">
        {/* Pie Chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-icon blue">🥧</div>
            <div>
              <div className="card-title">Split Ratio</div>
              <div className="card-subtitle">80/20 train-test split</div>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  innerRadius={70}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, value }) => `${name}: ${value}`}
                  labelLine={true}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Class Distribution */}
        <div className="card">
          <div className="card-header">
            <div className="card-icon purple">📊</div>
            <div>
              <div className="card-title">Class Distribution After Split</div>
              <div className="card-subtitle">Grade counts in train vs test</div>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Grade</th>
                  <th>Train Count</th>
                  <th>Test Count</th>
                  <th>Train %</th>
                  <th>Test %</th>
                </tr>
              </thead>
              <tbody>
                {trainDist.map(td => {
                  const testEntry = testDist.find(t => t.grade === td.grade);
                  const testCount = testEntry ? testEntry.count : 0;
                  return (
                    <tr key={td.grade}>
                      <td style={{ fontWeight: 700 }}>Grade {td.grade}</td>
                      <td>{td.count}</td>
                      <td>{testCount}</td>
                      <td>{((td.count / split.trainSize) * 100).toFixed(1)}%</td>
                      <td>{testCount > 0 ? ((testCount / split.testSize) * 100).toFixed(1) : '0.0'}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header">
          <div className="card-icon cyan">📋</div>
          <div>
            <div className="card-title">Split Configuration</div>
            <div className="card-subtitle">Parameters used for data splitting</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {[
            { label: 'Method', value: 'Stratified Shuffle', icon: '🔀' },
            { label: 'Train Ratio', value: '80%', icon: '📏' },
            { label: 'Test Ratio', value: '20%', icon: '📐' },
            { label: 'Random State', value: '42', icon: '🎲' },
            { label: 'Shuffle', value: 'Enabled', icon: '🔄' },
            { label: 'Target Variable', value: 'GRADE', icon: '🎯' }
          ].map((item, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: 12,
                background: 'rgba(148, 163, 184, 0.04)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.label}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
