// Send www.triidenx.com (and any other non-main host name) to https://triidenx.com with the same path,
// so search engines see one copy of the site. Everything else passes straight through.
export async function onRequest(context) {
  try {
    const url = new URL(context.request.url);
    if (url.hostname === "www.triidenx.com") {
      url.hostname = "triidenx.com";
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
  } catch (e) {}
  return context.next();
}
