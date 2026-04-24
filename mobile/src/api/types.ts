export type OdooSession = {
  uid: number;
  name: string;
  username: string;
  partnerId: number;
  sessionId?: string;
};

export type Product = {
  id: number;
  name: string;
  listPrice: number;
  description?: string | null;
  imageUrl: string;
  defaultCode?: string | null;
  qtyAvailable?: number;
  categoryId?: number | null;
};

export type Category = {
  id: number;
  name: string;
  parentId: number | null;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type SaleOrderLine = {
  productId: number;
  name: string;
  quantity: number;
  priceUnit: number;
};

export type SaleOrder = {
  id: number;
  name: string;
  state: string;
  amountTotal: number;
  dateOrder: string;
  lines: SaleOrderLine[];
};
