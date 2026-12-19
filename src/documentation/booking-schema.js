export const bookingSchema = {
  "type": "object",
  "required": [
    "id",
    "slotId",
    "userId",
    "note",
    "createdAt"
  ],
  "properties": {
    "id": {
      "type": "string"
    },
    "slotId": {
      "type": "string"
    },
    "userId": {
      "type": "string"
    },
    "note": {
      "type": "string"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
};
