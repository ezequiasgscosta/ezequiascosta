import type { PanelId, PortfolioPanel } from '../types/portfolio'

type PainelConteudoProps = {
  id: PanelId
  painel: PortfolioPanel
}

export function PainelConteudo({ id, painel }: PainelConteudoProps) {
  if (id === 'missao') {
    return (
      <>
        {painel.description && <p className="missao-texto">{painel.description}</p>}
        <div className="missao-valores">
          {painel.items.map((item, index) => (
            <div className="valor" key={`${item.title}-${index}`}>
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </>
    )
  }

  return (
    <>
      {painel.description && <p className="painel-descricao">{painel.description}</p>}
      {painel.items.map((item, index) => (
        <article className={`painel-item painel-item-${id}`} key={`${item.title}-${index}`}>
          {item.icon && <span className="painel-icone">{item.icon}</span>}
          {id === 'objetivos' && <span className="objetivo-numero">{index + 1}</span>}
          <h3>{item.title}</h3>
          {item.rating !== undefined && (
            <div className="skill-level" aria-label={`${item.rating} de 5`}>
              {Array.from({ length: item.rating }, (_, star) => (
                <span className="level-star" key={star}>
                  ⭐
                </span>
              ))}
            </div>
          )}
          {item.text && <p>{item.text}</p>}
        </article>
      ))}
    </>
  )
}
