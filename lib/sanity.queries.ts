import groq from 'groq'

const postFields = groq`
  _id,
  title,
  date,
  _updatedAt,
  excerpt,
  coverImage,
  "slug": slug.current,
  "author": author->{name, picture},
  destaque,
`

export const settingsQuery = groq`*[_type == "settings"][0]`

export const indexQuery = groq`
*[_type == "post"] | order(date desc, _updatedAt desc) [0...15] {
  ${postFields}
}`

// Home: destaques 1, 2 e 3 marcados no editor + os mais recentes.
// Se duas materias tiverem a mesma posicao, vale a mais recente (data de publicacao).
export const homePostsQuery = groq`
{
  "destaque1": *[_type == "post" && destaque == "1"] | order(date desc, _updatedAt desc) [0] {
    ${postFields}
  },
  "destaque2": *[_type == "post" && destaque == "2"] | order(date desc, _updatedAt desc) [0] {
    ${postFields}
  },
  "destaque3": *[_type == "post" && destaque == "3"] | order(date desc, _updatedAt desc) [0] {
    ${postFields}
  },
  "recentes": *[_type == "post"] | order(date desc, _updatedAt desc) [0...18] {
    ${postFields}
  }
}`

export interface HomePostsResult {
  destaque1?: Post | null
  destaque2?: Post | null
  destaque3?: Post | null
  recentes?: Post[]
}

/**
 * Monta a lista da home: posicoes 1-3 com os destaques marcados,
 * posicao vazia recebe o post mais recente que ainda nao apareceu,
 * e o resto segue por data (ate 15 no total).
 */
export function arrangeHomePosts(result: HomePostsResult | null | undefined): Post[] {
  const recentes = result?.recentes ?? []
  const marcados = [result?.destaque1, result?.destaque2, result?.destaque3]
  const usados = new Set(
    marcados.filter((p): p is Post => Boolean(p?._id)).map((p) => p._id),
  )
  const fila = recentes.filter((p) => !usados.has(p._id))

  const topo: Post[] = []
  for (const marcado of marcados) {
    const post = marcado?._id ? marcado : fila.shift()
    if (post) topo.push(post)
  }

  return [...topo, ...fila].slice(0, 15)
}

export const postAndMoreStoriesQuery = groq`
{
  "post": *[_type == "post" && slug.current == $slug] | order(_updatedAt desc) [0] {
    content,
    ${postFields}
  },
  "morePosts": *[_type == "post" && slug.current != $slug] | order(date desc, _updatedAt desc) [0...6] {
    content,
    ${postFields}
  }
}`

export const postCountQuery = groq`count(*[_type == "post"])`

export const fikspertoPageQuery = groq`
*[_type == "post"] | order(date desc, _updatedAt desc) [$start...$end] {
  ${postFields}
}`

export const sitemapPostsQuery = groq`
*[_type == "post" && defined(slug.current)] | order(date desc, _updatedAt desc) {
  "slug": slug.current,
  _updatedAt
}`

export const postSlugsQuery = groq`
*[_type == "post" && defined(slug.current)][].slug.current
`

export const postBySlugQuery = groq`
*[_type == "post" && slug.current == $slug][0] {
  ${postFields}
}
`

export const revistaQuery = groq`
*[_type == "revista" && ativa == true] | order(_createdAt desc) [0] {
  _id,
  titulo,
  edicao,
  capa,
  descricao,
  linkCompra,
  materias[] { titulo },
  esgotada,
  "materiaDestaque": materiaDestaque->{
    ${postFields}
  }
}
`

export const todasRevistasQuery = groq`
*[_type == "revista"] | order(edicao desc) {
  _id,
  titulo,
  edicao,
  capa,
  descricao,
  linkCompra,
  ativa,
  esgotada,
  materias[] { titulo }
}
`

export const eventosQuery = groq`
*[_type == "evento"] | order(dates[0].date asc) {
  _id,
  title,
  dates[]{ date, endDate, cities },
  linkInscricao,
  linkMateria,
  linkAtivo,
  "image": image.asset->url,
}
`

export interface Author {
  name?: string
  picture?: any
}

export interface Post {
  _id: string
  title?: string
  coverImage?: any
  date?: string
  _updatedAt?: string
  excerpt?: string
  author?: Author
  slug?: string
  content?: any
  destaque?: '1' | '2' | '3' | null
}

export interface Materia {
  titulo?: string
}

export interface Revista {
  _id: string
  titulo?: string
  edicao?: string
  capa?: any
  descricao?: string
  linkCompra?: string
  ativa?: boolean
  esgotada?: boolean
  materias?: Materia[]
  materiaDestaque?: Post
}

export interface Settings {
  title?: string
  description?: any[]
  ogImage?: {
    title?: string
  }
}

export interface EventoDate {
  date: string
  endDate?: string
  cities: string
}

export interface Evento {
  _id: string
  title: string
  dates: EventoDate[]
  image: string
  linkInscricao?: string
  linkMateria?: string
  linkAtivo?: 'inscricao' | 'materia'
}
