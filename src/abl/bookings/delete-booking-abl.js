import { ApplicationError } from '../../shared/application-error.js';

export class DeleteBookingAbl {
  constructor({ auth, bookings, slots, access, now = Date.now }) { Object.assign(this, { auth, bookings, slots, access, now }); }
  deleteBooking({ token, id, body }) {
    this.access.editor(token);
    const booking = this.access.getOwned(token, id);
    this.bookings.remove(booking.id);
  }
}
