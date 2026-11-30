import type { Metadata } from 'next'
import Script from 'next/script'
import { Belleza, Montserrat, Open_Sans } from 'next/font/google'
import './globals.css'
import './desktop.css'

const montserrat = Montserrat({ subsets: ['latin'], variable: '--nf-montserrat' })
const belleza = Belleza({ subsets: ['latin'], weight: '400', variable: '--nf-belleza' })
const openSans = Open_Sans({ subsets: ['latin'], variable: '--nf-open-sans' })

export const metadata: Metadata = {
  title: 'Ezequias Gabriel Souza da Costa',
  description: 'Portfólio de Ezequias Gabriel Souza da Costa',
}

const GA_ID = 'G-QPX2FRBJCZ'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${montserrat.variable} ${belleza.variable} ${openSans.variable}`}
    >
      <body>
        {children}
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="gtag-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
        </Script>
      </body>
    </html>
  )
}
