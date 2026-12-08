import { Router } from 'express';
import { uploadItemPhoto } from '../middleware/upload.js';
import {
  createReport,
  listPublicReports,
  saveAiAnalysis,
} from '../services/reportStore.js';
import { analyzeItemImage } from '../services/geminiVisionService.js';
import { calculateAndSaveMatches } from '../services/matchingService.js';

const router = Router();

const VALID_CATEGORIES = new Set([
  'Electronics',
  'Wallets & IDs',
  'Keys',
  'Bags & Backpacks',
  'Clothing & Accessories',
  'Books & Stationery',
  'Water Bottles',
  'Other',
]);

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateReportInput(type, body) {
  const errors = {};
  const itemName = normalizeText(body.itemName);
  const category = normalizeText(body.category);
  const description = normalizeText(body.description);
  const location = normalizeText(body.location);
  const incidentDate = normalizeText(body.incidentDate);
  const approximateTime = normalizeText(body.approximateTime);
  const uniqueDetails = normalizeText(body.uniqueDetails);
  const privateClues = normalizeText(body.privateClues);

  if (itemName.length < 2) {
    errors.itemName = 'Item name must be at least 2 characters.';
  }
  if (!VALID_CATEGORIES.has(category)) {
    errors.category = 'Please select a valid item category.';
  }
  if (description.length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }
  if (location.length < 2) {
    errors.location = 'Please provide a campus location.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(incidentDate)) {
    errors.incidentDate = 'Please provide a valid date.';
  }
  if (!approximateTime) {
    errors.approximateTime = 'Please provide an approximate time.';
  }

  if (type === 'lost' && uniqueDetails.length < 5) {
    errors.uniqueDetails =
      'Please provide unique identifying details (at least 5 characters).';
  }
  if (type === 'found' && privateClues.length < 5) {
    errors.privateClues =
      'Please provide private identifying clues (at least 5 characters).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      type,
      itemName,
      category,
      description,
      location,
      incidentDate,
      approximateTime,
      uniqueDetails,
      privateClues,
    },
  };
}

async function handleReportSubmission(type, req, res, next) {
  try {
    const validation = validateReportInput(type, req.body || {});
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed. Please check the highlighted fields.',
        fields: validation.errors,
      });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    // Pass only public item fields and uploaded photo; never pass privateClues to Gemini.
    const visionResult = await analyzeItemImage({
      filePath: req.file?.path,
      mimeType: req.file?.mimetype,
      itemContext: {
        type,
        itemName: validation.data.itemName,
        category: validation.data.category,
        description: validation.data.description,
      },
    });

    const report = await createReport({
      ...validation.data,
      imageUrl,
      aiStatus: visionResult.status,
    });

    if (visionResult.status === 'completed' && visionResult.analysis) {
      await saveAiAnalysis(report.id, {
        reportId: report.id,
        model: visionResult.model,
        analyzedAt: new Date().toISOString(),
        ...visionResult.analysis,
      });
    }

    await calculateAndSaveMatches();

    return res.status(201).json({
      message:
        type === 'lost'
          ? 'Lost item report submitted successfully.'
          : 'Found item report submitted successfully. Private clues stored securely.',
      report,
    });
  } catch (err) {
    next(err);
  }
}

router.get('/', async (req, res, next) => {
  try {
    const typeFilter = req.query.type;
    const reports = await listPublicReports(typeFilter);
    res.json({ reports });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/lost',
  uploadItemPhoto.single('image'),
  (req, res, next) => handleReportSubmission('lost', req, res, next)
);

router.post(
  '/found',
  uploadItemPhoto.single('image'),
  (req, res, next) => handleReportSubmission('found', req, res, next)
);

export default router;
