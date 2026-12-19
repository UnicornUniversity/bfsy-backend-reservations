import express from 'express';
import { handler } from '../endpoint-handler.js';
import { validateRequest, requireJson } from '../middleware/validation-middleware.js';
import { loginValidation } from '../validation/login-validation.js';

export class LoginEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.post('/auth/login',
      requireJson,
      express.json({ limit: '8kb', strict: false }),
      validateRequest(loginValidation),
      handler(input => this.controller.login(input))
    );
  }
}
