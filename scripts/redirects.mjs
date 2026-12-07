// Marketplace redirect pages are generated at build time. Each page also asks the COMMERZA API (public marketplace-links, no sign-in) for the
// landing URL set on the seller account, so a change made in COMMERZA is live at once. config/marketplaces.json is the FALLBACK: it is used when
// the API cannot be reached, answers nothing for that marketplace, or answers an address that is not an allowed https marketplace address.
// To change the fallback: edit that file, run `npm run build`, upload dist/.
export const ALLOWED_HOSTS = [
  'meesho.com', 'www.meesho.com',
  'flipkart.com', 'www.flipkart.com', 'dl.flipkart.com',
  'amazon.in', 'www.amazon.in', 'amzn.in', 'amzn.to',
]

export const ROUTES = ['meesho', 'flipkart', 'amazon']

// Returns a normalised URL string, or null if the destination is not acceptable.
export function validateDestination(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null
  let u
  try { u = new URL(raw.trim()) } catch { return null }
  if (u.protocol !== 'https:') return null
  if (u.username || u.password) return null
  if (!ALLOWED_HOSTS.includes(u.hostname)) return null
  return u.toString()
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const STYLE = `body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff8f4;color:#5a3320;font-family:Georgia,serif;text-align:center;padding:24px}
a{color:#b4545f}img{width:140px;height:auto}`

// The small script both pages run: ask the API, accept only an allowed https address, otherwise keep what the page already does.
// runtime = { apiBaseUrl, companyCode, route } (route: meesho | flipkart | amazon). Without it (or while the API is not set up) no request is made.
function runtimeScript(runtime, fallbackUrl) {
  if (!runtime || !runtime.apiBaseUrl || !runtime.companyCode) return fallbackUrl ? `<script>location.replace(${JSON.stringify(fallbackUrl)})</script>` : ""
  const api = `${runtime.apiBaseUrl.replace(/\/+$/, "")}/api/v1/public/order-check/marketplace-links/${encodeURIComponent(runtime.companyCode)}`
  return `<script>(function(){var fb=${JSON.stringify(fallbackUrl || null)},hosts=${JSON.stringify(ALLOWED_HOSTS)},route=${JSON.stringify(runtime.route)};
function ok(u){try{var x=new URL(u);return x.protocol==="https:"&&!x.username&&!x.password&&hosts.indexOf(x.hostname)>-1}catch(e){return false}}
function go(u){location.replace(u)}
var done=false;function fallback(){if(done)return;done=true;if(fb)go(fb);else{var e=document.getElementById("soon");if(e)e.hidden=false}}
var ctl=new AbortController(),t=setTimeout(function(){ctl.abort()},3000);
fetch(${JSON.stringify(api)},{signal:ctl.signal,credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store"}).then(function(r){return r.json()}).then(function(b){
clearTimeout(t);var l=(b&&b.data)||[],m=null;for(var i=0;i<l.length;i++){if(String(l[i].code||"").toLowerCase()===route||String(l[i].name||"").toLowerCase()===route){m=l[i];break}}
if(m&&ok(m.landingUrl)){done=true;go(m.landingUrl)}else fallback()}).catch(function(){clearTimeout(t);fallback()})})()</script>`
}

export function redirectPage(url, runtime) {
  const safe = esc(url)
  const live = runtime && runtime.apiBaseUrl && runtime.companyCode
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Redirecting – MAHIKA</title><meta name="robots" content="noindex">${live ? `<noscript><meta http-equiv="refresh" content="0;url=${safe}"></noscript>` : `<meta http-equiv="refresh" content="0;url=${safe}">`}
<link rel="canonical" href="${safe}"><style>${STYLE}</style></head><body><main>
<img src="/assets/logo-stacked-480.webp" alt="MAHIKA"><p>Taking you to our store…</p>
<p><a href="${safe}">Continue</a></p></main>
${runtimeScript(runtime, url)}</body></html>`
}

export function unavailablePage(name, runtime) {
  const live = runtime && runtime.apiBaseUrl && runtime.companyCode
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MAHIKA</title><meta name="robots" content="noindex"><style>${STYLE}</style></head><body><main>
<img src="/assets/logo-stacked-480.webp" alt="MAHIKA"><div id="soon"${live ? " hidden" : ""}><h1>Coming soon</h1>
<p>Our ${esc(name)} store link isn’t available just yet.</p><p><a href="/">Visit MAHIKA</a></p></div></main>${live ? runtimeScript(runtime, null) : ""}</body></html>`
}

export function notFoundPage() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found – MAHIKA</title><meta name="robots" content="noindex"><style>${STYLE}</style></head><body><main>
<img src="/assets/logo-stacked-480.webp" alt="MAHIKA"><h1>Page not found</h1><p><a href="/">Back to MAHIKA</a></p></main></body></html>`
}
