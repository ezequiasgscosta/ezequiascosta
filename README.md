# Portfólio unificado (HTML/CSS/JS + Next)

Telas >= 1024px mostram o layout "game" (portfólio em HTML/CSS/JS, convertido para React).
Telas < 1024px mostram o layout Next (menu + pop-ups). Os pop-ups do Next valem nos dois.
Para mudar o ponto de corte, edite DESKTOP_MIN_WIDTH em `app/hooks/useIsDesktop.ts`.

## Passo a passo

1. Criar o projeto (Tailwind v4 e App Router; aceite os padrões nas outras perguntas):

       npx create-next-app@latest portfolio --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
       cd portfolio
       npm install @supabase/supabase-js

2. Copie as pastas `app/` e `lib/` deste zip por cima das do projeto (substitua tudo).

3. Copie seus arquivos estáticos:
   - pasta `arquivos/` do portfólio HTML  ->  `public/arquivos/`
   - pasta `fonts/` (Barbra-High.otf e .ttf)  ->  `public/fonts/`
   (Os PDFs, o APK e as imagens ficam em `public/arquivos/`.)

4. Configure o Supabase:

   - Execute `supabase/setup.sql` no SQL Editor do projeto. O script cria a tabela,
     políticas RLS, bucket de mídia e carrega o conteúdo inicial.
   - Em Authentication > Users, crie o usuário `bieldotor@gmail.com` e defina uma senha.
     O painel `/admin` usa esse e-mail e a senha do Supabase Auth; não existe senha no código.
   - As variáveis locais estão em `.env.local` (a chave `sb_publishable_...` é pública e é usada pelo cliente do navegador):

       NEXT_PUBLIC_SUPABASE_URL=https://khvvlqtodrnsnlzahcep.supabase.co
       NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_973Kdtrw2PmQVMu1CYJ5Bg_LMbF2USJ

   O site carrega o conteúdo da tabela `portfolio_content`. O painel `/admin` permite editar
   o documento JSON completo e enviar mídia para o bucket `portfolio-media`. O URL público de
   cada arquivo enviado pode ser usado nos campos de imagem, certificado e projeto.

5. Rode `npm run dev`; acesse `/admin` para entrar no painel e redimensione a janela em torno de
   1024px para ver a troca entre os layouts.

## Onde editar

- Conteúdo do site e textos: `/admin` (gravado em `portfolio_content.data`)
- Configuração e acesso do Supabase: `supabase/setup.sql`
- Cores/fontes do lado Next: `app/globals.css` (bloco @theme)
- Visual do lado desktop: `app/desktop.css`
- Objetivos, missão, skills, hobbies e lazer: `/admin` (campos `panels` do JSON)
