import React, { useMemo } from 'react';
import { getDataSummary } from '../utils/mlPipeline';

export default function InputData({ data, headers }) {
  const stats = useMemo(() => getDataSummary(data, headers), [data, headers]);
  const featureCols = headers.filter(h => h !== 'STUDENT ID');

  return (
    <div className="section">
      <div className="section-title">
        <span className="emoji">📊</span> Input Data Overview
      </div>

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-label">Total Students</div>
          <div className="stat-value">{data.length}</div>
          <div className="stat-detail">Records loaded</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Features</div>
          <div className="stat-value">{headers.length - 2}</div>
          <div className="stat-detail">Columns 1 – 30</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Target</div>
          <div className="stat-value">GRADE</div>
          <div className="stat-detail">Classification target</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Course IDs</div>
          <div className="stat-value">{new Set(data.map(r => r['COURSE ID'])).size}</div>
          <div className="stat-detail">Unique courses</div>
        </div>
      </div>

      {/* Data Preview Table */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-icon blue">📋</div>
          <div>
            <div className="card-title">Data Preview</div>
            <div className="card-subtitle">First 10 rows of the dataset</div>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                {headers.map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.slice(0, 10).map((row, i) => (
                <tr key={i}>
                  {headers.map(h => <td key={h}>{row[h]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feature Statistics */}
      <div className="card">
        <div className="card-header">
          <div className="card-icon purple">📈</div>
          <div>
            <div className="card-title">Descriptive Statistics</div>
            <div className="card-subtitle">Summary statistics for each feature</div>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th>Count</th>
                <th>Mean</th>
                <th>Std</th>
                <th>Min</th>
                <th>Median</th>
                <th>Max</th>
              </tr>
            </thead>
            <tbody>
              {featureCols.map(col => (
                <tr key={col}>
                  <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{col}</td>
                  <td>{stats[col].count}</td>
                  <td>{stats[col].mean}</td>
                  <td>{stats[col].std}</td>
                  <td>{stats[col].min}</td>
                  <td>{stats[col].median}</td>
                  <td>{stats[col].max}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
