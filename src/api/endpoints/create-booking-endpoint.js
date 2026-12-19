import express from 'express';
import { handler } from '../endpoint-handler.js';
import { validateRequest, requireJson } from '../middleware/validation-middleware.js';
import { createBookingValidation } from '../validation/create-booking-validation.js';

export class CreateBookingEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.post('/bookings',
      auth.requireAuthentication.bind(auth),
      auth.requireRoles('editor'),
      requireJson,
      express.json({ limit: '8kb', strict: false }),
      validateRequest(createBookingValidation),
      handler(input => this.controller.createBooking(input))
    );
  }
}
