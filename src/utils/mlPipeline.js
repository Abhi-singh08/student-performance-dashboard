// ============================================================
// ML Pipeline Utilities - Student Performance Dataset
// ============================================================

/**
 * Parse CSV text into structured array of objects
 */
export function parseCSV(text) {
  // Strip BOM if present
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  const lines = text.replace(/\r/g, '').trim().split('\n').filter(l => l.trim());
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    if (values.length !== headers.length) continue;
    const row = {};
    headers.forEach((h, idx) => { row[h] = values[idx]; });
    rows.push(row);
  }
  return { headers, rows };
}

/**
 * Step 1 — Input Data: summary stats
 */
export function getDataSummary(rows, headers) {
  const numericCols = headers.filter(h => h !== 'STUDENT ID');
  const stats = {};
  numericCols.forEach(col => {
    const vals = rows.map(r => Number(r[col])).filter(v => !isNaN(v));
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const sorted = [...vals].sort((a, b) => a - b);
    const median = sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];
    const std = Math.sqrt(vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length);
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    stats[col] = { mean: +mean.toFixed(2), median, std: +std.toFixed(2), min, max, count: vals.length };
  });
  return stats;
}

/**
 * Step 2 — EDA: distributions, correlations, and grade breakdown
 */
export function getDistributions(rows, headers) {
  const featureCols = headers.filter(h => h !== 'STUDENT ID' && h !== 'GRADE');
  const distributions = {};
  featureCols.forEach(col => {
    const freq = {};
    rows.forEach(r => {
      const v = r[col];
      freq[v] = (freq[v] || 0) + 1;
    });
    distributions[col] = Object.entries(freq)
      .map(([value, count]) => ({ value: +value, count }))
      .sort((a, b) => a.value - b.value);
  });
  return distributions;
}

export function getGradeDistribution(rows) {
  const freq = {};
  rows.forEach(r => {
    const g = r.GRADE;
    freq[g] = (freq[g] || 0) + 1;
  });
  return Object.entries(freq)
    .map(([grade, count]) => ({ grade: +grade, count }))
    .sort((a, b) => a.grade - b.grade);
}

export function getCorrelationMatrix(rows, headers) {
  const cols = headers.filter(h => h !== 'STUDENT ID');
  const matrix = [];
  const data = {};
  cols.forEach(c => { data[c] = rows.map(r => Number(r[c])); });

  for (let i = 0; i < cols.length; i++) {
    for (let j = 0; j < cols.length; j++) {
      const corr = pearsonCorrelation(data[cols[i]], data[cols[j]]);
      matrix.push({ x: cols[i], y: cols[j], value: +corr.toFixed(3) });
    }
  }
  return { cols, matrix };
}

function pearsonCorrelation(x, y) {
  const n = x.length;
  const mx = x.reduce((a, b) => a + b, 0) / n;
  const my = y.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    const xi = x[i] - mx, yi = y[i] - my;
    num += xi * yi;
    dx += xi * xi;
    dy += yi * yi;
  }
  const denom = Math.sqrt(dx * dy);
  return denom === 0 ? 0 : num / denom;
}

/**
 * Step 3 — Data Engineering & Cleaning
 */
export function cleanData(rows, headers) {
  const numericCols = headers.filter(h => h !== 'STUDENT ID');
  const cleaned = [];
  let nullsFilled = 0;
  let outliersCapped = 0;

  // Compute means for imputation
  const means = {};
  numericCols.forEach(col => {
    const vals = rows.map(r => Number(r[col])).filter(v => !isNaN(v));
    means[col] = vals.reduce((a, b) => a + b, 0) / vals.length;
  });

  // Compute IQR for outlier detection
  const bounds = {};
  numericCols.forEach(col => {
    const vals = rows.map(r => Number(r[col])).filter(v => !isNaN(v)).sort((a, b) => a - b);
    const q1 = vals[Math.floor(vals.length * 0.25)];
    const q3 = vals[Math.floor(vals.length * 0.75)];
    const iqr = q3 - q1;
    bounds[col] = { lower: q1 - 1.5 * iqr, upper: q3 + 1.5 * iqr };
  });

  rows.forEach(row => {
    const newRow = { ...row };
    numericCols.forEach(col => {
      let val = Number(newRow[col]);
      if (isNaN(val) || newRow[col] === '' || newRow[col] === null) {
        val = Math.round(means[col]);
        nullsFilled++;
      }
      if (val < bounds[col].lower) { val = Math.ceil(bounds[col].lower); outliersCapped++; }
      if (val > bounds[col].upper) { val = Math.floor(bounds[col].upper); outliersCapped++; }
      newRow[col] = String(val);
    });
    cleaned.push(newRow);
  });

  return { cleaned, nullsFilled, outliersCapped, bounds, means };
}

/**
 * Step 4 — Feature Selection (correlation-based)
 */
export function selectFeatures(rows, headers, threshold = 0.1) {
  const featureCols = headers.filter(h => h !== 'STUDENT ID' && h !== 'GRADE' && h !== 'COURSE ID');
  const gradeVals = rows.map(r => Number(r.GRADE));
  const scores = featureCols.map(col => {
    const vals = rows.map(r => Number(r[col]));
    const corr = Math.abs(pearsonCorrelation(vals, gradeVals));
    return { feature: col, correlation: +corr.toFixed(4) };
  }).sort((a, b) => b.correlation - a.correlation);

  const selected = scores.filter(s => s.correlation >= threshold).map(s => s.feature);
  return { scores, selected, threshold };
}

/**
 * Step 5 — Train/Test Split
 */
export function trainTestSplit(rows, features, target = 'GRADE', testRatio = 0.2, seed = 42) {
  const shuffled = seededShuffle([...rows], seed);
  const splitIdx = Math.floor(shuffled.length * (1 - testRatio));
  const train = shuffled.slice(0, splitIdx);
  const test = shuffled.slice(splitIdx);

  const extractXY = (data) => ({
    X: data.map(r => features.map(f => Number(r[f]))),
    y: data.map(r => Number(r[target]))
  });

  return {
    train: extractXY(train),
    test: extractXY(test),
    trainSize: train.length,
    testSize: test.length,
    trainRaw: train,
    testRaw: test
  };
}

function seededShuffle(arr, seed) {
  let s = seed;
  const random = () => { s = (s * 16807 + 0) % 2147483647; return s / 2147483647; };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Step 6 & 7 — Model Training (Custom implementations)
 */

// --- K-Nearest Neighbors Classifier ---
function euclideanDist(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2;
  return Math.sqrt(sum);
}

function knnPredict(trainX, trainY, testX, k = 5) {
  return testX.map(point => {
    const dists = trainX.map((tx, i) => ({ dist: euclideanDist(point, tx), label: trainY[i] }));
    dists.sort((a, b) => a.dist - b.dist);
    const neighbors = dists.slice(0, k);
    const votes = {};
    neighbors.forEach(n => { votes[n.label] = (votes[n.label] || 0) + 1; });
    return +Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
  });
}

// --- Decision Tree (simple CART-like) ---
function buildTree(X, y, depth = 0, maxDepth = 6, minSamples = 3) {
  const unique = [...new Set(y)];
  if (unique.length === 1 || depth >= maxDepth || y.length < minSamples) {
    const freq = {};
    y.forEach(v => { freq[v] = (freq[v] || 0) + 1; });
    return { leaf: true, prediction: +Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0] };
  }

  let bestFeature = 0, bestThreshold = 0, bestGini = Infinity;
  for (let f = 0; f < X[0].length; f++) {
    const vals = [...new Set(X.map(x => x[f]))].sort((a, b) => a - b);
    for (let t = 0; t < vals.length - 1; t++) {
      const thr = (vals[t] + vals[t + 1]) / 2;
      const leftY = [], rightY = [];
      X.forEach((x, i) => { (x[f] <= thr ? leftY : rightY).push(y[i]); });
      if (leftY.length === 0 || rightY.length === 0) continue;
      const gini = (leftY.length * giniImpurity(leftY) + rightY.length * giniImpurity(rightY)) / y.length;
      if (gini < bestGini) { bestGini = gini; bestFeature = f; bestThreshold = thr; }
    }
  }

  const leftX = [], leftY = [], rightX = [], rightY = [];
  X.forEach((x, i) => {
    if (x[bestFeature] <= bestThreshold) { leftX.push(x); leftY.push(y[i]); }
    else { rightX.push(x); rightY.push(y[i]); }
  });

  if (leftY.length === 0 || rightY.length === 0) {
    const freq = {};
    y.forEach(v => { freq[v] = (freq[v] || 0) + 1; });
    return { leaf: true, prediction: +Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0] };
  }

  return {
    leaf: false,
    feature: bestFeature,
    threshold: bestThreshold,
    left: buildTree(leftX, leftY, depth + 1, maxDepth, minSamples),
    right: buildTree(rightX, rightY, depth + 1, maxDepth, minSamples)
  };
}

function giniImpurity(y) {
  const freq = {};
  y.forEach(v => { freq[v] = (freq[v] || 0) + 1; });
  let gini = 1;
  Object.values(freq).forEach(c => { gini -= (c / y.length) ** 2; });
  return gini;
}

function treePredict(tree, x) {
  if (tree.leaf) return tree.prediction;
  return x[tree.feature] <= tree.threshold ? treePredict(tree.left, x) : treePredict(tree.right, x);
}

// --- Random Forest ---
function randomForestTrain(X, y, nTrees = 10, maxDepth = 6) {
  const trees = [];
  for (let t = 0; t < nTrees; t++) {
    const indices = Array.from({ length: X.length }, () => Math.floor(Math.random() * X.length));
    const bX = indices.map(i => X[i]);
    const bY = indices.map(i => y[i]);
    trees.push(buildTree(bX, bY, 0, maxDepth));
  }
  return trees;
}

function randomForestPredict(trees, testX) {
  return testX.map(x => {
    const preds = trees.map(tree => treePredict(tree, x));
    const freq = {};
    preds.forEach(p => { freq[p] = (freq[p] || 0) + 1; });
    return +Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
  });
}

// --- Standardization ---
function standardize(X) {
  const nFeatures = X[0].length;
  const means = Array(nFeatures).fill(0);
  const stds = Array(nFeatures).fill(0);
  X.forEach(row => row.forEach((v, i) => { means[i] += v; }));
  means.forEach((m, i) => { means[i] = m / X.length; });
  X.forEach(row => row.forEach((v, i) => { stds[i] += (v - means[i]) ** 2; }));
  stds.forEach((s, i) => { stds[i] = Math.sqrt(s / X.length) || 1; });
  const scaled = X.map(row => row.map((v, i) => (v - means[i]) / stds[i]));
  return { scaled, means, stds };
}

/**
 * Train all models and return results
 */
export function trainModels(trainData, testData) {
  const { X: trainX, y: trainY } = trainData;
  const { X: testX, y: testY } = testData;

  // Standardize
  const { scaled: trainScaled, means, stds } = standardize(trainX);
  const testScaled = testX.map(row => row.map((v, i) => (v - means[i]) / stds[i]));

  const results = {};

  // 1. KNN (k=5)
  const knnPreds = knnPredict(trainScaled, trainY, testScaled, 5);
  results['KNN (k=5)'] = { predictions: knnPreds, actual: testY, metrics: computeMetrics(testY, knnPreds) };

  // 2. Decision Tree
  const dt = buildTree(trainScaled, trainY, 0, 6);
  const dtPreds = testScaled.map(x => treePredict(dt, x));
  results['Decision Tree'] = { predictions: dtPreds, actual: testY, metrics: computeMetrics(testY, dtPreds) };

  // 3. Random Forest
  const rf = randomForestTrain(trainScaled, trainY, 15, 6);
  const rfPreds = randomForestPredict(rf, testScaled);
  results['Random Forest'] = { predictions: rfPreds, actual: testY, metrics: computeMetrics(testY, rfPreds) };

  return { results, trainScaled, testScaled, means, stds };
}

/**
 * Step 8 — K-Fold Cross Validation
 */
export function kFoldCrossValidation(X, y, k = 5) {
  const n = X.length;
  const foldSize = Math.floor(n / k);
  const foldResults = [];

  for (let fold = 0; fold < k; fold++) {
    const testStart = fold * foldSize;
    const testEnd = fold === k - 1 ? n : (fold + 1) * foldSize;
    const testX = X.slice(testStart, testEnd);
    const testY = y.slice(testStart, testEnd);
    const trainX = [...X.slice(0, testStart), ...X.slice(testEnd)];
    const trainY = [...y.slice(0, testStart), ...y.slice(testEnd)];

    const { scaled: trnScaled, means, stds } = standardize(trainX);
    const tstScaled = testX.map(row => row.map((v, i) => (v - means[i]) / stds[i]));

    // KNN
    const knnPreds = knnPredict(trnScaled, trainY, tstScaled, 5);
    const knnAcc = computeAccuracy(testY, knnPreds);

    // Decision Tree
    const dt = buildTree(trnScaled, trainY, 0, 6);
    const dtPreds = tstScaled.map(x => treePredict(dt, x));
    const dtAcc = computeAccuracy(testY, dtPreds);

    // Random Forest
    const rf = randomForestTrain(trnScaled, trainY, 10, 6);
    const rfPreds = randomForestPredict(rf, tstScaled);
    const rfAcc = computeAccuracy(testY, rfPreds);

    foldResults.push({
      fold: fold + 1,
      knn: +(knnAcc * 100).toFixed(1),
      decisionTree: +(dtAcc * 100).toFixed(1),
      randomForest: +(rfAcc * 100).toFixed(1)
    });
  }

  // Averages
  const avg = {
    knn: +(foldResults.reduce((s, f) => s + f.knn, 0) / k).toFixed(1),
    decisionTree: +(foldResults.reduce((s, f) => s + f.decisionTree, 0) / k).toFixed(1),
    randomForest: +(foldResults.reduce((s, f) => s + f.randomForest, 0) / k).toFixed(1)
  };

  return { foldResults, averages: avg };
}

/**
 * Performance Metrics
 */
export function computeMetrics(actual, predicted) {
  const n = actual.length;
  const accuracy = actual.filter((a, i) => a === predicted[i]).length / n;

  // Build confusion matrix data
  const labels = [...new Set([...actual, ...predicted])].sort((a, b) => a - b);
  const cm = {};
  labels.forEach(a => { cm[a] = {}; labels.forEach(p => { cm[a][p] = 0; }); });
  actual.forEach((a, i) => { cm[a][predicted[i]]++; });

  // Per-class precision, recall, f1
  const perClass = labels.map(label => {
    const tp = cm[label][label];
    const fp = labels.reduce((s, a) => s + (a !== label ? cm[a][label] : 0), 0);
    const fn = labels.reduce((s, p) => s + (p !== label ? cm[label][p] : 0), 0);
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? 2 * precision * recall / (precision + recall) : 0;
    return { label, tp, fp, fn, precision: +precision.toFixed(3), recall: +recall.toFixed(3), f1: +f1.toFixed(3) };
  });

  // Macro averages
  const macroPrecision = perClass.reduce((s, c) => s + c.precision, 0) / perClass.length;
  const macroRecall = perClass.reduce((s, c) => s + c.recall, 0) / perClass.length;
  const macroF1 = perClass.reduce((s, c) => s + c.f1, 0) / perClass.length;

  return {
    accuracy: +accuracy.toFixed(4),
    macroPrecision: +macroPrecision.toFixed(4),
    macroRecall: +macroRecall.toFixed(4),
    macroF1: +macroF1.toFixed(4),
    confusionMatrix: cm,
    labels,
    perClass
  };
}

function computeAccuracy(actual, predicted) {
  return actual.filter((a, i) => a === predicted[i]).length / actual.length;
}
