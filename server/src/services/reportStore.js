import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const PUBLIC_REPORTS_FILE = path.join(DATA_DIR, 'reports.json');
const PRIVATE_CLUES_FILE = path.join(DATA_DIR, 'private_clues.json');
const AI_ANALYSES_FILE = path.join(DATA_DIR, 'ai_analyses.json');

async function ensureJsonFile(filePath, defaultValue) {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeFile(filePath, JSON.stringify(defaultValue, null, 2), 'utf8');
      return defaultValue;
    }
    throw err;
  }
}

async function readPublicReports() {
  const data = await ensureJsonFile(PUBLIC_REPORTS_FILE, []);
  return Array.isArray(data) ? data : [];
}

async function readPrivateClues() {
  const data = await ensureJsonFile(PRIVATE_CLUES_FILE, {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

/**
 * Backend-only store of Gemini Vision item analyses keyed by reportId.
 * Never exposed through public report endpoints.
 */
export async function getAiAnalysisMap() {
  const data = await ensureJsonFile(AI_ANALYSES_FILE, {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

/**
 * Persists a report's Gemini Vision analysis strictly in backend-only storage.
 */
export async function saveAiAnalysis(reportId, analysisRecord) {
  if (!reportId || !analysisRecord) return;
  const map = await getAiAnalysisMap();
  map[reportId] = analysisRecord;
  await writeFile(AI_ANALYSES_FILE, JSON.stringify(map, null, 2), 'utf8');
}

/**
 * Returns public reports (newest first). Never includes private identifying clues
 * or full Gemini-extracted visual attributes.
 */
export async function listPublicReports(typeFilter) {
  const reports = await readPublicReports();
  const filtered =
    typeFilter === 'lost' || typeFilter === 'found'
      ? reports.filter((r) => r.type === typeFilter)
      : reports;

  return filtered.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Creates a Lost or Found report, persisting private clues in a separate store
 * and storing only safe status metadata on the public record.
 */
export async function createReport({
  type,
  itemName,
  category,
  description,
  location,
  incidentDate,
  approximateTime,
  imageUrl,
  uniqueDetails,
  privateClues,
  aiStatus = 'not_provided',
}) {
  const id = `RR-${randomUUID().slice(0, 8).toUpperCase()}`;
  const createdAt = new Date().toISOString();

  const publicRecord = {
    id,
    type,
    itemName,
    category,
    description,
    location,
    incidentDate,
    approximateTime,
    imageUrl: imageUrl || null,
    status: 'open',
    aiStatus,
    hasPrivateClues: type === 'found' && Boolean(privateClues),
    ...(type === 'lost' ? { uniqueDetails } : {}),
    createdAt,
  };

  const reports = await readPublicReports();
  reports.push(publicRecord);
  await writeFile(PUBLIC_REPORTS_FILE, JSON.stringify(reports, null, 2), 'utf8');

  if (type === 'found' && privateClues) {
    const cluesMap = await readPrivateClues();
    cluesMap[id] = {
      reportId: id,
      privateClues,
      createdAt,
    };
    await writeFile(
      PRIVATE_CLUES_FILE,
      JSON.stringify(cluesMap, null, 2),
      'utf8'
    );
  }

  return publicRecord;
}
