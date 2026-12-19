import { ApplicationError } from '../shared/application-error.js';
export class BookingDao {
  constructor(store) { this.store = store; }
  listByOwner(userId) { return structuredClone(this.store.state.bookings.filter(row => row.userId === userId)); }
  get(id) { return structuredClone(this.store.state.bookings.find(row => row.id === id)); }
  hasSlot(slotId) { return this.store.state.bookings.some(row => row.slotId === slotId); }
  insert(row) {
    // No await between uniqueness check and commit in this single-process service.
    if (this.hasSlot(row.slotId)) throw new ApplicationError('SLOT_UNAVAILABLE');
    this.store.replaceBookings([...this.store.state.bookings, row]);
    return structuredClone(row);
  }
  update(id, changes) {
    const row = { ...this.get(id), ...changes };
    this.store.replaceBookings(this.store.state.bookings.map(item => item.id === id ? row : item));
    return structuredClone(row);
  }
  remove(id) { this.store.replaceBookings(this.store.state.bookings.filter(row => row.id !== id)); }
}
