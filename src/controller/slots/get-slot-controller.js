import { execute, json } from '../response.js';
export class GetSlotController {
  constructor(abl) { this.abl = abl; }
  getSlot(input) { return execute(() => { return json(this.abl.getSlot(input)); }); }
}
