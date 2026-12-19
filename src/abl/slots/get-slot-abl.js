import { ApplicationError } from '../../shared/application-error.js';

export class GetSlotAbl {
  constructor({ auth, bookings, slots, access, now = Date.now }) { Object.assign(this, { auth, bookings, slots, access, now }); }
  getSlot({ token, id, body }) {
    this.auth.authenticate(token);
    const slot = this.slots.get(id);
    if (!slot) throw new ApplicationError('NOT_FOUND');
    return { ...slot, available: !this.bookings.hasSlot(slot.id) };
  }
}
