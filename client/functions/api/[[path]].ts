// Pages Function: forwards every /api/* request to the API Worker so the
// browser sees same-origin calls. Cookies become first-party (set on
// garage-platform.pages.dev), so Safari / Firefox / Brave don't block them.

const WORKER_HOST = "garage-platform-api.ali-hassan-salman-2000.workers.dev";

export const onRequest: PagesFunction = async ({ request }) => {
  const url = new URL(request.url);
  const target = `https://${WORKER_HOST}${url.pathname}${url.search}`;

  const method = request.method;
  const headers = new Headers(request.headers);
  headers.delete("host");

  const proxied = new Request(target, {
    method,
    headers,
    body: method === "GET" || method === "HEAD" ? undefined : request.body,
    redirect: "manual",
  });

  const response = await fetch(proxied);
  return new Response(response.body, response);
};
