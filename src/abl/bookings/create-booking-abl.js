import { ApplicationError } from '../../shared/application-error.js';
import { randomUUID } from 'node:crypto';
import { validate } from '../../api/validation/validate.js';
import { createBookingValidation } from '../../api/validation/create-booking-validation.js';

export class CreateBookingAbl {
  constructor({ auth, bookings, slots, access, now = Date.now }) { Object.assign(this, { auth, bookings, slots, access, now }); }
  createBooking({ token, id, body }) {
    const user = this.access.editor(token);
    const input = validate(createBookingValidation.body, body);
    const slot = this.slots.get(input.slotId);
    if (!slot) throw new ApplicationError('NOT_FOUND');
    if (Date.parse(slot.startsAt) <= this.now()) throw new ApplicationError('SLOT_IN_PAST');
    return this.bookings.insert({ id: randomUUID(), slotId: slot.id, userId: user.id, note: input.note ?? '', createdAt: new Date(this.now()).toISOString() });
  }
}
