import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Shop: undefined;
  Cart: undefined;
  Orders: undefined;
  Account: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
  ProductDetail: { productId: number };
  Checkout: undefined;
};
