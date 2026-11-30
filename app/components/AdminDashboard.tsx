'use client'

import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseClient } from '@/lib/supabase/client'
import { isPortfolioData, PANEL_IDS } from '../types/portfolio'
import type { PanelId, PortfolioData } from '../types/portfolio'

const ADMIN_EMAIL = 'bieldotor@gmail.com'

type MediaFile = {
  name: string
  url: string
  type: string
}

async function loadContent(client: SupabaseClient): Promise<PortfolioData> {
  const { data, error } = await client
    .from('portfolio_content')
    .select('data')
    .eq('id', 'main')
    .maybeSingle()

  if (error) throw new Error(`Não foi possível carregar o conteúdo: ${error.message}`)
  if (!data) throw new Error('Conteúdo não encontrado. Execute a configuração do Supabase.')
  if (!isPortfolioData(data.data)) throw new Error('Os dados do portfólio estão em um formato inválido.')

  return data.data
}

const inputClass = 'mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400'
const panelNames: Record<PanelId, string> = {
  objetivos: 'Objetivos',
  missao: 'Missão',
  soft: 'Soft Skills',
  hard: 'Hard Skills',
  hobbies: 'Hobbies',
  lazer: 'Lazer',
}

function MediaPicker({ label, value, files, onSelect, onUpload, disabled = false }: {
  label: string
  value: string
  files: MediaFile[]
  onSelect: (url: string) => void
  onUpload: (file: File) => void
  disabled?: boolean
}) {
  return (
    <div className="grid gap-2">
      <Field label={label} value={value} onChange={onSelect} placeholder="https://... ou selecione um arquivo abaixo" />
      <div className="flex flex-wrap gap-2">
        <label className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-cyan-300/40 bg-cyan-950 px-3 py-2 text-xs font-semibold">
          Enviar novo arquivo
          <input
            type="file"
            className="sr-only"
            disabled={disabled}
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) onUpload(file)
            }}
          />
        </label>
        {files.length > 0 && (
          <select
            aria-label={`Escolher ${label.toLowerCase()} da biblioteca`}
            value=""
            onChange={(event) => {
              if (event.target.value) onSelect(event.target.value)
            }}
            className="max-w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white"
            disabled={disabled}
          >
            <option value="">Escolher da biblioteca Supabase...</option>
            {files.map((file) => (
              <option key={file.name} value={file.url}>{file.name}</option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}

function Field({ label, value, onChange, multiline = false, placeholder }: {
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  placeholder?: string
}) {
  return (
    <label className="block text-sm font-medium text-slate-200">
      {label}
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={6}
          className={`${inputClass} resize-y leading-6`}
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
      )}
    </label>
  )
}

export default function AdminDashboard() {
  const [client, setClient] = useState<SupabaseClient | null>(null)
  const [signedIn, setSignedIn] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [password, setPassword] = useState('')
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null)
  const [activeSection, setActiveSection] = useState('geral')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [uploadedUrl, setUploadedUrl] = useState('')
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([])

  useEffect(() => {
    let active = true
    const supabase = getSupabaseClient()

    async function checkSession() {
      if (!supabase) {
        setError('Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY para acessar o admin.')
        setAuthLoading(false)
        return
      }

      setClient(supabase)
      try {
        const { data, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        const email = data.session?.user.email?.toLowerCase()
        if (email === ADMIN_EMAIL) {
          const content = await loadContent(supabase)
          await loadMediaLibrary(supabase)
          if (active) {
            setPortfolio(content)
            setSignedIn(true)
          }
        }
      } catch (sessionError) {
        if (active) {
          setError(sessionError instanceof Error ? sessionError.message : 'Não foi possível validar a sessão.')
        }
      } finally {
        if (active) setAuthLoading(false)
      }
    }

    void checkSession()
    return () => {
      active = false
    }
  }, [])

  async function loadMediaLibrary(supabase: SupabaseClient) {
    const { data, error: listError } = await supabase.storage.from('portfolio-media').list('', {
      limit: 100,
      sortBy: { column: 'name', order: 'asc' },
    })
    if (listError) throw new Error(`Não foi possível listar os arquivos: ${listError.message}`)

    setMediaFiles((data ?? [])
      .filter((file) => file.name && file.name !== '.emptyFolderPlaceholder')
      .map((file) => ({
        name: file.name,
        url: supabase.storage.from('portfolio-media').getPublicUrl(file.name).data.publicUrl,
        type: file.metadata?.mimetype ?? '',
      })))
  }

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!client) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { data, error: authError } = await client.auth.signInWithPassword({
        email: ADMIN_EMAIL,
        password,
      })
      if (authError) throw authError
      if (data.user?.email?.toLowerCase() !== ADMIN_EMAIL) {
        await client.auth.signOut()
        throw new Error('Este usuário não tem permissão de administrador.')
      }
      setPortfolio(await loadContent(client))
      await loadMediaLibrary(client)
      setSignedIn(true)
      setPassword('')
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Falha ao entrar.')
    } finally {
      setBusy(false)
    }
  }

  async function salvar() {
    if (!client || !portfolio) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (!isPortfolioData(portfolio)) {
        throw new Error('Preencha os campos obrigatórios antes de salvar.')
      }
      const { error: saveError } = await client
        .from('portfolio_content')
        .upsert({ id: 'main', data: portfolio }, { onConflict: 'id' })
      if (saveError) throw new Error(`Não foi possível salvar: ${saveError.message}`)
      setNotice('Alterações salvas no Supabase.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Não foi possível salvar as alterações.')
    } finally {
      setBusy(false)
    }
  }

  async function uploadFile(file: File) {
    if (!client) throw new Error('Conexão com o Supabase não disponível.')

    setBusy(true)
    setError('')
    setNotice('')
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
      const path = `${crypto.randomUUID()}-${safeName}`
      const { error: uploadError } = await client.storage.from('portfolio-media').upload(path, file, {
        contentType: file.type || 'application/octet-stream',
        upsert: false,
      })
      if (uploadError) throw new Error(`Não foi possível enviar o arquivo: ${uploadError.message}`)
      const { data } = client.storage.from('portfolio-media').getPublicUrl(path)
      setUploadedUrl(data.publicUrl)
      setMediaFiles((files) => [...files, { name: file.name, url: data.publicUrl, type: file.type }].sort((a, b) => a.name.localeCompare(b.name)))
      setNotice('Arquivo enviado e disponível na biblioteca do Supabase.')
      return data.publicUrl
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Não foi possível enviar o arquivo.')
    } finally {
      setBusy(false)
    }
  }

  async function enviarArquivo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) await uploadFile(file)
  }

  async function copiarUrl() {
    try {
      await navigator.clipboard.writeText(uploadedUrl)
      setNotice('URL copiada.')
    } catch {
      setError('Não foi possível copiar automaticamente. Selecione e copie a URL manualmente.')
    }
  }

  async function sair() {
    if (!client) return
    const { error: signOutError } = await client.auth.signOut()
    if (signOutError) {
      setError(`Não foi possível sair: ${signOutError.message}`)
      return
    }
    setSignedIn(false)
    setPortfolio(null)
    setUploadedUrl('')
    setNotice('')
  }

  return (
    <main className="nx min-h-dvh bg-[#080b14] px-4 py-6 text-white sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Painel administrativo</p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Gerenciar portfólio</h1>
            <p className="mt-2 text-sm text-slate-300">Conteúdo e arquivos armazenados no Supabase.</p>
          </div>
          {signedIn && (
            <button type="button" onClick={() => void sair()} className="shrink-0">
              Sair
            </button>
          )}
        </header>

        {error && (
          <p role="alert" className="mb-4 rounded-xl border border-red-400/40 bg-red-950/70 p-3 text-sm text-red-100">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mb-4 rounded-xl border border-emerald-400/40 bg-emerald-950/70 p-3 text-sm text-emerald-100">
            {notice}
          </p>
        )}

        {authLoading ? (
          <p role="status">Verificando sessão...</p>
        ) : !signedIn ? (
          <form onSubmit={entrar} className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl sm:p-8">
            <h2 className="text-xl font-semibold">Entrar como administrador</h2>
            <label className="mt-5 block text-sm font-medium" htmlFor="admin-email">E-mail</label>
            <input
              id="admin-email"
              type="email"
              value={ADMIN_EMAIL}
              readOnly
              className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-white"
            />
            <label className="mt-4 block text-sm font-medium" htmlFor="admin-password">Senha do Supabase Auth</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-xl border border-white/15 bg-slate-900 px-4 py-3 text-white"
            />
            <button type="submit" disabled={busy || !client} className="mt-5 w-full bg-cyan-800!">
              {busy ? 'Entrando...' : 'Entrar'}
            </button>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              A conta desse e-mail precisa ser criada no Supabase Auth antes do primeiro acesso.
            </p>
          </form>
        ) : portfolio ? (
          <div className="space-y-5">
            <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-white/5 p-2" aria-label="Seções do portfólio">
              {[
                ['geral', 'Geral'],
                ['sobre', 'Sobre mim'],
                ['contatos', 'Contatos'],
                ['links', 'Projetos e links'],
                ['certificados', 'Certificados'],
                ['paineis', 'Painéis'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  className={`shrink-0 border-0 px-4 py-2 ${activeSection === id ? 'bg-cyan-700 text-white' : 'bg-transparent text-slate-300'}`}
                >
                  {label}
                </button>
              ))}
            </nav>

            {activeSection === 'geral' && (
              <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
                <h2 className="mb-5 text-lg font-semibold">Informações gerais</h2>
                <div className="grid gap-5">
                  <Field label="Nome exibido no site" value={portfolio.siteName} onChange={(value) => setPortfolio({ ...portfolio, siteName: value })} />
                  <MediaPicker
                    label="Imagem de fundo da tela inicial"
                    value={portfolio.heroBackgroundUrl}
                    files={mediaFiles}
                    onSelect={(value) => setPortfolio({ ...portfolio, heroBackgroundUrl: value })}
                    onUpload={(file) => void uploadFile(file).then((url) => {
                      if (url) setPortfolio((current) => current ? { ...current, heroBackgroundUrl: url } : current)
                    })}
                    disabled={busy}
                  />
                </div>
              </section>
            )}

            {activeSection === 'sobre' && (
              <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
                <h2 className="mb-5 text-lg font-semibold">Sobre mim</h2>
                <div className="grid gap-5">
                  <MediaPicker
                    label="Foto de perfil"
                    value={portfolio.bio.imageUrl}
                    files={mediaFiles}
                    onSelect={(value) => setPortfolio({ ...portfolio, bio: { ...portfolio.bio, imageUrl: value } })}
                    onUpload={(file) => void uploadFile(file).then((url) => {
                      if (url) setPortfolio((current) => current ? { ...current, bio: { ...current.bio, imageUrl: url } } : current)
                    })}
                    disabled={busy}
                  />
                  <Field label="Texto de apresentação" value={portfolio.bio.text} onChange={(value) => setPortfolio({ ...portfolio, bio: { ...portfolio.bio, text: value } })} multiline />
                  <Field
                    label="Dados pessoais — um por linha"
                    value={portfolio.bio.facts.join('\n')}
                    onChange={(value) => setPortfolio({ ...portfolio, bio: { ...portfolio.bio, facts: value.split('\n') } })}
                    multiline
                  />
                </div>
              </section>
            )}

            {activeSection === 'contatos' && (
              <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold">Contatos</h2>
                  <button type="button" onClick={() => setPortfolio({ ...portfolio, contacts: [...portfolio.contacts, { id: crypto.randomUUID(), label: '', url: '', icon: '' }] })}>Adicionar contato</button>
                </div>
                <div className="grid gap-4">
                  {portfolio.contacts.map((item, index) => (
                    <div key={item.id} className="grid gap-3 border-b border-white/10 pb-5 last:border-0 sm:grid-cols-2">
                      <Field label="Nome" value={item.label} onChange={(value) => setPortfolio({ ...portfolio, contacts: portfolio.contacts.map((contact, contactIndex) => contactIndex === index ? { ...contact, label: value } : contact) })} />
                      <Field label="Link ou endereço" value={item.url} onChange={(value) => setPortfolio({ ...portfolio, contacts: portfolio.contacts.map((contact, contactIndex) => contactIndex === index ? { ...contact, url: value } : contact) })} />
                      <MediaPicker
                        label="Ícone ou imagem do contato"
                        value={item.icon ?? ''}
                        files={mediaFiles}
                        onSelect={(value) => setPortfolio({ ...portfolio, contacts: portfolio.contacts.map((contact, contactIndex) => contactIndex === index ? { ...contact, icon: value } : contact) })}
                        onUpload={(file) => void uploadFile(file).then((url) => {
                          if (url) setPortfolio((current) => current ? { ...current, contacts: current.contacts.map((contact, contactIndex) => contactIndex === index ? { ...contact, icon: url } : contact) } : current)
                        })}
                        disabled={busy}
                      />
                      <button type="button" className="mt-2 h-12 self-end border border-red-400/30 bg-red-950/40 text-red-100" onClick={() => setPortfolio({ ...portfolio, contacts: portfolio.contacts.filter((_, contactIndex) => contactIndex !== index) })}>Remover contato</button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {activeSection === 'links' && (
              <section className="space-y-5">
                {(['projects', 'extension'] as const).map((key) => (
                  <div key={key} className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <h2 className="text-lg font-semibold">{key === 'projects' ? 'Projetos' : 'Aplicativos e extensões'}</h2>
                      <button type="button" onClick={() => setPortfolio({ ...portfolio, [key]: [...portfolio[key], { id: crypto.randomUUID(), name: '', url: '', download: false }] })}>Adicionar item</button>
                    </div>
                    <div className="grid gap-4">
                      {portfolio[key].map((item, index) => (
                        <div key={item.id} className="grid gap-3 border-b border-white/10 pb-5 last:border-0 sm:grid-cols-2">
                          <Field label="Título" value={item.name} onChange={(value) => setPortfolio({ ...portfolio, [key]: portfolio[key].map((entry, itemIndex) => itemIndex === index ? { ...entry, name: value } : entry) })} />
                          <MediaPicker
                            label="Link do projeto ou arquivo"
                            value={item.url}
                            files={mediaFiles}
                            onSelect={(value) => setPortfolio({ ...portfolio, [key]: portfolio[key].map((entry, itemIndex) => itemIndex === index ? { ...entry, url: value } : entry) })}
                            onUpload={(file) => void uploadFile(file).then((url) => {
                              if (url) setPortfolio((current) => current ? { ...current, [key]: current[key].map((entry, itemIndex) => itemIndex === index ? { ...entry, url, download: file.type === 'application/vnd.android.package-archive' || file.name.endsWith('.apk') } : entry) } : current)
                            })}
                            disabled={busy}
                          />
                          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={item.download ?? false} onChange={(event) => setPortfolio({ ...portfolio, [key]: portfolio[key].map((entry, itemIndex) => itemIndex === index ? { ...entry, download: event.target.checked } : entry) })} /> Este link baixa um arquivo</label>
                          <button type="button" className="h-12 border border-red-400/30 bg-red-950/40 text-red-100" onClick={() => setPortfolio({ ...portfolio, [key]: portfolio[key].filter((_, itemIndex) => itemIndex !== index) })}>Remover</button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {activeSection === 'certificados' && (
              <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold">Certificados</h2>
                  <button type="button" onClick={() => setPortfolio({ ...portfolio, certificates: [...portfolio.certificates, { id: crypto.randomUUID(), name: '', institution: '', year: '', mimeType: 'application/pdf', fileUrl: '' }] })}>Adicionar certificado</button>
                </div>
                <div className="grid gap-4">
                  {portfolio.certificates.map((item, index) => (
                    <div key={item.id} className="grid gap-3 border-b border-white/10 pb-5 last:border-0 sm:grid-cols-2">
                      <Field label="Nome do certificado" value={item.name} onChange={(value) => setPortfolio({ ...portfolio, certificates: portfolio.certificates.map((entry, itemIndex) => itemIndex === index ? { ...entry, name: value } : entry) })} />
                      <Field label="Instituição" value={item.institution ?? ''} onChange={(value) => setPortfolio({ ...portfolio, certificates: portfolio.certificates.map((entry, itemIndex) => itemIndex === index ? { ...entry, institution: value } : entry) })} />
                      <Field label="Ano" value={item.year ?? ''} onChange={(value) => setPortfolio({ ...portfolio, certificates: portfolio.certificates.map((entry, itemIndex) => itemIndex === index ? { ...entry, year: value } : entry) })} />
                      <MediaPicker
                        label="Arquivo do certificado"
                        value={item.fileUrl ?? ''}
                        files={mediaFiles}
                        onSelect={(value) => setPortfolio({ ...portfolio, certificates: portfolio.certificates.map((entry, itemIndex) => itemIndex === index ? { ...entry, fileUrl: value } : entry) })}
                        onUpload={(file) => void uploadFile(file).then((url) => {
                          if (url) setPortfolio((current) => current ? { ...current, certificates: current.certificates.map((entry, itemIndex) => itemIndex === index ? { ...entry, fileUrl: url, mimeType: file.type || 'application/pdf' } : entry) } : current)
                        })}
                        disabled={busy}
                      />
                      <button type="button" className="h-12 border border-red-400/30 bg-red-950/40 text-red-100 sm:col-start-2" onClick={() => setPortfolio({ ...portfolio, certificates: portfolio.certificates.filter((_, itemIndex) => itemIndex !== index) })}>Remover certificado</button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {activeSection === 'paineis' && (
              <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
                <h2 className="mb-5 text-lg font-semibold">Painéis do portfólio</h2>
                <div className="grid gap-6">
                  {PANEL_IDS.map((panelId) => {
                    const panel = portfolio.panels[panelId]
                    return (
                      <div key={panelId} className="border-t border-white/10 pt-5 first:border-0 first:pt-0">
                        <h3 className="mb-4 font-semibold text-cyan-200">{panelNames[panelId]}</h3>
                        <div className="grid gap-4">
                          <Field label="Título" value={panel.title} onChange={(value) => setPortfolio({ ...portfolio, panels: { ...portfolio.panels, [panelId]: { ...panel, title: value } } })} />
                          {panelId === 'missao' && <Field label="Descrição" value={panel.description ?? ''} onChange={(value) => setPortfolio({ ...portfolio, panels: { ...portfolio.panels, [panelId]: { ...panel, description: value } } })} multiline />}
                          {panel.items.map((item, index) => (
                            <div key={`${panelId}-${index}`} className="grid gap-3 rounded-xl border border-white/10 p-3 sm:grid-cols-2">
                              {(panelId === 'hobbies' || panelId === 'lazer') && <Field label="Símbolo" value={item.icon ?? ''} onChange={(value) => setPortfolio({ ...portfolio, panels: { ...portfolio.panels, [panelId]: { ...panel, items: panel.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, icon: value } : entry) } } })} />}
                              <Field label="Título do item" value={item.title} onChange={(value) => setPortfolio({ ...portfolio, panels: { ...portfolio.panels, [panelId]: { ...panel, items: panel.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, title: value } : entry) } } })} />
                              {panelId !== 'soft' && <Field label="Descrição" value={item.text} onChange={(value) => setPortfolio({ ...portfolio, panels: { ...portfolio.panels, [panelId]: { ...panel, items: panel.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, text: value } : entry) } } })} multiline />}
                              {panelId === 'soft' && <label className="block text-sm font-medium text-slate-200">Nota de 0 a 5<select value={item.rating ?? 0} onChange={(event) => setPortfolio({ ...portfolio, panels: { ...portfolio.panels, [panelId]: { ...panel, items: panel.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, rating: Number(event.target.value) } : entry) } } })} className={inputClass}>{[0,1,2,3,4,5].map((rating) => <option key={rating} value={rating}>{rating}</option>)}</select></label>}
                              <button type="button" className="h-12 border border-red-400/30 bg-red-950/40 text-red-100 sm:col-start-2" onClick={() => setPortfolio({ ...portfolio, panels: { ...portfolio.panels, [panelId]: { ...panel, items: panel.items.filter((_, itemIndex) => itemIndex !== index) } } })}>Remover item</button>
                            </div>
                          ))}
                          <button type="button" className="justify-self-start" onClick={() => setPortfolio({ ...portfolio, panels: { ...portfolio.panels, [panelId]: { ...panel, items: [...panel.items, { title: '', text: '', ...(panelId === 'hobbies' || panelId === 'lazer' ? { icon: '' } : {}), ...(panelId === 'soft' ? { rating: 3 } : {}) }] } } })}>Adicionar item</button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

            <div className="sticky bottom-4 z-20 flex justify-end">
              <button type="button" onClick={() => void salvar()} disabled={busy} className="min-h-12 bg-cyan-700! px-6 shadow-xl">
                {busy ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>

            <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
              <h2 className="text-lg font-semibold">Enviar imagens e documentos</h2>
              <p className="mt-1 text-sm text-slate-300">
                Os arquivos ficam na biblioteca pública do site. Copie a URL gerada e cole no campo de imagem ou documento desejado.
              </p>
              <label className="mt-4 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-cyan-300/40 bg-cyan-950 px-4 py-3 text-sm font-semibold hover:bg-cyan-900">
                Escolher arquivo
                <input
                  type="file"
                  className="sr-only"
                  onChange={(event) => void enviarArquivo(event)}
                  disabled={busy}
                />
              </label>
              {mediaFiles.length > 0 && (
                <div className="mt-5 grid max-h-64 gap-2 overflow-y-auto rounded-xl border border-white/10 p-3 sm:grid-cols-2">
                  {mediaFiles.map((file) => (
                    <button
                      key={file.name}
                      type="button"
                      onClick={() => {
                        setUploadedUrl(file.url)
                        void navigator.clipboard.writeText(file.url).catch(() => undefined)
                        setNotice('URL do arquivo copiada.')
                      }}
                      className="flex min-w-0 items-center gap-3 border border-white/10 bg-slate-950 px-3 py-2 text-left"
                    >
                      {/^image\//.test(file.type) || /\.(png|jpe?g|gif|webp)$/i.test(file.name) ? (
                        <img src={file.url} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-cyan-950 text-xs">DOC</span>
                      )}
                      <span className="truncate text-xs">{file.name}</span>
                    </button>
                  ))}
                </div>
              )}
              {uploadedUrl && (
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <input
                    aria-label="URL pública do arquivo enviado"
                    readOnly
                    value={uploadedUrl}
                    className="min-w-0 flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs text-slate-200"
                  />
                  <button type="button" onClick={() => void copiarUrl()}>Copiar URL</button>
                </div>
              )}
            </section>
          </div>
        ) : null}
      </div>
    </main>
  )
}
