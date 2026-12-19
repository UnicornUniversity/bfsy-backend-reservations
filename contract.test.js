import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openapi } from './src/documentation/openapi.js';
import { loginValidation } from './src/api/validation/login-validation.js';
import { createBookingValidation } from './src/api/validation/create-booking-validation.js';
import { updateBookingValidation } from './src/api/validation/update-booking-validation.js';
import { getBookingValidation } from './src/api/validation/get-booking-validation.js';
import { getSlotValidation } from './src/api/validation/get-slot-validation.js';

test('OpenAPI uses the request validators and documents applicable errors', () => {
  assert.deepEqual(openapi.components.schemas.LoginInput, loginValidation.body);
  assert.deepEqual(openapi.components.schemas.BookingInput, createBookingValidation.body);
  assert.deepEqual(openapi.components.schemas.NoteInput, updateBookingValidation.body);
  assert.deepEqual(openapi.paths['/bookings/{id}'].get.parameters[0].schema, getBookingValidation.params.properties.id);
  assert.deepEqual(openapi.paths['/slots/{id}'].get.parameters[0].schema, getSlotValidation.params.properties.id);
  for (const [path, methods] of Object.entries(openapi.paths)) for (const op of Object.values(methods)) {
    assert.ok(op.responses['400'], path); assert.ok(op.responses['500'], path);
    if (op.requestBody) { assert.ok(op.responses['413'], path); assert.ok(op.responses['415'], path); }
    for (const response of Object.values(op.responses)) assert.equal(typeof response.description, 'string');
  }
});
