import { ApplicationError } from '../../shared/application-error.js';

export class ListBookingsAbl {
  constructor({ auth, bookings, slots, access, now = Date.now }) { Object.assign(this, { auth, bookings, slots, access, now }); }
  listBookings({ token, id, body }) {
    const user = this.auth.authenticate(token);
    return this.bookings.listByOwner(user.id);
  }
}
