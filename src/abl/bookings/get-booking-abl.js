import { ApplicationError } from '../../shared/application-error.js';

export class GetBookingAbl {
  constructor({ auth, bookings, slots, access, now = Date.now }) { Object.assign(this, { auth, bookings, slots, access, now }); }
  getBooking({ token, id, body }) {
    return this.access.getOwned(token, id);
  }
}
