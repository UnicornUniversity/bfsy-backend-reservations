import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { listSlotsValidation } from '../validation/list-slots-validation.js';

export class ListSlotsEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.get('/slots',
      auth.requireAuthentication.bind(auth),
      validateRequest(listSlotsValidation),
      handler(input => this.controller.listSlots(input))
    );
  }
}
