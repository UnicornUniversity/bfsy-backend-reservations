export const responseSchemas = {
  "User": {
    "type": "object",
    "required": [
      "id",
      "username",
      "role"
    ],
    "properties": {
      "id": {
        "type": "string"
      },
      "username": {
        "type": "string"
      },
      "role": {
        "type": "string",
        "enum": [
          "editor",
          "viewer"
        ]
      },
      "name": {
        "type": "string"
      }
    }
  },
  "LoginInput": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "username",
      "password"
    ],
    "properties": {
      "username": {
        "type": "string",
        "minLength": 1,
        "maxLength": 120,
        "pattern": "\\S"
      },
      "password": {
        "type": "string",
        "minLength": 1,
        "maxLength": 120,
        "pattern": "\\S"
      }
    }
  },
  "LoginResult": {
    "type": "object",
    "required": [
      "token",
      "expiresAt",
      "user"
    ],
    "properties": {
      "token": {
        "type": "string"
      },
      "expiresAt": {
        "type": "integer",
        "description": "Unix time in milliseconds"
      },
      "user": {
        "$ref": "#/components/schemas/User"
      }
    }
  },
  "BookingInput": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "slotId"
    ],
    "properties": {
      "slotId": {
        "type": "string",
        "minLength": 1,
        "maxLength": 64
      },
      "note": {
        "type": "string",
        "maxLength": 1000,
        "default": ""
      }
    }
  },
  "NoteInput": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "note"
    ],
    "properties": {
      "note": {
        "type": "string",
        "maxLength": 1000
      }
    }
  },
  "Error": {
    "type": "object",
    "required": [
      "errorCode"
    ],
    "properties": {
      "errorCode": {
        "type": "string"
      }
    }
  }
};
