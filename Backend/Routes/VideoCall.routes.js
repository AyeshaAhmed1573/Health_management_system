import { Router } from 'express';
import { protect } from '../Middleware/Auth.middleware.js';
import {
  startVideoCall,
  endVideoCall,
  getVideoCallStatus,
} from '../Controllers/VideoCall.controller.js';

const router = Router();
router.use(protect);

// Video call endpoints
router.post('/:appointmentId/start', startVideoCall);
router.post('/:appointmentId/end', endVideoCall);
router.get('/:appointmentId/status', getVideoCallStatus);

export default router;
