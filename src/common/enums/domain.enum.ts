export const DomainEnum = {
  AUTH: 'AUTH',
  USER: 'USER',
  WALLET: 'WALLET',
  TRANSACTION: 'TRANSACTION',
  CERTIFICATE: 'CERTIFICATE',
  SYNC: 'SYNC',
} as const;

export type DomainEnum = (typeof DomainEnum)[keyof typeof DomainEnum];
