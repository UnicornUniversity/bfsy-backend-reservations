import { ApplicationError } from '../../shared/application-error.js';

export class ListSlotsAbl {
  constructor({ auth, bookings, slots, access, now = Date.now }) { Object.assign(this, { auth, bookings, slots, access, now }); }
  listSlots({ token, id, body }) {
    this.auth.authenticate(token);
    return this.slots.list().sort((a, b) => a.startsAt.localeCompare(b.startsAt)).map(slot => ({ ...slot, available: !this.bookings.hasSlot(slot.id) }));
  }
}
