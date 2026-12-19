import express from 'express';
import { handler } from '../endpoint-handler.js';
import { validateRequest, requireJson } from '../middleware/validation-middleware.js';
import { updateBookingValidation } from '../validation/update-booking-validation.js';

export class UpdateBookingEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.patch('/bookings/:id',
      auth.requireAuthentication.bind(auth),
      auth.requireRoles('editor'),
      requireJson,
      express.json({ limit: '8kb', strict: false }),
      validateRequest(updateBookingValidation),
      handler(input => this.controller.updateBooking(input))
    );
  }
}
