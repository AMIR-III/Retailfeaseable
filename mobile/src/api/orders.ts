import { config } from '../config';
import { callKw } from './client';
import type { CartItem, SaleOrder, SaleOrderLine } from './types';

type OrderLineRecord = {
  id: number;
  product_id: [number, string];
  name: string;
  product_uom_qty: number;
  price_unit: number;
};

type OrderRecord = {
  id: number;
  name: string;
  state: string;
  amount_total: number;
  date_order: string;
  order_line: number[];
};

/**
 * Create a draft sale order in Odoo for the current partner with the given
 * cart items. Returns the created order id.
 *
 * The backend user authenticated via /web/session/authenticate must have
 * permission to create sale.order records. For public/portal users, configure
 * a website.checkout flow instead and open the web checkout URL.
 */
export async function createDraftOrder(partnerId: number, items: CartItem[]): Promise<number> {
  const orderLines = items.map((item) => [
    0,
    0,
    {
      product_id: item.product.id,
      product_uom_qty: item.quantity,
      price_unit: item.product.listPrice,
      name: item.product.name,
    },
  ]);

  const id = await callKw<number>('sale.order', 'create', [
    {
      partner_id: partnerId,
      order_line: orderLines,
    },
  ]);
  return id;
}

export async function confirmOrder(orderId: number): Promise<void> {
  await callKw<unknown>('sale.order', 'action_confirm', [[orderId]]);
}

export async function listMyOrders(partnerId: number, limit = 20): Promise<SaleOrder[]> {
  const records = await callKw<OrderRecord[]>(
    'sale.order',
    'search_read',
    [[['partner_id', '=', partnerId]]],
    {
      fields: ['id', 'name', 'state', 'amount_total', 'date_order', 'order_line'],
      limit,
      order: 'date_order desc',
    },
  );

  if (records.length === 0) return [];

  const lineIds = records.flatMap((r) => r.order_line);
  const lines = lineIds.length
    ? await callKw<OrderLineRecord[]>('sale.order.line', 'read', [lineIds], {
        fields: ['id', 'product_id', 'name', 'product_uom_qty', 'price_unit'],
      })
    : [];
  const byId = new Map<number, OrderLineRecord>(lines.map((l) => [l.id, l]));

  return records.map((r) => ({
    id: r.id,
    name: r.name,
    state: r.state,
    amountTotal: r.amount_total,
    dateOrder: r.date_order,
    lines: r.order_line
      .map((lid) => byId.get(lid))
      .filter((l): l is OrderLineRecord => !!l)
      .map<SaleOrderLine>((l) => ({
        productId: l.product_id[0],
        name: l.name,
        quantity: l.product_uom_qty,
        priceUnit: l.price_unit,
      })),
  }));
}

/**
 * URL of the website checkout for handing off from the app when we prefer to
 * complete payment in the existing web flow.
 */
export function webCheckoutUrl(): string {
  return `${config.odooUrl}/shop/checkout`;
}
