// Error messages

// Generic errors
export const GlobalMessages = {
  INVALID_ENTITY_NAME: 'invalid entity name',
  LOGIN_CREDENTIALS_INVALID: 'invalid credentials',
  INTERNAL_SERVER_ERROR: 'Internal server error',
  RECORD_NOT_FOUND: (recordName: string) => `${recordName} not found`,
  RECORD_EXISTS: (recordName: string) => `${recordName} exists`,
  DATA_RETRIEVED: (record: string) => `${record} retrieved`,
  DATA_UPDATED: (record: string) => `${record} has been updated successfully`,
  DATA_CREATED: (record: string) => `${record} has been created successfully`,
  DATA_DELETED: (record: string) => `${record} has been deleted successfully`,
};
