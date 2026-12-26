import { Router } from 'express';
import { protect, restrictTo } from '../Middleware/Auth.middleware.js';
import {
  createPrescription, getProfilePrescriptions, getPrescription, shareWithPharmacy, getSharedWithPharmacy, respondToPrescription,
  setPrescriptionPaymentMethod, payPrescriptionOnline,
} from '../Controllers/Prescription.controller.js';

const router = Router();
router.use(protect);

router.post('/', restrictTo('doctor'), createPrescription);
router.get('/shared-with-me', restrictTo('pharmacy'), getSharedWithPharmacy);
router.get('/profile/:profileId', getProfilePrescriptions);
router.get('/:id', getPrescription);
router.post('/:id/share', restrictTo('patient'), shareWithPharmacy);
router.post('/:id/respond', restrictTo('pharmacy'), respondToPrescription);
router.post('/:id/payment-method', restrictTo('patient'), setPrescriptionPaymentMethod);
router.post('/:id/pay', restrictTo('patient'), payPrescriptionOnline);

export default router;
