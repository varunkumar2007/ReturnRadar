import { Router } from 'express';
import {
  calculateAndSaveMatches,
  getMatches,
} from '../services/matchingService.js';

const router = Router();

function parseMinScore(rawValue) {
  if (rawValue === undefined) return 30;
  const parsed = Number(rawValue);
  if (Number.isNaN(parsed) || parsed < 0 || parsed > 100) {
    return 30;
  }
  return parsed;
}

/**
 * GET /api/matches
 * Returns potential Lost <-> Found matches without exposing private clues.
 */
router.get('/', async (req, res, next) => {
  try {
    const minScore = parseMinScore(req.query.minScore);
    const refresh = req.query.refresh === 'true';
    const result = await getMatches({ refresh, minScore });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/matches/calculate
 * Explicitly recalculates compatibility scores across all public Lost & Found reports.
 */
router.post('/calculate', async (req, res, next) => {
  try {
    const minScore = parseMinScore(req.body?.minScore ?? req.query.minScore);
    const result = await calculateAndSaveMatches(minScore);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
