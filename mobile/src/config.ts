import Constants from 'expo-constants';

type Extra = { odooUrl?: string; odooDb?: string };
const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

export const config = {
  odooUrl: extra.odooUrl ?? 'https://www.besupply.be',
  odooDb: extra.odooDb ?? 'besupply',
  currency: 'EUR',
  locale: 'nl-BE',
};
