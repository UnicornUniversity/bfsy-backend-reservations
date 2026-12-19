import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { deleteBookingValidation } from '../validation/delete-booking-validation.js';

export class DeleteBookingEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.delete('/bookings/:id',
      auth.requireAuthentication.bind(auth),
      auth.requireRoles('editor'),
      validateRequest(deleteBookingValidation),
      handler(input => this.controller.deleteBooking(input))
    );
  }
}
