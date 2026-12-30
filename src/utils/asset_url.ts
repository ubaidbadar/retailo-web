import apiOrigin from '../constants/api_origin';

/**
 * A saved picture's full address: the server keeps "/uploads/…", which is not always on this page's own address. `?v=2`
 * asks again for pictures that browsers saved, for a year, from when the server did not let other addresses show them.
 */
export default function assetUrl(src: string | undefined) {
  return src?.startsWith('/uploads/') ? `${apiOrigin}${src}?v=2` : src;
}
