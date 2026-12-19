export const slotSchema = {
  "type": "object",
  "required": [
    "id",
    "title",
    "startsAt",
    "endsAt",
    "location",
    "available"
  ],
  "properties": {
    "id": {
      "type": "string"
    },
    "title": {
      "type": "string"
    },
    "location": {
      "type": "string"
    },
    "startsAt": {
      "type": "string",
      "format": "date-time"
    },
    "endsAt": {
      "type": "string",
      "format": "date-time"
    },
    "available": {
      "type": "boolean"
    }
  }
};
