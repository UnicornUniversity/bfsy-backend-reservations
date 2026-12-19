import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { getSlotValidation } from '../validation/get-slot-validation.js';

export class GetSlotEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.get('/slots/:id',
      auth.requireAuthentication.bind(auth),
      validateRequest(getSlotValidation),
      handler(input => this.controller.getSlot(input))
    );
  }
}
