import { useEffect, useLayoutEffect, useRef, useMemo } from "react"
import { useOutletContext, useParams } from "react-router-dom"
import { Helmet } from "react-helmet-async"
import gsap from "gsap"
import { Flip } from "gsap/Flip"
import { useTransition } from "../context/TransitionContext"
import { useLang } from "../context/LangContext"
import { catalogue } from "../data/catalogue"

gsap.registerPlugin(Flip)

export default function Catalogo() {
  const { activeColor, gridView, flipCaptureRef } = useOutletContext()
  const { transitionTo } = useTransition()
  const { lang, t } = useLang()
  // Present on /colecoes/:collection, absent on /catalogo
  const { collection } = useParams()
  const gridRef = useRef(null)
  const flipStateRef = useRef(null)

  // The grid only shows each item's first two photos; the rest belong to the
  // item page. Warm those on hover/touch so opening a piece still feels
  // instant, without the catalogue downloading the whole catalogue up front.
  const prefetched = useRef(new Set())

  const prefetchItem = (item) => {
    if (prefetched.current.has(item.id)) return
    prefetched.current.add(item.id)
    item.photos.slice(2).forEach(src => {
      if (src) {
        const img = new Image()
        img.src = src
      }
    })
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useLayoutEffect(() => {
    if (!gridRef.current) return
    const items = gridRef.current.querySelectorAll(".catalog-item")
    const ctx = gsap.context(() => {
      gsap.from(items, {
        opacity: 0,
        y: 40,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.04,
      })
    }, gridRef)
    return () => ctx.revert()
  }, [activeColor])

  useEffect(() => {
    flipCaptureRef.current = () => {
      if (gridRef.current) {
        flipStateRef.current = Flip.getState(gridRef.current.querySelectorAll(".catalog-item"))
      }
    }
    return () => { flipCaptureRef.current = null }
  }, [flipCaptureRef])

  useLayoutEffect(() => {
    if (!flipStateRef.current) return
    Flip.from(flipStateRef.current, {
      duration: 0.55,
      ease: "power2.inOut",
      absolute: true,
      stagger: 0.02,
    })
    flipStateRef.current = null
  }, [gridView])

  const shuffled = useMemo(() => [...catalogue].sort(() => Math.random() - 0.5), [])

  const filtered = shuffled.filter(item => {
    if (collection && item.collection !== collection) return false
    if (activeColor && item.color !== activeColor) return false
    return true
  })

  const pageTitle = collection
    ? `${t(`colecoes.${collection}.title`)} — Conceição`
    : t("catalogo.meta.title")

  return (
    <>
      <Helmet>
        <html lang={lang} />
        <title>{pageTitle}</title>
        <meta name="description" content={collection ? t(`colecoes.${collection}.desc`) : t("catalogo.meta.desc")} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:type" content="website" />
      </Helmet>

      <div className={`page-grid catalog-grid--${gridView}`} ref={gridRef}>
        {collection && (
          <div className="collection-header">
            <h1 className="collection-header__title">{t(`colecoes.${collection}.title`)}</h1>
            <p className="collection-header__desc" lang={lang}>{t(`colecoes.${collection}.desc`)}</p>
          </div>
        )}
        {filtered.map(item => (
          <div
            key={item.id}
            className={`catalog-item${item.unavailable ? " catalog-item--unavailable" : ""}`}
            // Pieces temporarily off sale show in the grid but don't open
            onClick={item.unavailable ? undefined : () => transitionTo(`/catalogo/${item.id}`)}
            onPointerEnter={item.unavailable ? undefined : () => prefetchItem(item)}
          >
            <img
              className="main-img"
              src={item.thumbs[0]}
              alt={item.id}
              loading="lazy"
              decoding="async"
            />
            {item.thumbs[1] && (
              <img
                className="hover-img"
                src={item.thumbs[1]}
                alt={item.id}
                loading="lazy"
                /* no async decode: the hover swap reveals it instantly, and an
                   undecoded bitmap paints white for a frame (see ornaments) */
              />
            )}
            {item.unavailable && (
              <span className="catalog-item__unavailable">{t("catalogo.indisponivel")}</span>
            )}
          </div>
        ))}

        {!collection && <div className="catalog-more">{t("catalogo.maisEmBreve")}</div>}
      </div>
    </>
  )
}
