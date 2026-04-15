import React, { useMemo } from 'react';
import { cleanData } from '../utils/mlPipeline';

export default function DataCleaning({ data, headers, onDataCleaned }) {
  const result = useMemo(() => {
    const res = cleanData(data, headers);
    if (onDataCleaned) onDataCleaned(res.cleaned);
    return res;
  }, [data, headers]);

  const numericCols = headers.filter(h => h !== 'STUDENT ID');

  return (
    <div className="section">
      <div className="section-title">
        <span className="emoji">🧹</span> Data Engineering & Cleaning
      </div>

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card green">
          <div className="stat-label">Records Processed</div>
          <div className="stat-value">{data.length}</div>
          <div className="stat-detail">Rows cleaned</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Null Values Filled</div>
          <div className="stat-value">{result.nullsFilled}</div>
          <div className="stat-detail">Mean imputation</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Outliers Capped</div>
          <div className="stat-value">{result.outliersCapped}</div>
          <div className="stat-detail">IQR method</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Features</div>
          <div className="stat-value">{numericCols.length}</div>
          <div className="stat-detail">Numeric columns</div>
        </div>
      </div>

      {/* Techniques Used */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-icon green">⚙️</div>
          <div>
            <div className="card-title">Cleaning Techniques Applied</div>
            <div className="card-subtitle">Data engineering pipeline steps</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {[
            { title: 'Missing Value Imputation', desc: 'Null/NaN values replaced with column mean (rounded)', icon: '🔧', badge: 'Mean Imputation' },
            { title: 'Outlier Detection & Capping', desc: 'IQR method: values beyond Q1-1.5×IQR and Q3+1.5×IQR are capped', icon: '📏', badge: 'IQR Capping' },
            { title: 'Data Type Conversion', desc: 'All feature columns cast to numeric integers', icon: '🔄', badge: 'Type Casting' },
            { title: 'Consistency Check', desc: 'Ensured all rows have consistent column count and valid data', icon: '✅', badge: 'Validation' }
          ].map((tech, i) => (
            <div
              key={i}
              style={{
                padding: 16,
                background: 'rgba(148, 163, 184, 0.04)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 20 }}>{tech.icon}</span>
                <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{tech.title}</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>{tech.desc}</p>
              <span className="badge green">{tech.badge}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Outlier Bounds Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-icon amber">📐</div>
          <div>
            <div className="card-title">Outlier Bounds (IQR Method)</div>
            <div className="card-subtitle">Lower and upper bounds per feature</div>
          </div>
        </div>
        <div className="table-wrapper" style={{ maxHeight: 400, overflowY: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th>Mean</th>
                <th>Lower Bound</th>
                <th>Upper Bound</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {numericCols.map(col => (
                <tr key={col}>
                  <td style={{ fontWeight: 600 }}>{col}</td>
                  <td>{result.means[col]?.toFixed(2)}</td>
                  <td>{result.bounds[col]?.lower.toFixed(2)}</td>
                  <td>{result.bounds[col]?.upper.toFixed(2)}</td>
                  <td>
                    <span className="badge green">✔ Applied</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
