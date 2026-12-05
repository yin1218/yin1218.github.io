import type { MDXComponents } from 'mdx/types'
import BeyondResearch from './BeyondResearch'
import Image from './Image'
import SportsSection from './SportsSection'
import CustomLink from './Link'
import TableWrapper from './TableWrapper'

export const components: MDXComponents = {
  BeyondResearch,
  SportsSection,
  Link: CustomLink,
  Image,
  a: CustomLink,
  table: TableWrapper,
  // Inserted into every MDX file by remarkEssayParts; only essay pages give them something to show.
  EssayToc: () => null,
  EssayMeta: () => null,
  EssayReadingTime: () => null,
  EssayShare: () => null,
}
