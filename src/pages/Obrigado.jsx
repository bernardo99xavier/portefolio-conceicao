import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { Helmet } from "react-helmet-async"
import { useLang } from "../context/LangContext"
import { useTransition } from "../context/TransitionContext"
import { CONTACT } from "../data/contact"
import LegalLinks from "../components/LegalLinks"

// Where Stripe's checkout returns the customer after paying
export default function Obrigado() {
  const { lang, setLang, t } = useLang()
  const { transitionTo } = useTransition()
  const location = useLocation()

  // The site keeps no language between visits, so the "Comprar" link carries
  // it as utm_content and Stripe adds it back to this redirect
  useEffect(() => {
    const fromCheckout = new URLSearchParams(location.search).get("utm_content")
    if (fromCheckout === "pt" || fromCheckout === "en") setLang(fromCheckout)
  }, [location.search, setLang])

  return (
    <>
      <Helmet>
        <html lang={lang} />
        <title>{t("obrigado.meta.title")}</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="page-grid">
        <article className="text-page">
          <h1 className="text-page__title">{t("obrigado.title")}</h1>
          {t("obrigado.paragraphs").map((paragraph, i) => <p key={i}>{paragraph}</p>)}
          <p>
            {t("obrigado.duvidas")} <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </p>
          <p>
            <a href="/catalogo" onClick={(e) => { e.preventDefault(); transitionTo("/catalogo") }}>
              {t("obrigado.catalogo")}
            </a>
          </p>

          <LegalLinks />
        </article>
      </div>
    </>
  )
}
