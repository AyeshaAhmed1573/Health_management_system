import express from 'express';
import { listReviews, createReview, deleteReview } from '../Controllers/Review.controller.js';
import { protect, restrictTo } from '../Middleware/Auth.middleware.js';

const router = express.Router();

router.get('/', listReviews);
router.post('/', protect, restrictTo('patient'), createReview);
router.delete('/:id', protect, deleteReview);

export default router;
