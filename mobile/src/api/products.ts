import { config } from '../config';
import { callKw } from './client';
import type { Category, Product } from './types';

type ProductRecord = {
  id: number;
  name: string;
  list_price: number;
  description_sale?: string | false;
  default_code?: string | false;
  qty_available?: number;
  public_categ_ids?: number[];
  image_128?: string | false;
};

function productImageUrl(id: number): string {
  return `${config.odooUrl}/web/image/product.template/${id}/image_512`;
}

function toProduct(r: ProductRecord): Product {
  return {
    id: r.id,
    name: r.name,
    listPrice: r.list_price,
    description: r.description_sale || null,
    imageUrl: productImageUrl(r.id),
    defaultCode: r.default_code || null,
    qtyAvailable: r.qty_available,
    categoryId: r.public_categ_ids?.[0] ?? null,
  };
}

export async function listProducts(opts: {
  search?: string;
  categoryId?: number;
  limit?: number;
  offset?: number;
} = {}): Promise<Product[]> {
  const domain: unknown[] = [
    ['sale_ok', '=', true],
    ['is_published', '=', true],
  ];
  if (opts.search) domain.push(['name', 'ilike', opts.search]);
  if (opts.categoryId) domain.push(['public_categ_ids', 'in', [opts.categoryId]]);

  const records = await callKw<ProductRecord[]>(
    'product.template',
    'search_read',
    [domain],
    {
      fields: [
        'id',
        'name',
        'list_price',
        'description_sale',
        'default_code',
        'qty_available',
        'public_categ_ids',
      ],
      limit: opts.limit ?? 40,
      offset: opts.offset ?? 0,
      order: 'name asc',
    },
  );
  return records.map(toProduct);
}

export async function getProduct(id: number): Promise<Product | null> {
  const records = await callKw<ProductRecord[]>(
    'product.template',
    'read',
    [[id]],
    {
      fields: [
        'id',
        'name',
        'list_price',
        'description_sale',
        'default_code',
        'qty_available',
        'public_categ_ids',
      ],
    },
  );
  return records[0] ? toProduct(records[0]) : null;
}

export async function listCategories(): Promise<Category[]> {
  const records = await callKw<Array<{ id: number; name: string; parent_id: [number, string] | false }>>(
    'product.public.category',
    'search_read',
    [[]],
    { fields: ['id', 'name', 'parent_id'], order: 'sequence,name' },
  );
  return records.map((r) => ({
    id: r.id,
    name: r.name,
    parentId: Array.isArray(r.parent_id) ? r.parent_id[0] : null,
  }));
}
