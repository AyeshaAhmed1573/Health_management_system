import { Router } from 'express';
const router = Router();
import {
  adminSignup,
  getAllPendingApprovals,
  getAllApprovedEntities,
  getAllRejectedEntities,
  approveDoctor,
  rejectDoctor,
  approveLaboratory,
  rejectLaboratory,
  approvePharmacy,
  rejectPharmacy,
  getAdminDashboardStats,
} from '../Controllers/Admin.controller.js';
import {
  getPlatformOverviewController,
  getPlatformSalesChartController,
  getVendorPerformanceController,
  getCommissionSettingsController,
  createCommissionSettingController,
  updateCommissionSettingController,
  deleteCommissionSettingController,
  calculatePayoutsController,
  createPayoutController,
  getPayoutsController,
  updatePayoutStatusController,
  flagProductController,
  flagLabTestController,
  flagLabPackageController,
  getAllUsersController,
} from '../Controllers/AdminSuper.controller.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { protect, restrictTo } from '../Middleware/Auth.middleware.js';

// Public admin signup route
router.post('/signup', adminSignup);

// Admin dashboard routes (require authentication and admin role)
// Private uploads (licences, ID documents) are no longer public static files; admins fetch them here.
const UPLOAD_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'uploads');
const PRIVATE_FOLDERS = new Set(['doctor-documents', 'licenses', 'prescriptions', 'reports']);
router.get('/files/:folder/:filename', protect, restrictTo('admin', 'super_admin'), (req, res) => {
  const { folder, filename } = req.params;
  if (!PRIVATE_FOLDERS.has(folder)) return res.status(404).json({ message: 'File not found' });
  const file = path.join(UPLOAD_ROOT, folder, path.basename(filename)); // basename blocks ../ traversal
  if (!fs.existsSync(file)) return res.status(404).json({ message: 'File not found' });
  res.sendFile(file);
});

router.get('/dashboard/stats', protect, restrictTo('admin', 'super_admin'), getAdminDashboardStats);
router.get('/approvals/pending', protect, restrictTo('admin', 'super_admin'), getAllPendingApprovals);
router.get('/approvals/approved', protect, restrictTo('admin', 'super_admin'), getAllApprovedEntities);
router.get('/approvals/rejected', protect, restrictTo('admin', 'super_admin'), getAllRejectedEntities);

// Doctor approval routes
router.put('/doctors/:id/approve', protect, restrictTo('admin', 'super_admin'), approveDoctor);
router.put('/doctors/:id/reject', protect, restrictTo('admin', 'super_admin'), rejectDoctor);

// Laboratory approval routes
router.put('/laboratories/:id/approve', protect, restrictTo('admin', 'super_admin'), approveLaboratory);
router.put('/laboratories/:id/reject', protect, restrictTo('admin', 'super_admin'), rejectLaboratory);

// Pharmacy approval routes
router.put('/pharmacies/:id/approve', protect, restrictTo('admin', 'super_admin'), approvePharmacy);
router.put('/pharmacies/:id/reject', protect, restrictTo('admin', 'super_admin'), rejectPharmacy);

// Super Admin routes for vendor marketplace
router.get('/super/overview', protect, restrictTo('admin', 'super_admin'), getPlatformOverviewController);
router.get('/super/sales-chart', protect, restrictTo('admin', 'super_admin'), getPlatformSalesChartController);
router.get('/super/vendor-performance', protect, restrictTo('admin', 'super_admin'), getVendorPerformanceController);
router.get('/super/users', protect, restrictTo('admin', 'super_admin'), getAllUsersController);

// Commission management
router.get('/super/commissions', protect, restrictTo('admin', 'super_admin'), getCommissionSettingsController);
router.post('/super/commissions', protect, restrictTo('admin', 'super_admin'), createCommissionSettingController);
router.put('/super/commissions/:commissionId', protect, restrictTo('admin', 'super_admin'), updateCommissionSettingController);
router.delete('/super/commissions/:commissionId', protect, restrictTo('admin', 'super_admin'), deleteCommissionSettingController);

// Payout management
router.get('/super/payouts/calculate', protect, restrictTo('admin', 'super_admin'), calculatePayoutsController);
router.post('/super/payouts', protect, restrictTo('admin', 'super_admin'), createPayoutController);
router.get('/super/payouts', protect, restrictTo('admin', 'super_admin'), getPayoutsController);
router.put('/super/payouts/:payoutId/status', protect, restrictTo('admin', 'super_admin'), updatePayoutStatusController);

// Catalog moderation
router.put('/super/products/:productId/flag', protect, restrictTo('admin', 'super_admin'), flagProductController);
router.put('/super/lab-tests/:testId/flag', protect, restrictTo('admin', 'super_admin'), flagLabTestController);
router.put('/super/lab-packages/:packageId/flag', protect, restrictTo('admin', 'super_admin'), flagLabPackageController);

export default router;
