import type MenuItem from '../types/menu_item';

/** Quick added, or saved without what it cost: its profit is not known until the owner fills it in. */
const needsCost = (product: MenuItem) => product.sizes.some((size) => size.cost === 0);

export default needsCost;
