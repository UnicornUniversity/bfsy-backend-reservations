import { execute, json } from '../response.js';
export class UpdateBookingController {
  constructor(abl) { this.abl = abl; }
  updateBooking(input) { return execute(() => { return json(this.abl.updateBooking(input)); }); }
}
