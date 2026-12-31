/** The columns of a product list file, in order, and other titles that mean the same. */
const PRODUCT_COLUMNS = [
  { key: 'category', title: 'Category', also: ['categories', 'group', 'department'] },
  { key: 'name', title: 'Product', also: ['productname', 'name', 'item', 'itemname'] },
  { key: 'brand', title: 'Company', also: ['brand', 'make', 'manufacturer'] },
  { key: 'unit', title: 'Unit', also: ['uom', 'soldby'] },
  { key: 'code', title: 'Code', also: ['colourcode', 'colorcode', 'shadecode', 'shadeno'] },
  { key: 'colour', title: 'Colour', also: ['color', 'shade', 'colourname', 'colorname'] },
  { key: 'pack', title: 'Size', also: ['sizes', 'pack', 'packing', 'packsize'] },
  { key: 'price', title: 'Price', also: ['rate', 'saleprice', 'salerate', 'sellingprice', 'retail', 'retailprice', 'mrp'] },
  { key: 'cost', title: 'Cost', also: ['costprice', 'purchaseprice', 'purchaserate', 'buyingprice'] },
  { key: 'stock', title: 'Stock', also: ['qty', 'quantity', 'instock', 'openingstock'] },
  { key: 'minStock', title: 'Low stock at', also: ['minstock', 'minimumstock', 'reorderlevel'] },
  { key: 'barcode', title: 'Barcode', also: ['ean', 'upc'] },
  { key: 'description', title: 'Description', also: ['notes'] },
] as const;

export type ProductColumn = (typeof PRODUCT_COLUMNS)[number]['key'];

export default PRODUCT_COLUMNS;
