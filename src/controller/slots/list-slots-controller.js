import { execute, json } from '../response.js';
export class ListSlotsController {
  constructor(abl) { this.abl = abl; }
  listSlots(input) { return execute(() => { return json(this.abl.listSlots(input)); }); }
}
