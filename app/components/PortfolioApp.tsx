'use client'

import { useEffect, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseClient } from '@/lib/supabase/client'
import { defaultPortfolioData, isPortfolioData } from '../types/portfolio'
import type { PortfolioData } from '../types/portfolio'
import { useIsDesktop } from '../hooks/useIsDesktop'
import ParticleBackground from './ParticleBackground'
import DesktopLayout from './DesktopLayout'
import MobileLayout from './MobileLayout'
import type { CertificatePreview } from './Popups'

export default function PortfolioApp() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(defaultPortfolioData)
  const [supabaseClient, setSupabaseClient] = useState<SupabaseClient | null>(null)
  const [portfolioError, setPortfolioError] = useState<string | null>(null)
  const isDesktop = useIsDesktop()

  useEffect(() => {
    let active = true

    async function loadPortfolio() {
      const client = getSupabaseClient()
      if (!client) return // sem Supabase configurado: usa os dados padrão
      if (active) setSupabaseClient(client)

      try {
        const { data, error } = await client
          .from('portfolio_content')
          .select('data')
          .eq('id', 'main')
          .maybeSingle()

        if (error) throw new Error(`Não foi possível carregar os dados do portfólio: ${error.message}`)
        if (!data || !isPortfolioData(data.data)) {
          throw new Error('Os dados do portfólio não foram configurados corretamente no Supabase.')
        }
        if (active) {
          setPortfolio(data.data)
          setPortfolioError(null)
        }
      } catch (error) {
        if (active) {
          setPortfolioError(
            error instanceof Error ? error.message : 'Erro inesperado ao carregar o portfólio.',
          )
        }
      }
    }

    void loadPortfolio()
    return () => {
      active = false
    }
  }, [])

  const certificados: CertificatePreview[] = portfolio.certificates.map((certificate) => ({
    ...certificate,
    url:
      certificate.storagePath && supabaseClient
        ? supabaseClient.storage.from('portfolio-media').getPublicUrl(certificate.storagePath).data.publicUrl
        : (certificate.fileUrl ?? ''),
  }))

  return (
    <>
      <ParticleBackground />
      {portfolioError && (
        <p
          role="alert"
          className="nx fixed left-1/2 top-2 z-[60] w-[90vw] max-w-3xl -translate-x-1/2 rounded bg-red-100 p-3 text-center text-red-900"
        >
          {portfolioError} Exibindo os dados padrão.
        </p>
      )}
      {isDesktop === true && <DesktopLayout portfolio={portfolio} certificados={certificados} />}
      {isDesktop === false && <MobileLayout portfolio={portfolio} certificados={certificados} />}
    </>
  )
}
