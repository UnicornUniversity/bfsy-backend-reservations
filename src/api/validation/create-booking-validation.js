export const createBookingValidation = {
  "query": {
    "type": "object",
    "properties": {},
    "additionalProperties": false
  },
  "body": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "slotId"
    ],
    "properties": {
      "slotId": {
        "type": "string",
        "minLength": 1,
        "maxLength": 64,
        "pattern": "^[A-Za-z0-9][A-Za-z0-9-]*$"
      },
      "note": {
        "type": "string",
        "maxLength": 1000
      }
    }
  }
};
