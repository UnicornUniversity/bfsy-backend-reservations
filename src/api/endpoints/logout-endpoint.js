import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { logoutValidation } from '../validation/logout-validation.js';

export class LogoutEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.post('/auth/logout',
      auth.requireAuthentication.bind(auth),
      validateRequest(logoutValidation),
      handler(input => this.controller.logout(input))
    );
  }
}
