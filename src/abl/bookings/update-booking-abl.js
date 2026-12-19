import { ApplicationError } from '../../shared/application-error.js';
import { validate } from '../../api/validation/validate.js';
import { updateBookingValidation } from '../../api/validation/update-booking-validation.js';

export class UpdateBookingAbl {
  constructor({ auth, bookings, slots, access, now = Date.now }) { Object.assign(this, { auth, bookings, slots, access, now }); }
  updateBooking({ token, id, body }) {
    this.access.editor(token);
    const booking = this.access.getOwned(token, id);
    const input = validate(updateBookingValidation.body, body);
    return this.bookings.update(booking.id, { note: input.note });
  }
}
