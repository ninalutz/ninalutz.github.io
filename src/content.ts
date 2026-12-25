// Loads the text in content/. Files are checked by scripts/content-plugin.ts.
import bioText from '../content/bio.md?raw'
import newsData from '../content/news.yaml'
import pagesData from '../content/pages.yaml'
import publicationsData from '../content/publications.yaml'
import researchData from '../content/research.yaml'
import type { newsTagNames, researchColors } from './content-options'

export type NewsTag = (typeof newsTagNames)[number]
export type ResearchTheme = (typeof researchColors)[number]
export type NewsItem = { date: string; text: string; tags: NewsTag[] }
type ResearchArea = { title: string; color: ResearchTheme; summary: string; body: string; links: { text: string; url: string }[] }
type Publication = { id: string; year: number; venue: string; title: string; authors: string; url: string; award?: string }
type PageText = Record<
  'research_intro' | 'publications_intro' | 'cv_intro' | 'footer' | 'living_cv_link' | 'pdf_cv_link' | 'pdf_cv_updated' | 'email_link' | 'linkedin_link',
  string
>

const slugify = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const bio = bioText
// Tags always display alphabetically, whatever order they are typed in.
export const news = (newsData as NewsItem[]).map(item => ({ ...item, tags: [...item.tags].sort((a, b) => a.localeCompare(b)) }))
export const pageText = pagesData as PageText
export const publications = publicationsData as Publication[]
export const areas = (researchData as ResearchArea[]).map(area => ({ ...area, id: slugify(area.title) }))
