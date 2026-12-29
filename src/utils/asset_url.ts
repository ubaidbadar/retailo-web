import apiOrigin from '../constants/api_origin';

/** A saved picture's full address: the server keeps "/uploads/…", which is not always on this page's own address. */
export default function assetUrl(src: string | undefined) {
  return src?.startsWith('/uploads/') ? apiOrigin + src : src;
}
