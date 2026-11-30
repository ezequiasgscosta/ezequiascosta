'use client'

import { useCallback, useEffect, useState } from 'react'
import Popups from './Popups'
import type { CertificatePreview, PopupId } from './Popups'
import { PainelConteudo } from './PaineisDesktop'
import type { ContactItem, PanelId, PortfolioData } from '../types/portfolio'

type DesktopLayoutProps = {
  portfolio: PortfolioData
  certificados: CertificatePreview[]
}

type ItemMenu = {
  classe: string
  img: string
  alt: string
  label: string
  acao: { popup: PopupId } | { painel: PanelId }
}

const MENU_ESQUERDO: ItemMenu[] = [
  { classe: 'esquerda1', img: 'projetos.png', alt: 'projetos', label: 'Projetos', acao: { popup: 'projetos' } },
  { classe: 'esquerda2', img: 'contratar.png', alt: 'contrato', label: 'Contratar', acao: { popup: 'contatos' } },
  { classe: 'esquerda3', img: 'certificados.png', alt: 'certificados', label: 'Certificados', acao: { popup: 'certificados' } },
  { classe: 'esquerda4', img: 'objetivos.png', alt: 'alvo', label: 'Objetivos', acao: { painel: 'objetivos' } },
  { classe: 'esquerda5', img: 'missao.png', alt: 'missão', label: 'Missão', acao: { painel: 'missao' } },
]

const MENU_INFERIOR: ItemMenu[] = [
  { classe: 'baixo2filho', img: 'softskils.png', alt: 'soft skills', label: 'Soft skills', acao: { painel: 'soft' } },
  { classe: 'baixo2filho', img: 'hardskils.png', alt: 'hard skills', label: 'Hard skills', acao: { painel: 'hard' } },
  { classe: 'baixo2filho', img: 'hobies.png', alt: 'violão', label: 'Hobbies', acao: { painel: 'hobbies' } },
  { classe: 'baixo2filho', img: 'lazer.png', alt: 'lazer', label: 'Lazer', acao: { painel: 'lazer' } },
]

/** Layout para telas grandes (o portfólio HTML/CSS/JS), com os pop-ups do Next. */
export default function DesktopLayout({ portfolio, certificados }: DesktopLayoutProps) {
  const [perfilAberto, setPerfilAberto] = useState(false)
  const [popup, setPopup] = useState<PopupId | null>(null)
  const [painel, setPainel] = useState<PanelId | null>(null)
  const [contatoSel, setContatoSel] = useState<ContactItem | null>(null)

  const fecharPopup = useCallback(() => setPopup(null), [])
  const fecharPainel = useCallback(() => setPainel(null), [])

  useEffect(() => {
    if (!painel) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPainel(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [painel])

  const menuEsquerdo: ItemMenu[] =
    portfolio.extension.length > 0
      ? [
          ...MENU_ESQUERDO,
          { classe: 'esquerda6', img: 'projetos.png', alt: 'extensão', label: 'Extensão', acao: { popup: 'extensao' } },
        ]
      : MENU_ESQUERDO
  const menuInferior = MENU_INFERIOR.map((item) => {
    if (!('painel' in item.acao)) return item
    return { ...item, label: portfolio.panels[item.acao.painel].title }
  })
  const menuPrincipal = menuEsquerdo.map((item) => {
    if (!('painel' in item.acao)) return item
    return { ...item, label: portfolio.panels[item.acao.painel].title }
  })

  function executar(acao: ItemMenu['acao']) {
    if ('popup' in acao) setPopup(acao.popup)
    else setPainel(acao.painel)
  }

  function contatar() {
    if (!contatoSel) {
      setPopup('contatos')
      return
    }
    if (/^https?:\/\//i.test(contatoSel.url)) {
      window.open(contatoSel.url, '_blank', 'noopener,noreferrer')
    } else {
      window.location.href = contatoSel.url
    }
  }

  const imagemPerfil = portfolio.bio.imageUrl

  return (
    <>
      <div className="desktop-root">
        {/* ===== topo ===== */}
        <div id="header">
          <div id="pai1-topo">
            <div
              className="t1"
              id="fotoperfil"
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setPerfilAberto(true)}
              onMouseLeave={() => setPerfilAberto(false)}
            >
              <div className="foto-perfil">
                <img src={imagemPerfil} alt="" />
              </div>
              <h1>Perfil</h1>
            </div>

            <div className="t2">
              <h1>🟡313</h1>
              <h1>💎13</h1>
            </div>

            <div className="t3">
              <img src="/arquivos/documento.png" alt="documento" />
              <img src="/arquivos/nuvem.png" alt="nuvem" />
            </div>
          </div>

          <div id="pai2-topo">
            <h1>{portfolio.siteName}</h1>
          </div>
        </div>

        {/* ===== centro ===== */}
        <div id="centro">
          <div className="paicentro1">
            {menuPrincipal.map((item) => (
              <div
                key={item.classe}
                className={item.classe}
                style={{ cursor: 'pointer' }}
                onClick={() => executar(item.acao)}
              >
                <img src={`/arquivos/${item.img}`} alt={item.alt} />
                <h1>{item.label}</h1>
              </div>
            ))}
          </div>

          <div className={`paicentro2${perfilAberto ? ' sumir' : ''}`} id="fotosumir">
            <div className="centro2filho">
              <img src={imagemPerfil} alt="" />
            </div>
          </div>

          <div className="paicentro3">
            <div className="centro3filho">
              {portfolio.contacts
                .filter((c) => c.icon)
                .map((c) => (
                  <div
                    key={c.id}
                    className={`contato-item${contatoSel?.id === c.id ? ' selecionado' : ''}`}
                    onClick={() => setContatoSel(c)}
                  >
                    <img src={c.icon} alt={c.label} />
                    <span className="contato-label">{c.label}</span>
                  </div>
                ))}
              <img className="seta" src="/arquivos/setaesquerda.png" alt="seta" />
            </div>
          </div>
        </div>

        {/* ===== parte de baixo ===== */}
        <div id="baixo">
          <div className="paibaixo1">
            <div className="rodape" />
            <div className="rodape" />
            <div className="rodape" />
          </div>

          <div className="paibaixo2">
            {menuInferior.map((item) => (
              <div
                key={item.label}
                className={item.classe}
                style={{ cursor: 'pointer' }}
                onClick={() => executar(item.acao)}
              >
                <img src={`/arquivos/${item.img}`} alt={item.alt} />
                <h1>{item.label}</h1>
              </div>
            ))}
          </div>

          <div className="paibaixo3">
            <button id="start" type="button" className={contatoSel ? 'pronto' : ''} onClick={contatar}>
              {contatoSel ? '📤 INICIAR' : 'contatar'}
            </button>
          </div>
        </div>

        {/* ===== painel de perfil (hover na foto) ===== */}
        <div id="perfilpai" className={perfilAberto ? 'ativo' : ''}>
          <div className="esquerdapai">
            {portfolio.bio.facts.map((fato, i) => (
              <div className="esquerdafilho" key={`${i}-${fato}`}>
                <h1>{fato}</h1>
              </div>
            ))}
          </div>

          <div id="perfilmeiopai">
            <img src={imagemPerfil} alt="foto de perfil" />
          </div>

          <div id="direitapai" style={{ width: '40dvw' }}>
            <div className="skillbox" style={{ width: '90%' }}>
              <h1>
                Olá, eu sou o <span className="nome">{portfolio.siteName}!</span>
                <br />
                {portfolio.bio.text}
              </h1>
            </div>
          </div>
        </div>

        {/* ===== painéis exclusivos do layout desktop ===== */}
        {(Object.keys(portfolio.panels) as PanelId[]).map((id) => (
          <div
            key={id}
            className={`secaoOculta${painel === id ? ' ativo' : ''}`}
            role="dialog"
            aria-label={portfolio.panels[id].title}
          >
            <div className="secaoTitulo">
              <button type="button" className="btnFechar" aria-label="Fechar" onClick={fecharPainel}>
                &times;
              </button>
              <h1>{portfolio.panels[id].title}</h1>
            </div>
            <div className={`secaoConteudo ${id === 'missao' ? 'missao-conteudo' : ''}`}>
              <PainelConteudo id={id} painel={portfolio.panels[id]} />
            </div>
          </div>
        ))}
        <div className={`overlay${painel ? ' ativo' : ''}`} onClick={fecharPainel} />
      </div>

      <Popups popup={popup} portfolio={portfolio} certificados={certificados} onClose={fecharPopup} />
    </>
  )
}
