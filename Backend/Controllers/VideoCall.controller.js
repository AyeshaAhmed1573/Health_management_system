import crypto from 'crypto';
import Appointment from '../Models/Appointment.model.js';
import Doctor from '../Models/Doctor.model.js';
import { getUserId, isAdmin } from '../utils/access.js';
import { createAuditLog } from '../Services/auditLogService.js';
import { serverError } from '../utils/httpError.js';

const fail = (res, status, error) =>
  status >= 500
    ? serverError(res, error, 'request')
    : res.status(status).json({ success: false, error });

// Time window: 2 minutes before to 30 minutes after appointment
const CALL_WINDOW_BEFORE_MINUTES = 2;
const CALL_WINDOW_AFTER_MINUTES = 30;

/**
 * Validate if video call can be started based on appointment time
 */
function canStartCall(appointment) {
  const now = new Date();
  const appointmentTime = new Date(appointment.slotTime);
  const timeDiffMs = appointmentTime - now;
  const twoMinutesMs = CALL_WINDOW_BEFORE_MINUTES * 60 * 1000;
  const thirtyMinutesMs = CALL_WINDOW_AFTER_MINUTES * 60 * 1000;

  // Allow call starting 2 minutes before appointment
  if (timeDiffMs > twoMinutesMs) {
    return { allowed: false, reason: `Call can only be started ${CALL_WINDOW_BEFORE_MINUTES} minutes before appointment time` };
  }

  // Allow call up to 30 minutes after appointment
  if (timeDiffMs < -thirtyMinutesMs) {
    return { allowed: false, reason: 'Call window has expired' };
  }

  return { allowed: true };
}

/**
 * Load appointment and verify caller has access
 */
async function loadAppointmentForCaller(req) {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return { status: 404, error: 'Appointment not found' };

  const uid = getUserId(req);
  const doctor = await Doctor.findOne({ userId: uid }).select('_id');
  const isDoctor = doctor && String(doctor._id) === String(appt.doctorId);
  const isOwner = String(appt.userId) === uid;

  if (!isDoctor && !isOwner && !isAdmin(req.user)) {
    return { status: 403, error: 'Not allowed to access this appointment' };
  }

  return { appt, isDoctor, isOwner, isAdminUser: isAdmin(req.user) };
}

/**
 * POST /api/video-calls/:appointmentId/start
 * Start a video call for an online appointment
 */
export async function startVideoCall(req, res) {
  try {
    const r = await loadAppointmentForCaller(req);
    if (r.error) return fail(res, r.status, r.error);

    const { appt } = r;

    // Check if appointment is online type
    if (appt.type !== 'online') {
      return fail(res, 400, 'Video calls are only available for online appointments');
    }

    // Check appointment status
    if (!['confirmed', 'completed'].includes(appt.status)) {
      return fail(res, 400, 'Video calls can only be started for confirmed appointments');
    }

    // Check time window
    const timeCheck = canStartCall(appt);
    if (!timeCheck.allowed) {
      return fail(res, 400, timeCheck.reason);
    }

    // Check if call already active
    if (appt.videoCallStatus === 'active') {
      return fail(res, 400, 'Video call is already active');
    }

    // Generate unique room ID
    const roomId = `vc-${appt._id}-${crypto.randomBytes(8).toString('hex')}`;

    // Update appointment
    appt.videoCallRoomId = roomId;
    appt.videoCallStatus = 'active';
    appt.videoCallStartedAt = new Date();
    await appt.save();

    // Log audit
    await createAuditLog({
      userId: getUserId(req),
      action: 'video_call_started',
      entityType: 'Appointment',
      entityId: appt._id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({
      success: true,
      roomId,
      appointmentId: appt._id,
      videoCallStatus: appt.videoCallStatus,
    });
  } catch (err) {
    fail(res, 500, err);
  }
}

/**
 * POST /api/video-calls/:appointmentId/end
 * End a video call
 */
export async function endVideoCall(req, res) {
  try {
    const r = await loadAppointmentForCaller(req);
    if (r.error) return fail(res, r.status, r.error);

    const { appt } = r;

    if (appt.videoCallStatus !== 'active') {
      return fail(res, 400, 'No active video call to end');
    }

    // Calculate duration
    const startedAt = appt.videoCallStartedAt;
    const endedAt = new Date();
    const durationSeconds = Math.floor((endedAt - startedAt) / 1000);

    // Update appointment
    appt.videoCallStatus = 'ended';
    appt.videoCallEndedAt = endedAt;
    appt.videoCallDuration = durationSeconds;
    await appt.save();

    // Log audit
    await createAuditLog({
      userId: getUserId(req),
      action: 'video_call_ended',
      entityType: 'Appointment',
      entityId: appt._id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      details: { durationSeconds },
    });

    res.json({
      success: true,
      videoCallStatus: appt.videoCallStatus,
      durationSeconds,
    });
  } catch (err) {
    fail(res, 500, err);
  }
}

/**
 * GET /api/video-calls/:appointmentId/status
 * Get video call status for an appointment
 */
export async function getVideoCallStatus(req, res) {
  try {
    const r = await loadAppointmentForCaller(req);
    if (r.error) return fail(res, r.status, r.error);

    const { appt } = r;

    // Check if call window is still valid
    const timeCheck = canStartCall(appt);
    const canStart = timeCheck.allowed;

    // Calculate time until call can be started
    const now = new Date();
    const appointmentTime = new Date(appt.slotTime);
    const timeDiffMs = appointmentTime - now;
    const twoMinutesMs = CALL_WINDOW_BEFORE_MINUTES * 60 * 1000;
    const secondsUntilAvailable = Math.max(0, Math.ceil((timeDiffMs - twoMinutesMs) / 1000));

    res.json({
      success: true,
      appointmentId: appt._id,
      type: appt.type,
      status: appt.status,
      videoCallStatus: appt.videoCallStatus,
      videoCallRoomId: appt.videoCallRoomId,
      canStartCall: canStart && appt.type === 'online' && ['confirmed', 'completed'].includes(appt.status),
      secondsUntilAvailable: appt.type === 'online' ? secondsUntilAvailable : null,
      slotTime: appt.slotTime,
    });
  } catch (err) {
    fail(res, 500, err);
  }
}
