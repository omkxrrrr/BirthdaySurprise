export default function TextTemplate({ page }) {
  const bullets = (page.bullets || []).filter(Boolean)
  return (
    <div className="tag-desc">
      {page.description && <p>{page.description}</p>}
      {bullets.length > 0 && (
        <ul className="tag-bullets">
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
