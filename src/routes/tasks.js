import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import Task from '../models/Task.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();

// Ensure auth for all routes here
router.use(authRequired);

// Create a task
router.post('/',
  body('title').isString().trim().notEmpty(),
  body('description').optional().isString(),
  body('dueDate').optional().isISO8601(),
  body('status').optional().isIn(['pending','completed']),
  body('category').optional().isString(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { title, description, dueDate, status, category } = req.body;
      const t = await Task.create({
        userId: req.user.id,
        title,
        description: description || '',
        dueDate: dueDate ? new Date(dueDate) : undefined,
        status: status || 'pending',
        category: category || 'General'
      });
      res.status(201).json(t);
    } catch (err) {
      next(err);
    }
  }
);

// List tasks with filtering/sorting
router.get('/',
  query('status').optional().isIn(['pending','completed']),
  query('category').optional().isString(),
  query('dueBefore').optional().isISO8601(),
  query('dueAfter').optional().isISO8601(),
  query('sort').optional().isString(),
  async (req, res, next) => {
    try {
      const filters = { userId: req.user.id };
      if (req.query.status) filters.status = req.query.status;
      if (req.query.category) filters.category = req.query.category;
      if (req.query.dueBefore || req.query.dueAfter) {
        filters.dueDate = {};
        if (req.query.dueAfter) filters.dueDate.$gte = new Date(req.query.dueAfter);
        if (req.query.dueBefore) filters.dueDate.$lte = new Date(req.query.dueBefore);
      }

      // Sort format: "dueDate:asc,createdAt:desc"
      let sort = { createdAt: -1 };
      if (req.query.sort) {
        sort = {};
        const parts = req.query.sort.split(',');
        for (const p of parts) {
          const [field, dir] = p.split(':');
          if (field) sort[field] = (dir === 'asc') ? 1 : -1;
        }
      }

      const items = await Task.find(filters).sort(sort);
      res.json(items);
    } catch (err) {
      next(err);
    }
  }
);

// Search by title/description
router.get('/search',
  query('q').isString().notEmpty(),
  async (req, res, next) => {
    try {
      const q = req.query.q;
      const items = await Task.find({
        userId: req.user.id,
        $text: { $search: q }
      }, { score: { $meta: "textScore" } }).sort({ score: { $meta: "textScore" } });
      res.json(items);
    } catch (err) {
      next(err);
    }
  }
);

// Get by id
router.get('/:taskId',
  param('taskId').isMongoId(),
  async (req, res, next) => {
    try {
      const t = await Task.findOne({ _id: req.params.taskId, userId: req.user.id });
      if (!t) return res.status(404).json({ error: 'Task not found' });
      res.json(t);
    } catch (err) {
      next(err);
    }
  }
);

// Update
router.put('/:taskId',
  param('taskId').isMongoId(),
  body('title').optional().isString().notEmpty(),
  body('description').optional().isString(),
  body('dueDate').optional().isISO8601(),
  body('status').optional().isIn(['pending','completed']),
  body('category').optional().isString(),
  async (req, res, next) => {
    try {
      const updates = {};
      const allowed = ['title','description','dueDate','status','category'];
      for (const k of allowed) {
        if (k in req.body) updates[k] = k === 'dueDate' ? new Date(req.body[k]) : req.body[k];
      }
      const t = await Task.findOneAndUpdate(
        { _id: req.params.taskId, userId: req.user.id },
        { $set: updates },
        { new: true, runValidators: true }
      );
      if (!t) return res.status(404).json({ error: 'Task not found' });
      res.json(t);
    } catch (err) {
      next(err);
    }
  }
);

// Delete
router.delete('/:taskId',
  param('taskId').isMongoId(),
  async (req, res, next) => {
    try {
      const t = await Task.findOneAndDelete({ _id: req.params.taskId, userId: req.user.id });
      if (!t) return res.status(404).json({ error: 'Task not found' });
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  }
);

// Mark completed
router.post('/:taskId/markCompleted',
  param('taskId').isMongoId(),
  async (req, res, next) => {
    try {
      const t = await Task.findOneAndUpdate(
        { _id: req.params.taskId, userId: req.user.id },
        { $set: { status: 'completed' } },
        { new: true }
      );
      if (!t) return res.status(404).json({ error: 'Task not found' });
      res.json(t);
    } catch (err) {
      next(err);
    }
  }
);

// Mark pending
router.post('/:taskId/markPending',
  param('taskId').isMongoId(),
  async (req, res, next) => {
    try {
      const t = await Task.findOneAndUpdate(
        { _id: req.params.taskId, userId: req.user.id },
        { $set: { status: 'pending' } },
        { new: true }
      );
      if (!t) return res.status(404).json({ error: 'Task not found' });
      res.json(t);
    } catch (err) {
      next(err);
    }
  }
);

// Category view
router.get('/category/:category',
  async (req, res, next) => {
    try {
      const items = await Task.find({ userId: req.user.id, category: req.params.category });
      res.json(items);
    } catch (err) {
      next(err);
    }
  }
);



export default router;
