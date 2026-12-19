// .js extensions so scripts/stripe-links.mjs can import this file in Node
import { CONTACT } from "./contact.js"

// The seller, as named on the terms and privacy pages. Values in [brackets] or
// null are still to be filled in, and npm run links refuses to make live links
// while any is left.
export const SELLER = {
  name: "Maria da Conceição Gomes Fernandes",
  nif: "178452262",
  address: "Rua do Cai Água, n.º 345, Mosteiró, 4520-413 Santa Maria da Feira, Portugal",
  email: CONTACT.email,
  // Working days to post a piece after payment (confirm with her)
  dispatchDays: 5,
  // Consumer dispute resolution body. CNIACC covers the whole country; if her
  // municipality has a regional arbitration centre, that one goes here instead.
  ral: {
    name: "CNIACC — Centro Nacional de Informação e Arbitragem de Conflitos de Consumo",
    url: "https://www.cniacc.pt",
  },
}

// Shipping prices per order, as listed on the terms page. They must match the
// shipping rates in the Stripe dashboard: npm run links checks.
export const SHIPPING = [
  { pt: "Portugal continental", en: "Mainland Portugal", price: 16 },
  { pt: "Açores e Madeira", en: "Azores and Madeira", price: 20 },
  {
    pt: "Espanha, França, Alemanha, Itália, Bélgica, Países Baixos, Luxemburgo e Áustria",
    en: "Spain, France, Germany, Italy, Belgium, the Netherlands, Luxembourg and Austria",
    price: 40,
  },
  { pt: "Restantes países da União Europeia", en: "Other European Union countries", price: 47 },
]
