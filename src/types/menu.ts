import type MenuCategory from './menu_category';
import type MenuItem from './menu_item';

/** `GET /menu`: categories in their order and every product. */
export default interface Menu {
  categories: MenuCategory[];
  items: MenuItem[];
  /** The server's time of this answer; asking again with it brings only what changed. */
  now?: string;
}
