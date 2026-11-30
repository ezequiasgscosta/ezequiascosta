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

4. (Opcional) Supabase: crie `.env.local` com

       NEXT_PUBLIC_SUPABASE_URL=...
       NEXT_PUBLIC_SUPABASE_ANON_KEY=...

   Sem isso, o site usa os dados padrão de `app/types/portfolio.ts`
   (projetos, certificados, contatos e textos do seu HTML).

5. Rodar: `npm run dev` e redimensione a janela em torno de 1024px para ver a troca.

## Onde editar

- Conteúdo (projetos, certificados, contatos, textos): `app/types/portfolio.ts`
- Cores/fontes do lado Next: `app/globals.css` (bloco @theme)
- Visual do lado desktop: `app/desktop.css`
- Objetivos, missão, skills, hobbies e lazer (só desktop): `app/components/PaineisDesktop.tsx`
