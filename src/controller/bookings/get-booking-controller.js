import { execute, json } from '../response.js';
export class GetBookingController {
  constructor(abl) { this.abl = abl; }
  getBooking(input) { return execute(() => { return json(this.abl.getBooking(input)); }); }
}
