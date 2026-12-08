import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAiAnalysisMap, listPublicReports } from './reportStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const MATCHES_FILE = path.join(DATA_DIR, 'matches.json');

const DEFAULT_MIN_SCORE = 30;

const STOPWORDS = new Set([
  'a',
  'an',
  'the',
  'and',
  'or',
  'but',
  'with',
  'without',
  'near',
  'by',
  'at',
  'in',
  'on',
  'of',
  'to',
  'for',
  'from',
  'is',
  'was',
  'it',
  'its',
  'my',
  'left',
  'found',
  'lost',
  'item',
  'inside',
  'outside',
]);

function normalizeText(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function tokenize(text) {
  const cleaned = normalizeText(text).replace(/[^a-z0-9\s]/g, ' ');
  const tokens = cleaned
    .split(/\s+/)
    .map((word) =>
      word.length > 4 &&
      word.endsWith('s') &&
      !word.endsWith('ss') &&
      !word.endsWith('us')
        ? word.slice(0, -1)
        : word
    )
    .filter((word) => word.length >= 2 && !STOPWORDS.has(word));
  return Array.from(new Set(tokens));
}

function findSharedTokens(tokensA, tokensB) {
  const setB = new Set(tokensB);
  return tokensA.filter((token) => setB.has(token));
}

function parseTimestamp(dateStr, timeStr) {
  if (!dateStr) return null;
  const safeTime = timeStr && /^\d{2}:\d{2}/.test(timeStr) ? timeStr : '12:00';
  const parsed = Date.parse(`${dateStr}T${safeTime}:00`);
  return Number.isNaN(parsed) ? null : parsed;
}

function scoreCategory(lostReport, foundReport) {
  const lostCat = normalizeText(lostReport.category);
  const foundCat = normalizeText(foundReport.category);

  if (lostCat && lostCat === foundCat) {
    return {
      score: 25,
      maxScore: 25,
      matched: true,
      explanation: `Exact category match (${lostReport.category}).`,
    };
  }

  if (lostCat === 'other' || foundCat === 'other') {
    return {
      score: 8,
      maxScore: 25,
      matched: false,
      explanation: `One report is categorized as "Other" (${lostReport.category} vs ${foundReport.category}).`,
    };
  }

  return {
    score: 0,
    maxScore: 25,
    matched: false,
    explanation: `Different categories (${lostReport.category} vs ${foundReport.category}).`,
  };
}

function scoreItemName(lostReport, foundReport) {
  const lostTokens = tokenize(lostReport.itemName);
  const foundTokens = tokenize(foundReport.itemName);
  const shared = findSharedTokens(lostTokens, foundTokens);

  if (lostTokens.length === 0 || foundTokens.length === 0 || shared.length === 0) {
    return {
      score: 0,
      maxScore: 25,
      matched: false,
      sharedKeywords: [],
      explanation: 'No overlapping keywords in item names.',
    };
  }

  const unionCount = new Set([...lostTokens, ...foundTokens]).size;
  const jaccard = shared.length / unionCount;
  const containment = shared.length / Math.min(lostTokens.length, foundTokens.length);
  const blended = containment * 0.65 + jaccard * 0.35;
  const score = Math.min(25, Math.round(blended * 25));

  return {
    score,
    maxScore: 25,
    matched: score > 0,
    sharedKeywords: shared,
    explanation: `Item name shares keyword${shared.length > 1 ? 's' : ''}: ${shared.join(', ')}.`,
  };
}

function scoreDescription(lostReport, foundReport) {
  const lostTokens = tokenize(lostReport.description);
  const foundTokens = tokenize(foundReport.description);
  const shared = findSharedTokens(lostTokens, foundTokens);

  if (shared.length === 0) {
    return {
      score: 0,
      maxScore: 20,
      matched: false,
      sharedKeywords: [],
      explanation: 'No shared keywords between item descriptions.',
    };
  }

  const minLen = Math.max(1, Math.min(lostTokens.length, foundTokens.length));
  const ratioScore = Math.round((shared.length / minLen) * 20);
  const countBonus = Math.min(20, shared.length * 6);
  const score = Math.min(20, Math.max(ratioScore, countBonus));

  return {
    score,
    maxScore: 20,
    matched: true,
    sharedKeywords: shared,
    explanation: `Description shares keyword${shared.length > 1 ? 's' : ''}: ${shared.slice(0, 6).join(', ')}.`,
  };
}

function scoreLocation(lostReport, foundReport) {
  const lostLoc = normalizeText(lostReport.location);
  const foundLoc = normalizeText(foundReport.location);

  if (!lostLoc || !foundLoc) {
    return {
      score: 0,
      maxScore: 15,
      matched: false,
      explanation: 'Campus location missing on one of the reports.',
    };
  }

  if (lostLoc === foundLoc) {
    return {
      score: 15,
      maxScore: 15,
      matched: true,
      explanation: `Exact campus location match (${lostReport.location}).`,
    };
  }

  if (lostLoc.includes(foundLoc) || foundLoc.includes(lostLoc)) {
    return {
      score: 12,
      maxScore: 15,
      matched: true,
      explanation: `Matching campus area (${lostReport.location} ↔ ${foundReport.location}).`,
    };
  }

  const shared = findSharedTokens(tokenize(lostLoc), tokenize(foundLoc));
  if (shared.length > 0) {
    return {
      score: 10,
      maxScore: 15,
      matched: true,
      explanation: `Nearby campus location keywords: ${shared.join(', ')}.`,
    };
  }

  return {
    score: 0,
    maxScore: 15,
    matched: false,
    explanation: `Different campus locations (${lostReport.location} vs ${foundReport.location}).`,
  };
}

function scoreDateTime(lostReport, foundReport) {
  const lostTs = parseTimestamp(lostReport.incidentDate, lostReport.approximateTime);
  const foundTs = parseTimestamp(foundReport.incidentDate, foundReport.approximateTime);

  if (lostTs === null || foundTs === null) {
    return {
      score: 0,
      maxScore: 15,
      matched: false,
      explanation: 'Date or time could not be compared.',
    };
  }

  const diffHours = (foundTs - lostTs) / (1000 * 60 * 60);

  // Allow up to 2 hours tolerance for approximate user-entered lost/found times
  if (diffHours < -2) {
    return {
      score: 0,
      maxScore: 15,
      matched: false,
      explanation: 'Found date/time is earlier than the reported lost date/time.',
    };
  }

  if (diffHours <= 6) {
    return {
      score: 15,
      maxScore: 15,
      matched: true,
      explanation: 'Found within 6 hours of when the item was reported lost.',
    };
  }

  if (diffHours <= 24) {
    return {
      score: 12,
      maxScore: 15,
      matched: true,
      explanation: 'Found within 24 hours of the lost report.',
    };
  }

  if (diffHours <= 72) {
    return {
      score: 9,
      maxScore: 15,
      matched: true,
      explanation: 'Found within 3 days after the lost report.',
    };
  }

  if (diffHours <= 168) {
    return {
      score: 6,
      maxScore: 15,
      matched: true,
      explanation: 'Found within 7 days after the lost report.',
    };
  }

  return {
    score: 3,
    maxScore: 15,
    matched: true,
    explanation: 'Found more than 7 days after the lost report.',
  };
}

function getCompatibilityTier(score) {
  if (score >= 75) return 'High Compatibility';
  if (score >= 50) return 'Moderate Compatibility';
  return 'Possible Match';
}

function extractAiTokens(aiRecord) {
  if (!aiRecord) return [];
  const rawParts = [
    aiRecord.objectType,
    aiRecord.brand,
    aiRecord.primaryColor,
    aiRecord.material,
    ...(Array.isArray(aiRecord.secondaryColors) ? aiRecord.secondaryColors : []),
    ...(Array.isArray(aiRecord.itemKeywords) ? aiRecord.itemKeywords : []),
  ];
  return tokenize(rawParts.filter(Boolean).join(' '));
}

/**
 * Computes an additive server-side visual alignment score (0-15) from backend-only
 * Gemini Vision records without ever exposing Found-item visual attributes publicly.
 */
function scoreVisualAlignment(lostReport, foundReport, lostAi, foundAi) {
  if (!lostAi && !foundAi) {
    return {
      score: 0,
      maxScore: 15,
      applied: false,
      explanation: 'Gemini visual analysis not available for this pair.',
    };
  }

  let score = 0;

  if (lostAi && foundAi) {
    const lostBrand = normalizeText(lostAi.brand);
    const foundBrand = normalizeText(foundAi.brand);
    if (lostBrand && foundBrand && lostBrand === foundBrand) {
      score += 5;
    }

    const lostColors = new Set(
      [lostAi.primaryColor, ...(lostAi.secondaryColors || [])]
        .map(normalizeText)
        .filter(Boolean)
    );
    const foundColors = [
      foundAi.primaryColor,
      ...(foundAi.secondaryColors || []),
    ]
      .map(normalizeText)
      .filter(Boolean);

    if (
      normalizeText(lostAi.primaryColor) &&
      normalizeText(lostAi.primaryColor) === normalizeText(foundAi.primaryColor)
    ) {
      score += 4;
    } else if (foundColors.some((c) => lostColors.has(c))) {
      score += 2;
    }

    const lostMat = normalizeText(lostAi.material);
    const foundMat = normalizeText(foundAi.material);
    if (lostMat && foundMat && lostMat === foundMat) {
      score += 2;
    }

    const sharedTokens = findSharedTokens(
      extractAiTokens(lostAi),
      extractAiTokens(foundAi)
    );
    score += Math.min(4, sharedTokens.length);
  } else {
    const aiRecord = lostAi || foundAi;
    const textReport = lostAi ? foundReport : lostReport;
    const aiTokens = extractAiTokens(aiRecord);
    const textTokens = tokenize(
      `${textReport.itemName || ''} ${textReport.description || ''}`
    );
    const sharedTokens = findSharedTokens(aiTokens, textTokens);

    if (sharedTokens.length > 0) {
      score += Math.min(10, sharedTokens.length * 3);
    }
    if (
      aiRecord.suggestedCategory &&
      normalizeText(aiRecord.suggestedCategory) ===
        normalizeText(textReport.category)
    ) {
      score += 2;
    }
  }

  score = Math.min(15, score);

  let explanation = 'Visual characteristics did not align.';
  if (score >= 9) {
    explanation = 'Visual characteristics are aligned.';
  } else if (score >= 4) {
    explanation = 'Visual characteristics show partial alignment.';
  } else if (score > 0) {
    explanation = 'Visual characteristics show minor alignment.';
  }

  return {
    score,
    maxScore: 15,
    applied: true,
    explanation,
  };
}

/**
 * Compares one public lost report against one public found report using rule-based criteria
 * plus optional backend-only Gemini Vision alignment. Never reads private identifying clues.
 */
export function evaluatePair(lostReport, foundReport, options = {}) {
  const category = scoreCategory(lostReport, foundReport);
  const itemName = scoreItemName(lostReport, foundReport);
  const description = scoreDescription(lostReport, foundReport);
  const location = scoreLocation(lostReport, foundReport);
  const dateTime = scoreDateTime(lostReport, foundReport);

  const ruleBasedScore = Math.max(
    0,
    Math.min(
      100,
      category.score +
        itemName.score +
        description.score +
        location.score +
        dateTime.score
    )
  );

  const visualAlignment = scoreVisualAlignment(
    lostReport,
    foundReport,
    options.lostAi || null,
    options.foundAi || null
  );

  const compatibilityScore = Math.max(
    0,
    Math.min(100, ruleBasedScore + visualAlignment.score)
  );

  const factors = {
    category,
    itemName,
    description,
    location,
    dateTime,
    visualAlignment,
  };

  const explanations = [
    category,
    itemName,
    description,
    location,
    dateTime,
  ]
    .filter((factor) => factor.score > 0)
    .map((factor) => factor.explanation);

  if (visualAlignment.applied && visualAlignment.score > 0) {
    explanations.push(visualAlignment.explanation);
  }

  if (explanations.length === 0) {
    explanations.push('Minimal overlap detected across rule-based fields.');
  }

  const usedVision = visualAlignment.applied && visualAlignment.score > 0;

  return {
    matchId: `MATCH-${lostReport.id}-${foundReport.id}`,
    lostReportId: lostReport.id,
    foundReportId: foundReport.id,
    ruleBasedScore,
    compatibilityScore,
    compatibilityTier: getCompatibilityTier(compatibilityScore),
    matchingEngine: usedVision ? 'rule-based + gemini-vision' : 'rule-based',
    factors,
    explanations,
    lostReport,
    foundReport,
  };
}

/**
 * Calculates potential matches strictly between public Lost reports and public Found reports,
 * consults backend-only ai_analyses.json when present, and saves ranked public results.
 */
export async function calculateAndSaveMatches(minScore = DEFAULT_MIN_SCORE) {
  const [publicReports, aiAnalysisMap] = await Promise.all([
    listPublicReports(),
    getAiAnalysisMap(),
  ]);
  const lostReports = publicReports.filter((r) => r.type === 'lost');
  const foundReports = publicReports.filter((r) => r.type === 'found');

  const evaluatedMatches = [];
  for (const lost of lostReports) {
    for (const found of foundReports) {
      const result = evaluatePair(lost, found, {
        lostAi: aiAnalysisMap[lost.id] || null,
        foundAi: aiAnalysisMap[found.id] || null,
      });
      if (result.compatibilityScore >= minScore) {
        evaluatedMatches.push(result);
      }
    }
  }

  evaluatedMatches.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  const hasVisionMatch = evaluatedMatches.some(
    (m) => m.matchingEngine === 'rule-based + gemini-vision'
  );

  const snapshot = {
    matchingEngine: hasVisionMatch
      ? 'rule-based + gemini-vision'
      : 'rule-based',
    minScore,
    lostCount: lostReports.length,
    foundCount: foundReports.length,
    totalPairsEvaluated: lostReports.length * foundReports.length,
    matches: evaluatedMatches,
    calculatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(MATCHES_FILE, JSON.stringify(snapshot, null, 2), 'utf8');

  return snapshot;
}

/**
 * Retrieves saved matches from temporary JSON storage, or calculates them if none exist yet.
 */
export async function getMatches({ refresh = false, minScore = DEFAULT_MIN_SCORE } = {}) {
  if (refresh) {
    return calculateAndSaveMatches(minScore);
  }

  try {
    const raw = await readFile(MATCHES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.matches) && parsed.minScore === minScore) {
      return parsed;
    }
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
  }

  return calculateAndSaveMatches(minScore);
}
