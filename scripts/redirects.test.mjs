import test from 'node:test'
import assert from 'node:assert/strict'
import { validateDestination } from './redirects.mjs'

test('accepts the Meesho store', () => {
  assert.equal(validateDestination('https://meesho.com/MAHIKAESHOP'), 'https://meesho.com/MAHIKAESHOP')
})
for (const bad of [
  'http://meesho.com/x', 'javascript:alert(1)', 'https://evil.com/x',
  'https://meesho.com.evil.io/x', 'https://user:pw@meesho.com/x', '', '[FLIPKART_STORE_URL]', null,
]) {
  test(`rejects ${bad}`, () => assert.equal(validateDestination(bad), null))
}

import { redirectPage, unavailablePage } from './redirects.mjs'
const rt = { apiBaseUrl: 'https://api.example.com/', companyCode: 'MHK', route: 'amazon' }

test('a redirect page asks the API and keeps the build-time address as the fallback', () => {
  const html = redirectPage('https://www.amazon.in/l/1', rt)
  assert.match(html, /https:\/\/api\.example\.com\/api\/v1\/public\/order-check\/marketplace-links\/MHK/)
  assert.match(html, /"https:\/\/www\.amazon\.in\/l\/1"/)                  // the fallback
  assert.doesNotMatch(html.replace(/<noscript>.*?<\/noscript>/s, ""), /<meta http-equiv="refresh"/)               // a plain meta refresh would skip the lookup
  assert.match(html, /<noscript><meta http-equiv="refresh"/)              // without JavaScript the fallback still works
  assert.match(html, /hosts\.indexOf\(x\.hostname\)/)                      // an address from the API must be an allowed https marketplace address
})

test('without an API set up a redirect page behaves as before and makes no request', () => {
  const html = redirectPage('https://www.amazon.in/l/1', { apiBaseUrl: '', companyCode: '', route: 'amazon' })
  assert.match(html, /<meta http-equiv="refresh"/)
  assert.doesNotMatch(html, /fetch\(/)
})

test('the coming-soon page shows its message at once without an API, and only after a miss with one', () => {
  assert.doesNotMatch(unavailablePage('Amazon'), /id="soon" hidden/)
  const live = unavailablePage('Amazon', rt)
  assert.match(live, /id="soon" hidden/)
  assert.match(live, /fetch\(/)
})
