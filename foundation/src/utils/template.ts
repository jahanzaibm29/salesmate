/** Generic CSV template the shopkeeper can download and fill in. */
export const CSV_TEMPLATE = [
  'item_name,price,description,availability',
  'Example Product,1000,Short description of the product,In Stock',
  'Another Product,500,Optional - can be left empty,Out of Stock',
].join('\n');

export function downloadCsvTemplate(fileName = 'salesmate-products-template.csv') {
  const url = URL.createObjectURL(new Blob([CSV_TEMPLATE + '\n'], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
