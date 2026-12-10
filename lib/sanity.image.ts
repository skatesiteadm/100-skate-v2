import createImageUrlBuilder from '@sanity/image-url'
import { dataset, projectId } from 'lib/sanity.api'

const imageBuilder = createImageUrlBuilder({ projectId, dataset })

export const urlForImage = (source: any) =>
  imageBuilder.image(source).auto('format').fit('max')

// Imagem para links compartilhados (Open Graph / Twitter): 1200x630 em JPG,
// sem auto=format, porque nem todo leitor de link aceita WebP/AVIF.
export const urlForOgImage = (source: any): string | undefined => {
  if (!source?.asset) return undefined
  try {
    return imageBuilder
      .image(source)
      .width(1200)
      .height(630)
      .fit('crop')
      .format('jpg')
      .quality(85)
      .url()
  } catch {
    return undefined
  }
}
