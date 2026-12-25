import test from 'node:test';
import assert from 'node:assert/strict';
import { localParts, weekdayOf, zonedDateTime } from '../utils/time.js';

test('uses the calendar weekday for an availability date', () => {
  assert.equal(weekdayOf('2026-12-28'), 'monday');
});

test('converts app-local appointment times to UTC without a host-timezone dependency', () => {
  assert.equal(zonedDateTime('2026-12-28', '09:00', 'Asia/Karachi').toISOString(), '2026-12-28T04:00:00.000Z');
  assert.equal(zonedDateTime('2026-12-28', '16:30', 'Asia/Karachi').toISOString(), '2026-12-28T11:30:00.000Z');
});

test('round-trips local weekday and time components', () => {
  const instant = zonedDateTime('2026-12-28', '09:00', 'Asia/Karachi');
  assert.deepEqual(localParts(instant), { day: 'monday', time: '09:00' });
});
