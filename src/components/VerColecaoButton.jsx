import { useState, useRef, useEffect } from "react"
import { useLang } from "../context/LangContext"
import { useTransition } from "../context/TransitionContext"
import { catalogue } from "../data/catalogue"

// Collections that actually have pieces (with images) to show
const collectionsWithItems = new Set(catalogue.map(i => i.collection).filter(Boolean))

// `collection` is a collection id. If it has pieces, the button opens
// /colecoes/<id>; if it's still empty, it briefly shows "em breve" (as before).
export default function VerColecaoButton({ collection, className = "" }) {
  const { t } = useLang()
  const { transitionTo } = useTransition()
  const [soon, setSoon] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const ready = collection && collectionsWithItems.has(collection)

  const handleClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (ready) {
      transitionTo(`/colecoes/${collection}`)
      return
    }
    setSoon(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSoon(false), 2000)
  }

  return (
    <span
      className={`image-caption__cta${className ? " " + className : ""}`}
      onClick={handleClick}
    >
      {soon ? t("cta.emBreve") : t("cta.verColecao")}
    </span>
  )
}
