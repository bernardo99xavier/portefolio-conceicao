import { Helmet } from "react-helmet-async"
import { useLang } from "../context/LangContext"
import { useTransition } from "../context/TransitionContext"
import { LEGAL } from "../data/legal"
import LegalLinks from "../components/LegalLinks"

// Turns [text](url) into links: site paths go through the page transition,
// everything else (mailto, other sites) is a plain link
function RichText({ text }) {
  const { transitionTo } = useTransition()
  const parts = []
  let last = 0
  for (const m of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    parts.push(text.slice(last, m.index))
    const [, label, url] = m
    parts.push(
      url.startsWith("/") ? (
        <a key={m.index} href={url} onClick={(e) => { e.preventDefault(); transitionTo(url) }}>{label}</a>
      ) : url.startsWith("mailto:") ? (
        <a key={m.index} href={url}>{label}</a>
      ) : (
        <a key={m.index} href={url} target="_blank" rel="noreferrer">{label}</a>
      )
    )
    last = m.index + m[0].length
  }
  parts.push(text.slice(last))
  return parts
}

function Block({ block }) {
  if (typeof block === "string") return <p><RichText text={block} /></p>
  if (block.list) {
    return <ul>{block.list.map((item, i) => <li key={i}><RichText text={item} /></li>)}</ul>
  }
  return (
    <table className="text-page__table">
      <tbody>
        {block.table.map(([label, value], i) => <tr key={i}><td>{label}</td><td>{value}</td></tr>)}
      </tbody>
    </table>
  )
}

// Terms (/termos) and privacy (/privacidade): `doc` is a key of LEGAL
export default function Legal({ doc }) {
  const { lang } = useLang()
  const { title, updated, sections } = LEGAL[doc][lang]

  return (
    <>
      <Helmet>
        <html lang={lang} />
        <title>{`${title} — Conceição`}</title>
        <meta property="og:title" content={`${title} — Conceição`} />
      </Helmet>

      <div className="page-grid">
        <article className="text-page">
          <h1 className="text-page__title">{title}</h1>
          <p className="text-page__meta">{updated}</p>

          {sections.map(({ id, title, blocks }) => (
            <section key={id} id={id}>
              <h2>{title}</h2>
              {blocks.map((block, i) => <Block key={i} block={block} />)}
            </section>
          ))}

          <LegalLinks />
        </article>
      </div>
    </>
  )
}
