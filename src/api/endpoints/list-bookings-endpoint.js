import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { listBookingsValidation } from '../validation/list-bookings-validation.js';

export class ListBookingsEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.get('/bookings',
      auth.requireAuthentication.bind(auth),
      validateRequest(listBookingsValidation),
      handler(input => this.controller.listBookings(input))
    );
  }
}
