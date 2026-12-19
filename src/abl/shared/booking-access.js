import { ApplicationError } from '../../shared/application-error.js';
export class BookingAccess {
  constructor(auth, bookings) { Object.assign(this, { auth, bookings }); }
  editor(token) {
    const user = this.auth.authenticate(token);
    if (user.role !== 'editor') throw new ApplicationError('FORBIDDEN');
    return user;
  }
  getOwned(token, id) {
    const user = this.auth.authenticate(token);
    const booking = this.bookings.get(id);
    if (!booking || booking.userId !== user.id) throw new ApplicationError('NOT_FOUND');
    return booking;
  }
}
