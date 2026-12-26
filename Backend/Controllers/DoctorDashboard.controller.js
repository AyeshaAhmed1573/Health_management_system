import { getDoctorDashboardOverview } from '../Services/doctorDashboardService.js';
import { getUserId } from '../utils/access.js';
import { serverError } from '../utils/httpError.js';

export async function getDoctorDashboardOverviewController(req, res) {
  try {
    const data = await getDoctorDashboardOverview(getUserId(req));
    res.json({ success: true, data });
  } catch (err) {
    if (err.status && err.status < 500) {
      return res.status(err.status).json({ success: false, error: err.message });
    }
    return serverError(res, err, 'doctor-dashboard');
  }
}
