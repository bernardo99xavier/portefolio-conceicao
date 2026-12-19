// Syncs the pieces for sale with Stripe: one Payment Link per piece, limited to
// a single payment, so the site can stay static. Writes src/data/paymentLinks.js,
// which the "Comprar" button reads.
//
// Run after updating the spreadsheet (npm run items) or the shipping rates in
// the Stripe dashboard: npm run links   (npm run links -- --dry-run only prints
// what it would do)
//
// The key is STRIPE_KEY in .env.local, which git ignores: a restricted key with
// write access to Products, Prices and Payment Links and read access to
// Shipping Rates. A test key (rk_test_) makes test links, a live key the real ones.
//
// For each piece with photos and a price that isn't sold:
// - no link yet: creates its product, price and link;
// - price changed: creates a new price and link, then deactivates the old link;
// - shipping rates or link settings changed: updates the link in place (same URL).
// Links of pieces no longer for sale are deactivated. A piece sold online keeps
// its used-up link and gets no new one until the spreadsheet marks it "vendida";
// if it's later unmarked (e.g. the bag was returned), it gets a fresh link.
// Until it's marked, each run lists the sale with the destination and the
// shipping rate paid, flagging a rate that doesn't match the address.
//
// The key also needs read access to Checkout Sessions, for that check.
import fs from "node:fs"
import crypto from "node:crypto"
import sharp from "sharp"
import { ITEM_INFO } from "../src/data/itemInfo.js"
import { TRANSLATIONS } from "../src/data/translations.js"
import { nameOf } from "../src/data/itemDisplay.js"
import { SELLER, SHIPPING } from "../src/data/shop.js"
import { UNAVAILABLE } from "../src/data/unavailable.js"

const SITE = "https://conceicaofernandes.com"
const OUT = "src/data/paymentLinks.js"
const PHOTOS = "src/assets/img/catalogue"
// Stripe shows product photos from a public URL, and the site's own images have
// hashed names, so each piece's first photo is also published as public/stripe/<id>.jpg
const IMAGES = "public/stripe"
const API_VERSION = "2026-10-28.endive"
const DRY_RUN = process.argv.includes("--dry-run")

// Portugal and the other 26 EU countries
const COUNTRIES = [
  "PT", "AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR", "HR",
  "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "RO", "SE", "SI", "SK",
]

// Which shipping rate an address should pay (CTT's international zones split
// the EU in two). In Portugal, a postal code starting with 9 is the islands.
const EU_ZONE1 = ["AT", "BE", "DE", "ES", "FR", "IT", "LU", "NL"]
const zoneOfAddress = ({ country, postal_code }) =>
  country === "PT" ? (postal_code?.startsWith("9") ? "islands" : "mainland")
  : EU_ZONE1.includes(country) ? "eu1"
  : "eu2"
// ...and which zone each rate covers, recognised by its name in the dashboard
const zoneOfRate = name =>
  /açores|madeira/i.test(name) ? "islands"
  : /continental/i.test(name) ? "mainland"
  : /^EU:/.test(name) ? "eu1"
  : /outros países da UE/i.test(name) ? "eu2"
  : null

// Stripe doesn't translate custom text, so it's bilingual
const TEXT = {
  sold: "Esta peça já foi vendida. Obrigada pelo interesse! / This piece has already been sold. Thank you for your interest!",
  paused: "Esta peça está temporariamente indisponível. / This piece is temporarily unavailable.",
  unavailable: id =>
    `Este link já não está ativo. Veja a peça em ${SITE}/catalogo/${id} / This link is no longer active. See the piece at ${SITE}/catalogo/${id}`,
  shipping: "Escolha a tarifa de envio do país da morada. / Choose the shipping rate for your country.",
  terms: `Li e aceito os [Termos e Condições](${SITE}/termos), incluindo a política de devoluções. / I have read and accept the [Terms and Conditions](${SITE}/termos), including the returns policy.`,
}

try {
  process.loadEnvFile(".env.local")
} catch {
  // no .env.local: the check below explains what's missing
}
const KEY = process.env.STRIPE_KEY
if (!KEY) throw new Error("STRIPE_KEY is missing: add the line STRIPE_KEY=rk_... to .env.local")
const MODE = /^[rs]k_live_/.test(KEY) ? "live" : "test"

// Live links send customers to the terms page, which names the seller
const unfilled = Object.keys(SELLER).filter(k =>
  SELLER[k] == null || (typeof SELLER[k] === "string" && SELLER[k].startsWith("[")))
if (MODE === "live" && unfilled.length) {
  throw new Error(`Fill in ${unfilled.join(", ")} in src/data/shop.js before making live links`)
}

// --- Stripe API ---

// Stripe's form encoding: nested objects and arrays become a[b][0][c]=value
function encode(params, prefix, out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue
    const key = prefix ? `${prefix}[${k}]` : k
    if (v !== null && typeof v === "object") encode(v, key, out)
    else out.append(key, v ?? "")
  }
  return out
}

async function api(method, path, params = {}) {
  const query = encode(params)
  const res = await fetch(`https://api.stripe.com/v1/${path}${method === "GET" ? `?${query}` : ""}`, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, "Stripe-Version": API_VERSION },
    body: method === "GET" ? undefined : query,
  })
  const json = await res.json()
  if (!res.ok) throw new Error(`Stripe ${method} /${path}: ${json.error?.message ?? res.status}`)
  return json
}

async function listAll(path, params = {}) {
  const all = []
  for (let after; ;) {
    const page = await api("GET", path, { ...params, limit: 100, starting_after: after })
    all.push(...page.data)
    if (!page.has_more) return all
    after = page.data.at(-1).id
  }
}

// Every change goes through here, so --dry-run only prints the plan
async function write(what, path, params) {
  console.log(`  ${what}`)
  return DRY_RUN ? { id: "(dry-run)", url: "(dry-run)" } : api("POST", path, params)
}

// --- what's for sale ---

// Photos are <color>_<code>_<n>.webp; keep the lowest n of each piece
const firstPhoto = {}
for (const file of fs.readdirSync(PHOTOS).filter(f => f.endsWith(".webp"))) {
  const [color, code, n] = file.replace(".webp", "").split("_")
  const id = `${color}_${code}`
  if (!firstPhoto[id] || Number(n) < firstPhoto[id].n) firstPhoto[id] = { file, n: Number(n) }
}

const t = key => TRANSLATIONS[key]?.pt ?? key
const forSale = Object.entries(ITEM_INFO)
  .filter(([id, info]) => firstPhoto[id] && !info.sold && info.price != null && !UNAVAILABLE.includes(id))
  .map(([id, info]) => {
    const [color, code] = id.split("_")
    return { id, info, name: nameOf({ color, code }, info, t), amount: Math.round(info.price * 100) }
  })

// Checkout shows it as a small thumbnail, hence the modest size
if (!DRY_RUN) {
  fs.mkdirSync(IMAGES, { recursive: true })
  for (const { id } of forSale) {
    const file = `${IMAGES}/${id}.jpg`
    if (fs.existsSync(file)) continue
    await sharp(`${PHOTOS}/${firstPhoto[id].file}`)
      .resize({ width: 600, withoutEnlargement: true })
      .jpeg({ quality: 78 })
      .toFile(file)
  }
}
const imageUrl = id => `${SITE}/stripe/${id}.jpg`

// --- shipping rates ---

console.log(`Stripe ${MODE.toUpperCase()} mode${DRY_RUN ? " (dry run: nothing is changed)" : ""}`)

const euros = cents => `${(cents / 100).toFixed(2)} €`

// Archived rates are kept too, to name the rate of an older sale
const allRates = await listAll("shipping_rates")
const rateById = Object.fromEntries(allRates.map(r => [r.id, r]))
// Most expensive first: Stripe pre-selects the first rate, so a customer who
// doesn't change it overpays (refundable) rather than underpays
const rates = allRates
  .filter(r => r.active && r.type === "fixed_amount" && r.fixed_amount.currency === "eur")
  .sort((a, b) => b.fixed_amount.amount - a.fixed_amount.amount)
if (!rates.length) throw new Error("No active shipping rates in EUR: create them in the Stripe dashboard first")
if (rates.length > 5) throw new Error(`${rates.length} active shipping rates, but a link takes at most 5: archive the unused ones`)
console.log("Shipping rates, in checkout order:")
for (const r of rates) {
  const unknown = zoneOfRate(r.display_name) ? "" : "  (name not recognised: sales with it can't be checked)"
  console.log(`  ${euros(r.fixed_amount.amount)} ${r.display_name}${unknown}`)
}

// The terms page lists the shipping prices, so they must be what Stripe charges
const listed = SHIPPING.map(s => s.price * 100).sort((a, b) => b - a).join()
if (listed !== rates.map(r => r.fixed_amount.amount).join()) {
  const msg = "The shipping prices on the terms page (SHIPPING in src/data/shop.js) don't match these rates"
  if (MODE === "live") throw new Error(msg)
  console.warn(`  ! ${msg}`)
}

// Address and shipping rate of each online sale through this link, flagging a
// rate that doesn't match the address (Stripe lets the customer pick any)
async function shippingCheck(link) {
  const sessions = await listAll("checkout/sessions", { payment_link: link.id, status: "complete" })
  return sessions.map(s => {
    const address = s.collected_information?.shipping_details?.address
    const paid = s.shipping_cost
    const rate = rateById[paid?.shipping_rate]
    if (!address || !rate) return "couldn't read the address or shipping rate: check them in the dashboard"
    const sale = `${`${address.country} ${address.postal_code ?? ""}`.trim()}, paid "${rate.display_name}" (${euros(paid.amount_total)})`
    const zone = zoneOfAddress(address)
    if (zoneOfRate(rate.display_name) === zone) return `${sale}: ok`
    const expected = rates.find(r => zoneOfRate(r.display_name) === zone)
    if (!expected) return `${sale}: ! can't tell the right rate, check it`
    const diff = expected.fixed_amount.amount - paid.amount_total
    const fix = diff > 0 ? `ask the customer for ${euros(diff)}` : diff < 0 ? `refund ${euros(-diff)}` : "same price"
    return `${sale}: ! WRONG RATE, should be "${expected.display_name}" (${euros(expected.fixed_amount.amount)}): ${fix}`
  })
}

// --- links ---

// Stripe refuses terms consent until the account has a terms URL (Settings →
// Public details), which a sandbox can't set: test links are made without it.
// Live links always need it.
let withTerms = true
async function termsFallback(run) {
  try {
    return await run()
  } catch (err) {
    if (!withTerms || MODE === "live" || !/terms of service/i.test(err.message)) throw err
    withTerms = false
    console.warn(`  ! ${err.message}\n  ! Carrying on without the terms checkbox`)
    return run()
  }
}

// Link settings Stripe lets us update in place; their fingerprint is kept in
// the link's metadata to spot changes
function settingsOf(piece) {
  return {
    after_completion: { type: "redirect", redirect: { url: `${SITE}/obrigado` } },
    inactive_message: TEXT.sold,
    phone_number_collection: { enabled: true },
    shipping_address_collection: { allowed_countries: COUNTRIES },
    shipping_options: rates.map(r => ({ shipping_rate: r.id })),
    custom_text: {
      shipping_address: { message: TEXT.shipping },
      ...(withTerms && { terms_of_service_acceptance: { message: TEXT.terms } }),
    },
    ...(withTerms && { consent_collection: { terms_of_service: "required" } }),
    payment_intent_data: { description: `${piece.name} (${piece.id})`, metadata: { item: piece.id } },
    submit_type: "pay",
  }
}
const fingerprint = settings => crypto.createHash("sha1").update(JSON.stringify(settings)).digest("hex").slice(0, 12)

async function createLink(piece, productId) {
  if (!productId) {
    const product = await write(`create product "${piece.name}"`, "products", {
      name: piece.name,
      description: `Ref. ${piece.id}${piece.info.size ? ` · ${piece.info.size}` : ""}`,
      images: [imageUrl(piece.id)],
      metadata: { item: piece.id },
    })
    productId = product.id
  }
  const price = await write(`create price ${piece.info.price} €`, "prices", {
    product: productId,
    currency: "eur",
    unit_amount: piece.amount,
  })
  return termsFallback(() => {
    const settings = settingsOf(piece)
    return write("create link", "payment_links", {
      line_items: [{ price: price.id, quantity: 1 }],
      restrictions: { completed_sessions: { limit: 1 } },
      ...settings,
      metadata: { item: piece.id, product: productId, amount: piece.amount, settings: fingerprint(settings) },
    })
  })
}

const updateLink = (link, piece) =>
  termsFallback(async () => {
    const settings = settingsOf(piece)
    await write("update link settings", `payment_links/${link.id}`, {
      ...settings,
      metadata: { settings: fingerprint(settings) },
    })
    return link
  })

const deactivate = (link, message) =>
  write(`deactivate ${link.url}`, `payment_links/${link.id}`, { active: false, inactive_message: message })

const links = (await listAll("payment_links")).filter(l => l.metadata.item)
const linksOf = id => links.filter(l => l.metadata.item === id)
// A sale the spreadsheet doesn't know about yet; marked "handled" once it does
const unhandledSale = l => l.restrictions?.completed_sessions?.count > 0 && l.metadata.handled !== "1"

const result = {}
const soldOnline = []
const count = { created: 0, updated: 0, deactivated: 0 }

for (const piece of forSale) {
  const mine = linksOf(piece.id)
  if (mine.some(unhandledSale)) {
    const checks = []
    for (const l of mine.filter(unhandledSale)) checks.push(...(await shippingCheck(l)))
    soldOnline.push({ id: piece.id, checks })
    // Normally Stripe already closed the link that sold; this catches any other
    for (const l of mine.filter(l => l.active)) {
      console.log(piece.id)
      await deactivate(l, TEXT.sold)
      count.deactivated++
    }
    continue
  }

  let link = mine.find(l => l.active && l.metadata.amount === String(piece.amount))
  const stale = mine.filter(l => l.active && l !== link)
  if (!link) {
    console.log(`${piece.id} "${piece.name}" ${piece.info.price} €`)
    link = await createLink(piece, mine[0]?.metadata.product)
    count.created++
  } else if (link.metadata.settings !== fingerprint(settingsOf(piece))) {
    console.log(piece.id)
    link = await updateLink(link, piece)
    count.updated++
  }
  // Only after the new link exists, so a failed run never leaves a piece without one
  for (const l of stale) {
    await deactivate(l, TEXT.unavailable(piece.id))
    count.deactivated++
  }
  result[piece.id] = link.url
}

// Pieces no longer for sale: sold at a fair, temporarily off sale (see
// src/data/unavailable.js), price removed, photos removed
const forSaleIds = new Set(forSale.map(p => p.id))
for (const l of links.filter(l => !forSaleIds.has(l.metadata.item))) {
  const sold = ITEM_INFO[l.metadata.item]?.sold
  if (l.active) {
    console.log(l.metadata.item)
    const message = sold ? TEXT.sold
      : UNAVAILABLE.includes(l.metadata.item) ? TEXT.paused
      : TEXT.unavailable(l.metadata.item)
    await deactivate(l, message)
    count.deactivated++
  }
  if (sold && unhandledSale(l)) {
    console.log(l.metadata.item)
    await write("mark the online sale as handled", `payment_links/${l.id}`, { metadata: { handled: "1" } })
  }
}

// --- output ---

if (!DRY_RUN) {
  fs.writeFileSync(
    OUT,
    `// AUTO-GENERATED by scripts/stripe-links.mjs (npm run links) — the Stripe
// Payment Link of each piece for sale, opened by the "Comprar" button.
// Regenerate rather than hand-editing. "test" links only take Stripe's test
// cards, so never publish the site with them.
export const PAYMENT_MODE = ${JSON.stringify(MODE)}
export const PAYMENT_LINKS = {
${Object.entries(result).map(([id, url]) => `  ${id}: ${JSON.stringify(url)},`).join("\n")}
}
`,
  )
}

console.log(
  `\n${forSale.length - soldOnline.length} pieces with a link: ${count.created} created, ${count.updated} updated, ` +
    `${count.deactivated} old links deactivated${DRY_RUN ? " (dry run)" : ` → ${OUT}`}`,
)
if (soldOnline.length) {
  console.log("\nSold online, not yet marked in the spreadsheet (check the shipping before posting):")
  for (const { id, checks } of soldOnline) for (const check of checks) console.log(`  ${id} — ${check}`)
  console.log('Mark them "vendida" in src/assets/list.xlsx, then run npm run items and npm run links')
}
if (MODE === "test") console.log("\nTEST links: they only take Stripe's test cards. Don't publish the site with them.")
