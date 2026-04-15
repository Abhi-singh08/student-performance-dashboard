import React, { useState, useEffect, useCallback } from 'react';
import { parseCSV } from './utils/mlPipeline';
import InputData from './components/InputData';
import EDA from './components/EDA';
import DataCleaning from './components/DataCleaning';
import FeatureSelection from './components/FeatureSelection';
import DataSplit from './components/DataSplit';
import ModelSelection from './components/ModelSelection';
import ModelTraining from './components/ModelTraining';
import KFoldValidation from './components/KFoldValidation';
import PerformanceMetrics from './components/PerformanceMetrics';

const STEPS = [
  { id: 1, label: 'Input Data', icon: '📊' },
  { id: 2, label: 'EDA', icon: '🔍' },
  { id: 3, label: 'Data Cleaning', icon: '🧹' },
  { id: 4, label: 'Feature Selection', icon: '🎯' },
  { id: 5, label: 'Data Split', icon: '✂️' },
  { id: 6, label: 'Model Selection', icon: '🤖' },
  { id: 7, label: 'Model Training', icon: '⚡' },
  { id: 8, label: 'K-Fold CV', icon: '🔄' },
  { id: 9, label: 'Metrics', icon: '📈' },
];

function ChevronRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export default function App() {
  const [activeStep, setActiveStep] = useState(1);
  const [data, setData] = useState(null);
  const [headers, setHeaders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/data.csv')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load dataset');
        return res.text();
      })
      .then(text => {
        const { headers, rows } = parseCSV(text);
        setHeaders(headers);
        setData(rows);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const renderStep = useCallback(() => {
    if (!data || !headers) return null;
    switch (activeStep) {
      case 1: return <InputData data={data} headers={headers} />;
      case 2: return <EDA data={data} headers={headers} />;
      case 3: return <DataCleaning data={data} headers={headers} />;
      case 4: return <FeatureSelection data={data} headers={headers} />;
      case 5: return <DataSplit data={data} headers={headers} />;
      case 6: return <ModelSelection />;
      case 7: return <ModelTraining data={data} headers={headers} />;
      case 8: return <KFoldValidation data={data} headers={headers} />;
      case 9: return <PerformanceMetrics data={data} headers={headers} />;
      default: return null;
    }
  }, [activeStep, data, headers]);

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading-container">
          <div className="spinner" />
          <div className="loading-text">Loading Student Performance Dataset...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-container">
        <div className="loading-container">
          <div style={{ fontSize: 48 }}>⚠️</div>
          <div style={{ color: 'var(--accent-red)', fontSize: 16, fontWeight: 600 }}>
            Error: {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-badge">
          <span className="dot" />
          ML Pipeline Dashboard
        </div>
        <h1>Student Performance Analysis</h1>
        <p>
          End-to-end machine learning pipeline — from exploratory data analysis to model training, cross-validation, and performance evaluation.
        </p>
      </header>

      {/* Pipeline Stepper */}
      <nav className="pipeline-stepper">
        {STEPS.map((step, i) => (
          <React.Fragment key={step.id}>
            <button
              className={`step-item ${activeStep === step.id ? 'active' : ''} ${activeStep > step.id ? 'completed' : ''}`}
              onClick={() => setActiveStep(step.id)}
            >
              <span className="step-number">
                {activeStep > step.id ? '✓' : step.id}
              </span>
              <span>{step.label}</span>
            </button>
            {i < STEPS.length - 1 && (
              <span className="step-connector">
                <ChevronRight />
              </span>
            )}
          </React.Fragment>
        ))}
      </nav>

      {/* Main Content */}
      <main className="main-content">
        {renderStep()}

        {/* Navigation Buttons */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 32,
          paddingTop: 24,
          borderTop: '1px solid var(--border-subtle)'
        }}>
          <button
            onClick={() => setActiveStep(Math.max(1, activeStep - 1))}
            disabled={activeStep === 1}
            style={{
              padding: '10px 24px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-default)',
              background: 'var(--bg-card)',
              color: activeStep === 1 ? 'var(--text-muted)' : 'var(--text-primary)',
              fontSize: 13,
              fontWeight: 600,
              cursor: activeStep === 1 ? 'not-allowed' : 'pointer',
              fontFamily: "'Inter', sans-serif",
              transition: 'all var(--transition-base)',
              opacity: activeStep === 1 ? 0.4 : 1
            }}
          >
            ← Previous Step
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Step {activeStep} of {STEPS.length}
            </span>
            <div className="progress-bar-container" style={{ width: 120 }}>
              <div
                className="progress-bar-fill blue"
                style={{ width: `${(activeStep / STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          <button
            onClick={() => setActiveStep(Math.min(STEPS.length, activeStep + 1))}
            disabled={activeStep === STEPS.length}
            style={{
              padding: '10px 24px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeStep === STEPS.length ? 'var(--bg-card)' : 'var(--gradient-primary)',
              color: activeStep === STEPS.length ? 'var(--text-muted)' : 'white',
              fontSize: 13,
              fontWeight: 600,
              cursor: activeStep === STEPS.length ? 'not-allowed' : 'pointer',
              fontFamily: "'Inter', sans-serif",
              transition: 'all var(--transition-base)',
              opacity: activeStep === STEPS.length ? 0.4 : 1,
              boxShadow: activeStep === STEPS.length ? 'none' : '0 4px 12px rgba(59, 130, 246, 0.3)'
            }}
          >
            Next Step →
          </button>
        </div>
      </main>
    </div>
  );
}
