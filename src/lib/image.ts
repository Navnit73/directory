/** Inserts a delivery transformation, e.g. cld(url, "w_96,h_96,c_fill"). Non-Cloudinary URLs pass through. */
export function cld(url: string, transform: string): string {
  const i = url.indexOf("/image/upload/");
  if (i === -1) return url;
  const at = i + "/image/upload/".length;
  return `${url.slice(0, at)}${transform},f_auto,q_auto/${url.slice(at)}`;
}
