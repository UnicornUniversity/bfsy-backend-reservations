import { execute, json } from '../response.js';
export class CreateBookingController {
  constructor(abl) { this.abl = abl; }
  createBooking(input) { return execute(() => { return json(this.abl.createBooking(input), 201); }); }
}
