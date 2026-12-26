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

// These pages are plain HTML, outside the React build, so they carry the brand theme here (same values as src/styles/tokens.css).
const GREEN = '#17352D', CREAM = '#F4F0E7', GOLD = '#C4A36A'
const HEAD = `<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><meta name="theme-color" content="${GREEN}">
<link href="https://fonts.googleapis.com/css2?family=Lora:wght@400&family=Source+Sans+3:wght@400;600&display=swap" rel="stylesheet">`
const STYLE = `body{margin:0;min-height:100vh;display:grid;place-items:center;background:${CREAM};color:${GREEN};font:18px/1.55 'Source Sans 3','Segoe UI',sans-serif;text-align:center;padding:24px;box-sizing:border-box}
h1{font:400 34px/1.12 Lora,Georgia,serif}a{display:inline-flex;align-items:center;min-height:44px;color:${GREEN};font-weight:600;text-underline-offset:5px}
a:focus-visible{outline:3px solid ${GOLD};outline-offset:3px}img{display:block;width:260px;max-width:100%;height:auto;margin:0 auto 24px}`
const LOGO = '<img src="/assets/brand/full-green.svg" alt="MAHIKA. Made with Love. Chosen with Trust." width="260" height="214">'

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
<link rel="canonical" href="${safe}">${HEAD}<style>${STYLE}</style></head><body><main>
${LOGO}<p>Taking you to our store…</p>
<p><a href="${safe}">Continue</a></p></main>
${runtimeScript(runtime, url)}</body></html>`
}

export function unavailablePage(name, runtime) {
  const live = runtime && runtime.apiBaseUrl && runtime.companyCode
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MAHIKA</title><meta name="robots" content="noindex">${HEAD}<style>${STYLE}</style></head><body><main>
${LOGO}<div id="soon"${live ? " hidden" : ""}><h1>Coming soon</h1>
<p>Our ${esc(name)} store link isn’t available just yet.</p><p><a href="/">Visit MAHIKA</a></p></div></main>${live ? runtimeScript(runtime, null) : ""}</body></html>`
}

export function notFoundPage() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found – MAHIKA</title><meta name="robots" content="noindex">${HEAD}<style>${STYLE}</style></head><body><main>
${LOGO}<h1>Page not found</h1><p><a href="/">Back to MAHIKA</a></p></main></body></html>`
}
