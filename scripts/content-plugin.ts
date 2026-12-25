// Turns content/*.yaml into data at build time and explains mistakes in plain words,
// so a typo stops the build instead of publishing a broken page.
import path from 'node:path'
import type { Plugin } from 'vite'
import { parse } from 'yaml'
import { newsTagNames, researchColors } from '../src/content-options'

type Item = Record<string, unknown>

const listFields: Record<string, { text: string[]; label: string }> = {
  'news.yaml': { text: ['date', 'text'], label: 'date' },
  'research.yaml': { text: ['title', 'color', 'summary', 'body'], label: 'title' },
  'publications.yaml': { text: ['id', 'venue', 'title', 'authors', 'url'], label: 'id' },
}
const pageFields = ['research_intro', 'publications_intro', 'cv_intro', 'footer', 'living_cv_link', 'pdf_cv_link', 'pdf_cv_updated', 'email_link', 'linkedin_link']

const isText = (value: unknown) => typeof value === 'string' && value.trim() !== ''

function findProblem(file: string, data: unknown): string | undefined {
  if (file === 'pages.yaml') {
    const missing = pageFields.find(field => !isText((data as Item | null)?.[field]))
    return missing && `"${missing}" is missing or isn't text.`
  }
  const rules = listFields[file]
  if (!rules) return
  if (!Array.isArray(data)) return 'this file should be a list, with each item starting with "- ".'
  for (const [index, item] of (data as (Item | null)[]).entries()) {
    const where = `item ${index + 1}${item?.[rules.label] ? ` (${item[rules.label]})` : ''}`
    const missing = rules.text.find(field => !isText(item?.[field]))
    if (!item || missing) return `${where}: "${missing}" is missing or isn't text.`
    if (file === 'news.yaml') {
      if (!Array.isArray(item.tags)) return `${where}: tags should look like [Speaking, Publication].`
      const bad = item.tags.find(tag => !newsTagNames.includes(tag))
      if (bad !== undefined) return `${where}: "${bad}" isn't a tag. Use: ${newsTagNames.join(', ')}.`
    }
    if (file === 'research.yaml') {
      if (!researchColors.includes(item.color as never)) return `${where}: color should be one of: ${researchColors.join(', ')}.`
      if (!Array.isArray(item.links) || item.links.some(link => !isText(link?.text) || !isText(link?.url))) return `${where}: each link needs a text and a url.`
    }
    if (file === 'publications.yaml' && typeof item.year !== 'number') return `${where}: year should be a number, like 2026.`
  }
}

export function contentPlugin(): Plugin {
  return {
    name: 'site-content',
    transform(source, id) {
      if (!id.endsWith('.yaml')) return
      const file = path.basename(id)
      let data: unknown
      try {
        data = parse(source)
      } catch (error) {
        this.error(`content/${file}: ${(error as Error).message}\nCheck the indentation. If your text contains a colon, put it on its own line under ">-" like the other entries.`)
      }
      const problem = findProblem(file, data)
      if (problem) this.error(`content/${file}: ${problem}`)
      return { code: `export default ${JSON.stringify(data)}`, map: null }
    },
  }
}
