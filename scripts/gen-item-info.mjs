// Regenerates src/data/itemInfo.js from the spreadsheet src/assets/list.xlsx
// (sheet "ITEMS"): collection, price, size and sold status of every piece.
//
// Run after changing the spreadsheet: npm run items
//
// Reads the .xlsx directly (it's a zip of XML files), so it needs no extra
// dependencies. Only rows whose first cell is an item id (e.g. "azul_M001") are
// used, so the colour header rows and the totals at the bottom are skipped.
// Columns are found by their header text, so they can be reordered.
import fs from "node:fs"
import zlib from "node:zlib"
import { COLLECTION_IDS } from "../src/data/collections.js"

const XLSX = "src/assets/list.xlsx"
const SHEET = "ITEMS"
const OUT = "src/data/itemInfo.js"
const PHOTOS = "src/assets/img/catalogue"

// Every file in the zip, as name -> text
function unzip(path) {
  const buf = fs.readFileSync(path)
  let eocd = buf.length - 22
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--
  if (eocd < 0) throw new Error(`${path} is not a valid .xlsx file`)
  const files = {}
  let p = buf.readUInt32LE(eocd + 16)
  for (let n = buf.readUInt16LE(eocd + 10); n > 0; n--) {
    const method = buf.readUInt16LE(p + 10)
    const size = buf.readUInt32LE(p + 20)
    const nameLen = buf.readUInt16LE(p + 28)
    const local = buf.readUInt32LE(p + 42)
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen)
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28)
    const raw = buf.subarray(start, start + size)
    files[name] = (method === 0 ? raw : zlib.inflateRawSync(raw)).toString("utf8")
    p += 46 + nameLen + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32)
  }
  return files
}

const decode = s =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&")
const attr = (tag, name) => {
  const v = new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1]
  return v === undefined ? undefined : decode(v)
}
const textOf = xml => decode([...xml.matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map(m => m[1]).join(""))
const colIndex = letters => [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1

// The named sheet as an array of rows, each an array of cell values by column
function readSheet(files, sheetName) {
  const shared = [...(files["xl/sharedStrings.xml"] ?? "").matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => textOf(m[1]))
  const sheetTag = files["xl/workbook.xml"].match(/<sheet [^>]*>/g).find(tag => attr(tag, "name") === sheetName)
  if (!sheetTag) throw new Error(`Sheet "${sheetName}" not found in ${XLSX}`)
  const relTag = files["xl/_rels/workbook.xml.rels"].match(/<Relationship [^>]*>/g)
    .find(tag => attr(tag, "Id") === attr(sheetTag, "r:id"))
  const target = attr(relTag, "Target")
  const xml = files[target.startsWith("/") ? target.slice(1) : `xl/${target}`]

  const rows = []
  for (const [, rowAttrs, rowBody = ""] of xml.matchAll(/<row ([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const row = []
    for (const [, cellAttrs, body = ""] of rowBody.matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const type = attr(` ${cellAttrs}`, "t")
      const v = /<v>([^<]*)<\/v>/.exec(body)?.[1]
      const value =
        type === "inlineStr" ? textOf(body)
        : v === undefined ? null
        : type === "s" ? shared[Number(v)]
        : type === "str" || type === "e" ? decode(v)
        : type === "b" ? v === "1"
        : Number(v)
      row[colIndex(/[A-Z]+/.exec(attr(` ${cellAttrs}`, "r"))[0])] = value
    }
    rows[Number(attr(` ${rowAttrs}`, "r")) - 1] = row
  }
  return rows
}

// --- spreadsheet -> item info ---

const rows = readSheet(unzip(XLSX), SHEET)
const header = (rows[0] ?? []).map(v => String(v ?? "").trim().toUpperCase())
const column = prefix => {
  const i = header.findIndex(h => h.startsWith(prefix))
  if (i < 0) throw new Error(`No column starting with "${prefix}" in the header row of sheet ${SHEET}`)
  return i
}
const COL = {
  id: column("ITEMS"),
  collection: column("COLEÇÃO"),
  price: column("PREÇO"),
  size: column("TAMANHO"),
  status: column("PRIORIDADE"),
}

// "X" or an empty cell means "no value"
const isBlank = v => v == null || ["", "X"].includes(String(v).trim().toUpperCase())

const info = {}
rows.forEach((row = [], r) => {
  const id = String(row[COL.id] ?? "").trim()
  if (!/^[a-z]+_[A-Z]\d+$/.test(id)) return // colour headers, totals, blank rows
  const where = `row ${r + 1} (${id})`
  if (info[id]) throw new Error(`${where}: item listed twice`)

  const rawCollection = row[COL.collection]
  const collection = isBlank(rawCollection) ? null : String(rawCollection).trim().toLowerCase()
  if (collection && !COLLECTION_IDS.includes(collection)) {
    throw new Error(`${where}: unknown collection "${rawCollection}" (known: ${COLLECTION_IDS.join(", ")})`)
  }

  if (String(row[COL.status] ?? "").trim().toLowerCase() === "vendida") {
    info[id] = { collection, sold: true }
    return
  }

  const rawPrice = row[COL.price]
  const price = isBlank(rawPrice) ? null : Number(String(rawPrice).trim())
  if (Number.isNaN(price)) throw new Error(`${where}: price "${rawPrice}" is not a number`)

  // Sizes are "ALT x LARG"; also accepts typos like "35cm c 65cm"
  const rawSize = row[COL.size]
  const sizeMatch = /^(\d+)\s*cm\s*[xc×*]\s*(\d+)\s*cm$/i.exec(String(rawSize ?? "").trim())
  const size = isBlank(rawSize) ? null : sizeMatch ? `${sizeMatch[1]}cm x ${sizeMatch[2]}cm` : String(rawSize).trim()

  info[id] = { collection, price, size }
})

const fields = obj => Object.entries(obj).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ")
fs.writeFileSync(
  OUT,
  `// AUTO-GENERATED from src/assets/list.xlsx by scripts/gen-item-info.mjs (npm run items)
// — collection, price (EUR), size (Alt x Larg), sold status. collection is null for
// items not in any collection. Regenerate rather than hand-editing.
export const ITEM_INFO = {
${Object.entries(info).map(([id, v]) => `  ${id}: { ${fields(v)} },`).join("\n")}
}
`,
)

const ids = Object.keys(info)
const sold = ids.filter(id => info[id].sold).length
console.log(`${OUT}: ${ids.length} items (${sold} sold, ${ids.length - sold} for sale)`)

// The catalogue is built from the photos, so flag pieces that are only on one side
const photoIds = new Set(
  fs.readdirSync(PHOTOS).filter(f => f.endsWith(".webp")).map(f => f.split("_").slice(0, 2).join("_")),
)
const noPhotos = ids.filter(id => !photoIds.has(id))
const notInSheet = [...photoIds].filter(id => !info[id])
if (noPhotos.length) console.log(`${noPhotos.length} items have no photos yet, so aren't on the site`)
if (notInSheet.length) console.log(`Photos but not in the spreadsheet (shown with no details): ${notInSheet.join(", ")}`)
