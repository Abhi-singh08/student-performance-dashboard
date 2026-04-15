import React from 'react';

export default function ModelSelection() {
  const models = [
    {
      name: 'K-Nearest Neighbors (KNN)',
      icon: '🔵',
      color: '#3b82f6',
      type: 'Instance-based',
      description: 'Non-parametric classifier that finds the K closest training samples to a new data point and predicts the majority class among them.',
      params: [
        { key: 'k (neighbors)', value: '5' },
        { key: 'Distance Metric', value: 'Euclidean' },
        { key: 'Scaling', value: 'Z-score Standardization' }
      ],
      pros: ['Simple and intuitive', 'No training phase', 'Non-linear boundaries'],
      cons: ['Slow prediction on large data', 'Sensitive to feature scale', 'Curse of dimensionality']
    },
    {
      name: 'Decision Tree',
      icon: '🌳',
      color: '#10b981',
      type: 'Tree-based',
      description: 'Recursive partitioning algorithm that splits data using Gini impurity to create interpretable decision rules.',
      params: [
        { key: 'Max Depth', value: '6' },
        { key: 'Min Samples Split', value: '3' },
        { key: 'Criterion', value: 'Gini Impurity' }
      ],
      pros: ['Highly interpretable', 'Handles non-linear data', 'No feature scaling needed'],
      cons: ['Prone to overfitting', 'Unstable with small changes', 'Biased toward dominant classes']
    },
    {
      name: 'Random Forest',
      icon: '🌲',
      color: '#8b5cf6',
      type: 'Ensemble',
      description: 'Ensemble of decision trees trained on bootstrap samples with random feature subsets. Predictions are made by majority voting.',
      params: [
        { key: 'Number of Trees', value: '15' },
        { key: 'Max Depth', value: '6' },
        { key: 'Bootstrap', value: 'Enabled' }
      ],
      pros: ['Reduces overfitting', 'Handles high dimensionality', 'Feature importance ranking'],
      cons: ['Less interpretable', 'Computationally expensive', 'Memory intensive']
    }
  ];

  return (
    <div className="section">
      <div className="section-title">
        <span className="emoji">🤖</span> Model Selection
      </div>

      <div className="model-cards-grid">
        {models.map((model, i) => (
          <div className="card" key={i} style={{ position: 'relative', overflow: 'hidden' }}>
            {/* Top gradient bar */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: model.color,
                borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0'
              }}
            />

            <div className="card-header">
              <div className="card-icon" style={{ background: `${model.color}20`, color: model.color }}>
                {model.icon}
              </div>
              <div>
                <div className="card-title">{model.name}</div>
                <div className="card-subtitle">{model.type} Classifier</div>
              </div>
            </div>

            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>
              {model.description}
            </p>

            {/* Hyperparameters */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Hyperparameters
              </div>
              {model.params.map((p, j) => (
                <div key={j} className="metric-row">
                  <span className="metric-label">{p.key}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", color: model.color }}>
                    {p.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Pros & Cons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent-green)', marginBottom: 6 }}>
                  ✅ STRENGTHS
                </div>
                {model.pros.map((pro, j) => (
                  <div key={j} style={{ fontSize: 11, color: 'var(--text-secondary)', padding: '3px 0' }}>
                    • {pro}
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent-red)', marginBottom: 6 }}>
                  ⚠️ LIMITATIONS
                </div>
                {model.cons.map((con, j) => (
                  <div key={j} style={{ fontSize: 11, color: 'var(--text-secondary)', padding: '3px 0' }}>
                    • {con}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Training Pipeline Info */}
      <div className="card">
        <div className="card-header">
          <div className="card-icon cyan">🔬</div>
          <div>
            <div className="card-title">Training Pipeline</div>
            <div className="card-subtitle">Preprocessing steps applied before model training</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {[
            { step: '1', title: 'Feature Extraction', desc: 'Select top correlated features', icon: '🎯' },
            { step: '2', title: 'Standardization', desc: 'Z-score normalization (μ=0, σ=1)', icon: '📏' },
            { step: '3', title: 'Model Training', desc: 'Fit on 80% training data', icon: '⚡' },
            { step: '4', title: 'Prediction', desc: 'Evaluate on 20% test data', icon: '🔮' }
          ].map((item, i) => (
            <div
              key={i}
              style={{
                flex: '1 1 200px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: 14,
                background: 'rgba(148, 163, 184, 0.04)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'var(--gradient-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                  fontWeight: 700,
                  color: 'white',
                  flexShrink: 0
                }}
              >
                {item.step}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{item.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
