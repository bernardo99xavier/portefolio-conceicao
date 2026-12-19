import { useLang } from "../context/LangContext"
import { useTransition } from "../context/TransitionContext"

// Terms, privacy and the official complaints book. The law asks shops with a
// website to show the Livro de Reclamações link visibly, so this sits on the
// homepage, the item pages, the about page and the text pages.
export default function LegalLinks({ className = "" }) {
  const { t } = useLang()
  const { transitionTo } = useTransition()

  const go = path => (e) => {
    e.preventDefault()
    transitionTo(path)
  }

  return (
    <div className={`legal-links${className ? " " + className : ""}`}>
      <a href="/termos" onClick={go("/termos")}>{t("legal.termos")}</a>
      <a href="/privacidade" onClick={go("/privacidade")}>{t("legal.privacidade")}</a>
      <a href="https://www.livroreclamacoes.pt/Inicio/" target="_blank" rel="noreferrer">{t("legal.livro")}</a>
    </div>
  )
}
