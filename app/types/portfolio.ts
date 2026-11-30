export type ContactItem = {
  id: string
  label: string
  url: string
  /** Ícone usado no layout desktop (pasta public). */
  icon?: string
}

export type PortfolioLink = {
  id: string
  name: string
  url: string
  /** true = mostra botão de download em vez de prévia (ex.: APK). */
  download?: boolean
}

export type CertificateItem = {
  id: string
  name: string
  mimeType: string
  /** Caminho no bucket "portfolio-media" do Supabase. */
  storagePath?: string
  /** Arquivo local em /public, usado quando não há storagePath. */
  fileUrl?: string
  institution?: string
  year?: string
}

export type PortfolioData = {
  siteName: string
  heroBackgroundUrl: string
  bio: { facts: string[]; imageUrl: string; text?: string }
  contacts: ContactItem[]
  projects: PortfolioLink[]
  certificates: CertificateItem[]
  extension: PortfolioLink[]
}

export function isPortfolioData(value: unknown): value is PortfolioData {
  if (!value || typeof value !== 'object') return false
  const d = value as Record<string, unknown>
  const bio = d.bio as Record<string, unknown> | undefined
  return (
    typeof d.siteName === 'string' &&
    typeof d.heroBackgroundUrl === 'string' &&
    !!bio &&
    Array.isArray(bio.facts) &&
    typeof bio.imageUrl === 'string' &&
    ['contacts', 'projects', 'certificates', 'extension'].every((k) => Array.isArray(d[k]))
  )
}

export const defaultBioText =
  'Sou apaixonado por tecnologia e desenvolvimento. Atualmente estudo programação e venho desenvolvendo projetos com HTML, CSS, JavaScript, React e partindo pro Java, buscando evoluir cada vez mais na área. Gosto de criar soluções práticas, aprender novas tecnologias e transformar ideias em projetos reais. Meu objetivo é me tornar um desenvolvedor full stack, contribuindo para projetos inovadores e impactantes. Sou músico, toco teclado, violão, contrabaixo e guitarra, e acredito que a criatividade musical complementa minha abordagem na programação, trazendo inovação e originalidade aos meus projetos.'

const cert = (
  id: string,
  name: string,
  institution: string,
  year: string,
  fileUrl?: string,
) => ({ id, name, institution, year, fileUrl, mimeType: 'application/pdf' })

/** Dados usados quando o Supabase não está configurado (ou falha). */
export const defaultPortfolioData: PortfolioData = {
  siteName: 'Ezequias Gabriel Souza da Costa',
  heroBackgroundUrl: '/arquivos/eu.png',
  bio: {
    imageUrl: '/arquivos/eu.png',
    facts: ['26 anos', 'Casado', 'Moto própria', 'Casa própria', 'Não bebe', 'Não fuma'],
    text: defaultBioText,
  },
  contacts: [
    { id: 'whatsapp', label: 'WhatsApp', url: 'https://wa.me/5516991910580', icon: '/arquivos/whatsapp.png' },
    { id: 'github', label: 'GitHub', url: 'https://github.com/ezequiasgscosta', icon: '/arquivos/github.png' },
    {
      id: 'email',
      label: 'Email',
      url: 'mailto:ezequiasgscosta@gmail.com?subject=Contato%20pelo%20site&body=Ol%C3%A1,%20vim%20pelo%20seu%20site.',
      icon: '/arquivos/email.png',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/ezequias-gs-costa-0b1183351/',
      icon: '/arquivos/linkedin.png',
    },
  ],
  projects: [
    { id: 'portfolio', name: 'Portfólio', url: 'https://ezequiasgscosta.com.br' },
    { id: 'loja', name: 'Loja Virtual', url: 'https://cantinhodavih.vercel.app/' },
    { id: 'apk', name: 'Cantinho da Vih (APK)', url: '/arquivos/cantinhodavih.apk', download: true },
    // TODO: no HTML original o "Demo" do estacionamento apontava para a loja. Troque pela URL certa.
    { id: 'estacionamento', name: 'Sistema de Estacionamento', url: 'https://cantinhodavih.vercel.app/' },
  ],
  certificates: [
    cert('python', 'Linguagem de Programação Python Básico', 'Fundação Bradesco', '2026', '/arquivos/pyton.pdf'),
    cert('fundamentos-ti', 'Fundamentos de TI: Hardware e Software', 'Fundação Bradesco', '2026', '/arquivos/fundamentosdeti.pdf'),
    cert('site-simples', 'Crie um site simples usando HTML, CSS e JavaScript', 'Fundação Bradesco', '2026', '/arquivos/criandositesimples.pdf'),
    cert('banco-dados', 'Administrando Banco de Dados', 'Fundação Bradesco', '2026', '/arquivos/admbancodedados.pdf'),
    cert('big-data', 'Big Data', 'Fac Faculdade do Comércio', '2025'),
    cert('logica', 'Lógica de Programação', 'Fundação Bradesco', '2025', '/arquivos/logicadeprogramacao.pdf'),
    cert('info-basica', 'Informática Básica - Windows e Pacote Office', 'Fundação Bradesco', '2024', '/arquivos/informaticabasica.pdf'),
    cert('intro-js', 'Introdução à programação com JavaScript', 'Senac', '2024', '/arquivos/logicadeprogramacao.pdf'),
    cert('html-css', 'HTML e CSS', 'Curso em Vídeo', '2024'),
    cert('edu-financeira', 'Educação financeira', 'Senac', '2024', '/arquivos/educacaofinanceira.pdf'),
  ],
  extension: [],
}
