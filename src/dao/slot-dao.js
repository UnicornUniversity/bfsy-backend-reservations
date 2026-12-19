export class SlotDao {
  constructor(store) { this.store = store; }
  list() { return structuredClone(this.store.state.slots); }
  get(id) { return structuredClone(this.store.state.slots.find(slot => slot.id === id)); }
}
