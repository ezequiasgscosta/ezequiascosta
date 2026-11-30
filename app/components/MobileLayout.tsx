'use client'

import { useState } from 'react'
import Cabecario from './Cabecario'
import Menu from './Menu'
import QuemSou from './QuemSou'
import Popups from './Popups'
import type { CertificatePreview, PopupId } from './Popups'
import type { PanelId, PortfolioData } from '../types/portfolio'

type MobileLayoutProps = {
  portfolio: PortfolioData
  certificados: CertificatePreview[]
}

/** Layout para telas pequenas (o portfólio em Next). */
export default function MobileLayout({ portfolio, certificados }: MobileLayoutProps) {
  const [menuAberto, setMenuAberto] = useState(false)
  const [pagina, setPagina] = useState<'inicio' | 'quem-sou'>('inicio')
  const [popup, setPopup] = useState<PopupId | null>(null)
  const [painel, setPainel] = useState<PanelId | null>(null)

  function abrirPopup(id: PopupId) {
    setPagina('inicio')
    setPopup(id)
    setMenuAberto(false)
  }

  function fecharPopup() {
    // fechar "Contatos" volta para o menu, como no projeto original
    if (popup === 'contatos') setMenuAberto(true)
    setPopup(null)
  }

  return (
    <main className="nx text-center">
      <Cabecario nome={portfolio.siteName} />

      <section
        className="h-[80dvh] flex items-center justify-center bg-[size:100%] bg-top bg-no-repeat md:bg-[size:50dvh]"
        style={{
          backgroundImage:
            pagina === 'inicio' && portfolio.heroBackgroundUrl
              ? `url(${JSON.stringify(portfolio.heroBackgroundUrl)})`
              : 'none',
        }}
      >
        {pagina === 'quem-sou' && (
          <QuemSou fatos={portfolio.bio.facts} imagem={portfolio.bio.imageUrl} texto={portfolio.bio.text} />
        )}
      </section>

      {menuAberto && (
        <Menu
          onClose={() => {
            setMenuAberto(false)
            setPagina('inicio')
          }}
          onQuemSou={() => {
            setPagina('quem-sou')
            setMenuAberto(false)
          }}
          onProjetos={() => abrirPopup('projetos')}
          onContatos={() => abrirPopup('contatos')}
          onCertificados={() => abrirPopup('certificados')}
          onExtensao={() => abrirPopup('extensao')}
          onPainel={(id) => {
            setPainel(id)
            setMenuAberto(false)
          }}
          panels={portfolio.panels}
          hasExtension={portfolio.extension.length > 0}
        />
      )}

      <Popups popup={popup} portfolio={portfolio} certificados={certificados} onClose={fecharPopup} />

      {painel && (
        <div className="nx fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-label={portfolio.panels[painel].title}
            className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-y-auto rounded-2xl border border-white/20 bg-[#292323] p-5 text-left shadow-2xl"
          >
            <header className="mb-4 flex items-center justify-between gap-4 border-b border-white/20 pb-3">
              <h2 className="text-xl font-semibold">{portfolio.panels[painel].title}</h2>
              <button type="button" onClick={() => setPainel(null)} aria-label="Fechar painel">
                Fechar
              </button>
            </header>
            {portfolio.panels[painel].description && (
              <p className="mb-4 text-sm text-gray-200">{portfolio.panels[painel].description}</p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              {portfolio.panels[painel].items.map((item, index) => (
                <article key={`${item.title}-${index}`} className="rounded-xl bg-white/10 p-4">
                  {item.icon && <div className="mb-2 text-2xl">{item.icon}</div>}
                  <h3 className="mb-1 font-semibold">{item.title}</h3>
                  {item.rating !== undefined && (
                    <p className="mb-2" aria-label={`${item.rating} de 5`}>
                      {'⭐'.repeat(item.rating)}
                    </p>
                  )}
                  {item.text && <p className="text-sm text-gray-200">{item.text}</p>}
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {!menuAberto && !popup && !painel && (
        <button
          type="button"
          className="mt-2"
          aria-expanded={menuAberto}
          aria-controls="menu-opcoes"
          aria-haspopup="menu"
          onClick={() => {
            if (pagina === 'quem-sou') {
              setPagina('inicio')
              setMenuAberto(false)
              return
            }
            setMenuAberto((aberto) => !aberto)
          }}
        >
          OPÇÕES
        </button>
      )}
    </main>
  )
}
