import { execute, json } from '../response.js';
export class DeleteBookingController {
  constructor(abl) { this.abl = abl; }
  deleteBooking(input) { return execute(() => { this.abl.deleteBooking(input); return { status: 204, headers: {}, body: '' }; }); }
}
