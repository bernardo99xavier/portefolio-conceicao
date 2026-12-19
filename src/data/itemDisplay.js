// .js extension so scripts/stripe-links.mjs can import this file in Node
import { ITEM_INFO } from "./itemInfo.js"

// Human-facing details for a catalogue item page: name, price, size, spec
// bullets and prose. Data (collection/price/size/sold) comes from the
// spreadsheet via ITEM_INFO; copy is translated through the `t` helper.

// Number from a code like "M001" -> 1
const numberOf = code => parseInt(code.replace(/\D/g, ""), 10)

// Piece name: "Collection Colour N" (e.g. "Nervuras Preta 1"). Colour is the
// feminine form (agrees with "mala"); English has no gender so it reuses the
// base label. Falls back to "Mala Colour N" for pieces with no collection.
// Also names the Stripe products (scripts/stripe-links.mjs).
export function nameOf(item, info, t) {
  const colour = t(`colorf.${item.color}`)
  const n = numberOf(item.code)
  const lead = info.collection ? t(`colecoes.${info.collection}.title`) : t("item.type.mala")
  return `${lead} ${colour} ${n}`
}

function bodyOf(color, size, t) {
  const bullets = [
    t("item.spec.unica"),
    t("item.spec.couro"),
    `${t("item.spec.cor")}: ${t(`colorf.${color}`)}`,
  ]
  if (size) bullets.push(`${t("item.spec.tamanho")}: ${size}`)
  bullets.push(t("item.spec.acabamento"))

  return {
    bullets,
    description: t("item.description", { type: t("item.type.mala") }),
  }
}

// Non-sold items with full data, used to fill in blurred detail for sold pieces.
const fillerIds = Object.keys(ITEM_INFO).filter(
  id => !ITEM_INFO[id].sold && ITEM_INFO[id].price != null && ITEM_INFO[id].size,
)

// Stable per-id pick so a sold page always borrows the same filler across builds.
const hash = str => {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0
  return h
}

export function getItemDetails(item, t) {
  const info = ITEM_INFO[item.id] || {}
  const title = nameOf(item, info, t)
  const base = { title, reference: item.id, collection: info.collection ?? null }

  if (info.sold) {
    // No real details for sold pieces — borrow another item's copy, to be blurred.
    const fillerId = fillerIds[hash(item.id) % fillerIds.length]
    const fInfo = ITEM_INFO[fillerId]
    const fColor = fillerId.split("_")[0]
    return { ...base, sold: true, price: fInfo.price, size: fInfo.size, ...bodyOf(fColor, fInfo.size, t) }
  }

  return { ...base, sold: false, price: info.price ?? null, size: info.size ?? null, ...bodyOf(item.color, info.size, t) }
}
