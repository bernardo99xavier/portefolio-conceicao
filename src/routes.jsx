import App from "./App"
import Home from "./pages/Home"
import Catalogo from "./pages/Catalogo"
import CatalogoItem from "./pages/CatalogoItem"
import Colecoes from "./pages/Colecoes"
import Sobre from "./pages/Sobre"
import Legal from "./pages/Legal"
import Obrigado from "./pages/Obrigado"
import { catalogue } from "./data/catalogue"
import { COLLECTION_IDS } from "./data/collections"

export const routes = [
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: "catalogo", element: <Catalogo /> },
      {
        path: "catalogo/:id",
        element: <CatalogoItem />,
        getStaticPaths: () => catalogue.map(item => `/catalogo/${item.id}`),
      },
      { path: "colecoes", element: <Colecoes /> },
      {
        // One collection: the catalogue grid filtered to it (Catalogo reads the param)
        path: "colecoes/:collection",
        element: <Catalogo />,
        getStaticPaths: () => COLLECTION_IDS.map(c => `/colecoes/${c}`),
      },
      { path: "sobre", element: <Sobre /> },
      // Shop: the legal pages Stripe's checkout links to, and its return page
      { path: "termos", element: <Legal doc="termos" /> },
      { path: "privacidade", element: <Legal doc="privacidade" /> },
      { path: "obrigado", element: <Obrigado /> },
    ],
  },
]
