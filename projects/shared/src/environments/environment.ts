export const environment = {
  production: false,
  appVersion: 'dev',
  apiUrl: 'http://localhost:8080',
  healthPollIntervalMs: 300_000,
  defaultLocale: 'ru',
  brand: 'Bike Rental',
  timeTravelEnabled: false,
  devAuth: true,
  adminAddressTemplate: 'http://localhost:4201/{slug}/admin',
  operatorAddressTemplate: 'http://localhost:4202/{slug}/operator',
  gatewayAddress: 'http://localhost:4200/',
  platformAddress: 'http://localhost:4203/platform/',
};
