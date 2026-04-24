import Constants from 'expo-constants';

type Extra = { odooUrl?: string; odooDb?: string };
const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

export const config = {
  odooUrl: extra.odooUrl ?? 'https://brusselsgifts.odoo.com',
  odooDb: extra.odooDb ?? 'brusselsgifts',
  currency: 'EUR',
  locale: 'nl-BE',
};
