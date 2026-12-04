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
`

export const settingsQuery = groq`*[_type == "settings"][0]`

export const indexQuery = groq`
*[_type == "post"] | order(date desc, _updatedAt desc) [0...15] {
  ${postFields}
}`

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
