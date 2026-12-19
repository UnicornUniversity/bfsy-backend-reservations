import { loginValidation } from '../api/validation/login-validation.js';
import { createBookingValidation } from '../api/validation/create-booking-validation.js';
import { updateBookingValidation } from '../api/validation/update-booking-validation.js';
import { getSlotValidation } from '../api/validation/get-slot-validation.js';
import { getBookingValidation } from '../api/validation/get-booking-validation.js';
import { deleteBookingValidation } from '../api/validation/delete-booking-validation.js';
import { slotSchema } from './slot-schema.js';
import { bookingSchema } from './booking-schema.js';
import { responseSchemas } from './response-schemas.js';
import { getHealthDocumentation } from './operations/get-health-documentation.js';
import { loginDocumentation } from './operations/login-documentation.js';
import { getCurrentUserDocumentation } from './operations/get-current-user-documentation.js';
import { logoutDocumentation } from './operations/logout-documentation.js';
import { listSlotsDocumentation } from './operations/list-slots-documentation.js';
import { getSlotDocumentation } from './operations/get-slot-documentation.js';
import { listBookingsDocumentation } from './operations/list-bookings-documentation.js';
import { getBookingDocumentation } from './operations/get-booking-documentation.js';
import { createBookingDocumentation } from './operations/create-booking-documentation.js';
import { updateBookingDocumentation } from './operations/update-booking-documentation.js';
import { deleteBookingDocumentation } from './operations/delete-booking-documentation.js';

export const openapi = {
  "openapi": "3.0.3",
  "info": {"title": "BFSY Consultation Booking API", "version": "1.0.0", "description": "Bundled local Express backend. Accounts alice/bob have editor role; viewer has viewer role. All use demo-pass. Bearer sessions expire after 15 minutes. No query parameters."},
  "servers": [{"url": "/", "description": "Current local backend instance"}],
  "security": [{"bearerAuth": []}],
  components: { securitySchemes: {"bearerAuth": {"type": "http", "scheme": "bearer", "description": "Opaque session token, not JWT"}}, schemas: { Slot: slotSchema, Booking: bookingSchema, ...responseSchemas } },
  paths: {
    "/health": { get: getHealthDocumentation },
    "/auth/login": { post: loginDocumentation },
    "/auth/me": { get: getCurrentUserDocumentation },
    "/auth/logout": { post: logoutDocumentation },
    "/slots": { get: listSlotsDocumentation },
    "/slots/{id}": { get: getSlotDocumentation },
    "/bookings": { get: listBookingsDocumentation, post: createBookingDocumentation },
    "/bookings/{id}": { get: getBookingDocumentation, patch: updateBookingDocumentation, delete: deleteBookingDocumentation }
  }
};

// The validators are the source of truth for documented inputs.
openapi.components.schemas.LoginInput = loginValidation.body;
openapi.components.schemas.BookingInput = createBookingValidation.body;
openapi.components.schemas.NoteInput = updateBookingValidation.body;
for (const [operation, validation] of [
  [getSlotDocumentation, getSlotValidation], [getBookingDocumentation, getBookingValidation],
  [updateBookingDocumentation, updateBookingValidation], [deleteBookingDocumentation, deleteBookingValidation]
]) operation.parameters.find(parameter => parameter.in === 'path' && parameter.name === 'id').schema = validation.params.properties.id;
const errorResponse = code => ({ description: Array.isArray(code) ? code.join(' or ') : code, content: { 'application/json': { schema: { type: 'object', required: ['errorCode'], properties: { errorCode: { type: 'string', enum: Array.isArray(code) ? code : [code] } } } } } });
for (const [path, methods] of Object.entries(openapi.paths)) for (const [method, operation] of Object.entries(methods)) {
  const body = Boolean(operation.requestBody), login = path === '/auth/login';
  const errors = { 400: 'INVALID_INPUT', 500: 'INTERNAL_ERROR' };
  if (path !== '/health') errors[401] = login ? 'INVALID_CREDENTIALS' : 'UNAUTHENTICATED';
  if (body) { errors[413] = 'PAYLOAD_TOO_LARGE'; errors[415] = 'UNSUPPORTED_MEDIA_TYPE'; }
  if (['post','patch','delete'].includes(method) && path.startsWith('/bookings')) errors[403] = 'FORBIDDEN';
  if (path.includes('{id}')) errors[404] = 'NOT_FOUND';
  if (method === 'post' && path === '/bookings') { errors[404] = 'NOT_FOUND'; errors[409] = ['SLOT_UNAVAILABLE', 'SLOT_IN_PAST']; }
  operation.responses = Object.fromEntries(Object.entries(operation.responses).filter(([code]) => Number(code) < 400));
  for (const [status, code] of Object.entries(errors)) operation.responses[status] = errorResponse(code);
}
