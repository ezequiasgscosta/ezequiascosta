import type { ReactNode } from 'react'

export type PainelId = 'objetivos' | 'missao' | 'soft' | 'hard' | 'hobbies' | 'lazer'

const objetivos = [
  { titulo: 'Curto Prazo', texto: 'Conseguir meu primeiro emprego como desenvolvedor' },
  { titulo: 'Médio Prazo', texto: 'Aperfeiçoar skills em React, Node.js e bancos de dados.' },
  {
    titulo: 'Longo Prazo',
    texto: 'Contribuir em projetos open source e eventualmente liderar um time de desenvolvimento.',
  },
]

const valores = [
  { titulo: '💡 Inovação', texto: 'Pensar fora da caixa e buscar soluções criativas' },
  { titulo: '🎯 Qualidade', texto: 'Código limpo, testado e bem documentado' },
  { titulo: '🚀 Crescimento', texto: 'Aprendizado contínuo e superação de desafios' },
  { titulo: '🤝 Colaboração', texto: 'Trabalho em equipe e comunicação efetiva' },
]

const softSkills: [string, number][] = [
  ['Comunicação', 5],
  ['Trabalho em Equipe', 5],
  ['Resolução de Problemas', 5],
  ['Liderança', 4],
  ['Adaptabilidade', 5],
]

const hardSkills = [
  { titulo: 'Frontend', texto: 'HTML • CSS • JavaScript' },
  { titulo: 'Backend', texto: 'Node.js • Java' },
  { titulo: 'Ferramentas', texto: 'Git/GitHub • VS Code • Figma • Docker' },
  { titulo: 'Metodologias', texto: 'Agile • Scrum • Clean Code • TDD • SOLID Principles' },
]

const hobbies = [
  { icone: '🎮', titulo: 'Games', texto: 'Free Fire, CS:GO e jogos de estratégia' },
  { icone: '🎵', titulo: 'Música', texto: 'Ouvir música e tocar instrumentos' },
  { icone: '📚', titulo: 'Leitura', texto: 'Livros de tecnologia e desenvolvimento pessoal' },
  { icone: '💻', titulo: 'Coding', texto: 'Programação e desenvolvimento de projetos' },
]

const lazer = [
  { icone: '🏖️', titulo: 'Viagens', texto: 'Conhecer novos lugares e culturas' },
  { icone: '🍕', titulo: 'Gastronomia', texto: 'Explorar novos restaurantes e receitas' },
  { icone: '🏃', titulo: 'Esportes', texto: 'Exercício físico e bem-estar' },
  { icone: '🎬', titulo: 'Cinema', texto: 'Assistir filmes e séries' },
]

type Painel = { titulo: string; classe?: string; conteudo: ReactNode }

/** Painéis do portfólio HTML que não têm equivalente no Next (continuam no estilo original). */
export const PAINEIS: Record<PainelId, Painel> = {
  objetivos: {
    titulo: 'Objetivos',
    conteudo: objetivos.map((o, i) => (
      <div className="objetivo-card" key={o.titulo}>
        <div className="objetivo-numero">{i + 1}</div>
        <h3>{o.titulo}</h3>
        <p>{o.texto}</p>
      </div>
    )),
  },
  missao: {
    titulo: 'Missão',
    classe: 'missao-conteudo',
    conteudo: (
      <>
        <p className="missao-texto">
          Minha missão é criar soluções tecnológicas inovadoras e impactantes que resolvam problemas
          reais. Busco ser um desenvolvedor responsável, criativo e sempre disposto a aprender novas
          tecnologias para entregar produtos de alta qualidade que façam diferença na vida das pessoas.
        </p>
        <div className="missao-valores">
          {valores.map((v) => (
            <div className="valor" key={v.titulo}>
              <h4>{v.titulo}</h4>
              <p>{v.texto}</p>
            </div>
          ))}
        </div>
      </>
    ),
  },
  soft: {
    titulo: 'Soft Skills',
    conteudo: softSkills.map(([nome, estrelas]) => (
      <div className="soft-skill" key={nome}>
        <h3>{nome}</h3>
        <div className="skill-level">
          {Array.from({ length: estrelas }, (_, i) => (
            <span className="level-star" key={i}>
              ⭐
            </span>
          ))}
        </div>
      </div>
    )),
  },
  hard: {
    titulo: 'Hard Skills',
    conteudo: hardSkills.map((s) => (
      <div className="hard-skill" key={s.titulo}>
        <h3>{s.titulo}</h3>
        <p>{s.texto}</p>
      </div>
    )),
  },
  hobbies: {
    titulo: 'Hobbies',
    conteudo: hobbies.map((h) => (
      <div className="hobby-card" key={h.titulo}>
        <div className="hobby-icon">{h.icone}</div>
        <h3>{h.titulo}</h3>
        <p>{h.texto}</p>
      </div>
    )),
  },
  lazer: {
    titulo: 'Lazer',
    conteudo: lazer.map((l) => (
      <div className="lazer-card" key={l.titulo}>
        <div className="lazer-emoji">{l.icone}</div>
        <h3>{l.titulo}</h3>
        <p>{l.texto}</p>
      </div>
    )),
  },
}
