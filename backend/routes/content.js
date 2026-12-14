/**
 * backend/routes/content.js
 *
 * Content delivery and administration routes for IELTS assessment materials.
 *
 * Public / Learner routes:
 * - GET /api/content/:skill - List published content sets for a skill (sanitized pre-submission).
 * - GET /api/content/:skill/:id - Retrieve specific published content set (sanitized pre-submission).
 *
 * Admin routes (requires admin/verified auth):
 * - GET /api/admin/content - List all content sets (including drafts, reviewed, retired).
 * - GET /api/admin/content/:id - Full content set with private grading data.
 * - POST /api/admin/content/import - Import / author JSON content set with full validation.
 * - POST /api/admin/content/:id/status - Update revision status (draft -> reviewed -> published -> retired).
 */

import express from 'express';
import {
  getContentSet,
  listContentSets,
  importContentSet,
  updateContentSetStatus,
} from '../services/contentRegistry.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

// ---------------------------------------------------------------------------
// Learner Routes (Strictly sanitized: NO answer keys or grading secrets)
// ---------------------------------------------------------------------------

router.get('/:skill', (req, res) => {
  const { skill } = req.params;
  const sets = listContentSets({ skill, status: 'published', allowPrivate: false });
  res.json({ success: true, count: sets.length, contentSets: sets });
});

router.get('/:skill/:id', (req, res) => {
  const { id } = req.params;
  const cs = getContentSet(id, { allowPrivate: false });
  if (!cs) {
    return res.status(404).json({ error: 'not_found', message: `ContentSet '${id}' not found.` });
  }
  if (cs.status !== 'published') {
    return res.status(403).json({ error: 'not_published', message: 'This content is not published for assessment.' });
  }
  res.json({ success: true, contentSet: cs });
});

export default router;

// ---------------------------------------------------------------------------
// Admin Authoring / Import Router
// ---------------------------------------------------------------------------

export const adminContentRouter = express.Router();

// List all content sets across all statuses
adminContentRouter.get('/', authenticateUser, (req, res) => {
  const { skill, status } = req.query;
  const sets = listContentSets({ skill, status, allowPrivate: true });
  res.json({ success: true, count: sets.length, contentSets: sets });
});

// View full content set with grading keys and evidence
adminContentRouter.get('/:id', authenticateUser, (req, res) => {
  const { id } = req.params;
  const cs = getContentSet(id, { allowPrivate: true });
  if (!cs) {
    return res.status(404).json({ error: 'not_found', message: `ContentSet '${id}' not found.` });
  }
  res.json({ success: true, contentSet: cs });
});

// Import / Author content set with schema validation
adminContentRouter.post('/import', authenticateUser, (req, res) => {
  const payload = req.body;
  if (!payload || typeof payload !== 'object') {
    return res.status(400).json({ error: 'invalid_json', message: 'ContentSet payload must be a JSON object.' });
  }

  const result = importContentSet(payload);
  if (!result.success) {
    return res.status(422).json({
      error: 'validation_failed',
      message: 'ContentSet validation failed.',
      validationErrors: result.errors,
    });
  }

  res.status(201).json({
    success: true,
    message: `ContentSet '${result.contentSet.id}' imported successfully.`,
    contentSet: result.contentSet,
  });
});

// Update revision status (draft -> reviewed -> published -> retired)
adminContentRouter.post('/:id/status', authenticateUser, (req, res) => {
  const { id } = req.params;
  const { status, reviewer, notes } = req.body || {};

  const result = updateContentSetStatus(id, status, { reviewer, notes });
  if (!result.success) {
    return res.status(400).json({ error: 'status_update_failed', message: result.error });
  }

  res.json({
    success: true,
    message: `ContentSet '${id}' status updated to '${status}'.`,
    contentSet: result.contentSet,
  });
});
