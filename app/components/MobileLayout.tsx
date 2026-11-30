'use client'

import { useState } from 'react'
import Cabecario from './Cabecario'
import Menu from './Menu'
import QuemSou from './QuemSou'
import Popups from './Popups'
import type { CertificatePreview, PopupId } from './Popups'
import type { PortfolioData } from '../types/portfolio'

type MobileLayoutProps = {
  portfolio: PortfolioData
  certificados: CertificatePreview[]
}

/** Layout para telas pequenas (o portfólio em Next). */
export default function MobileLayout({ portfolio, certificados }: MobileLayoutProps) {
  const [menuAberto, setMenuAberto] = useState(false)
  const [pagina, setPagina] = useState<'inicio' | 'quem-sou'>('inicio')
  const [popup, setPopup] = useState<PopupId | null>(null)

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
          <QuemSou fatos={portfolio.bio.facts} imagem={portfolio.bio.imageUrl} />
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
        />
      )}

      <Popups popup={popup} portfolio={portfolio} certificados={certificados} onClose={fecharPopup} />

      {!menuAberto && !popup && (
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
