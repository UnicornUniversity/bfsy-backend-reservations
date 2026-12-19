import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { getBookingValidation } from '../validation/get-booking-validation.js';

export class GetBookingEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.get('/bookings/:id',
      auth.requireAuthentication.bind(auth),
      validateRequest(getBookingValidation),
      handler(input => this.controller.getBooking(input))
    );
  }
}
