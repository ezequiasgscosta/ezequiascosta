'use client'

import { useEffect } from 'react'
import Projetos from './Projetos'
import Certificados from './Certificados'
import Extensao from './Extensao'
import Contatos from './Contatos'
import type { CertificateItem, PortfolioData } from '../types/portfolio'

export type PopupId = 'projetos' | 'certificados' | 'extensao' | 'contatos'
export type CertificatePreview = CertificateItem & { url: string }

type PopupsProps = {
  popup: PopupId | null
  portfolio: PortfolioData
  certificados: CertificatePreview[]
  onClose: () => void
}

/** Pop-ups do Next, compartilhados pelo layout desktop e pelo layout mobile. */
export default function Popups({ popup, portfolio, certificados, onClose }: PopupsProps) {
  useEffect(() => {
    if (!popup) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [popup, onClose])

  if (!popup) return null

  return (
    <div className="nx">
      {popup === 'contatos' && <Contatos items={portfolio.contacts} onClose={onClose} />}
      {popup !== 'contatos' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60">
          {popup === 'projetos' && <Projetos items={portfolio.projects} onClose={onClose} />}
          {popup === 'certificados' && <Certificados items={certificados} onClose={onClose} />}
          {popup === 'extensao' && <Extensao items={portfolio.extension} onClose={onClose} />}
        </div>
      )}
    </div>
  )
}
