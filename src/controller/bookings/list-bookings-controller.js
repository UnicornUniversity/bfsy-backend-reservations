import { execute, json } from '../response.js';
export class ListBookingsController {
  constructor(abl) { this.abl = abl; }
  listBookings(input) { return execute(() => { return json(this.abl.listBookings(input)); }); }
}
