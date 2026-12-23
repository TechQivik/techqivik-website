/* Company details, edited in the admin panel under Site details. Live bindings, set by applyContent(). */
export let SITE_URL, EMAIL, WHATSAPP_NUMBER, WHATSAPP_MESSAGE, INSTAGRAM, INSTAGRAM_HANDLE, LOCATION, PHONE;

export function setSite(s) {
  SITE_URL = s.siteUrl; EMAIL = s.email; PHONE = s.phone;
  WHATSAPP_NUMBER = s.whatsapp || ''; WHATSAPP_MESSAGE = s.whatsappMessage;
  INSTAGRAM = s.instagram; INSTAGRAM_HANDLE = s.instagramHandle; LOCATION = s.location;
}
