import MarkdownIt from 'markdown-it'

const md = new MarkdownIt()

export const extractLinks = (content: string): string[] => {
  const links: string[] = []
  
  // Extract WikiLinks: [[Link Name]]
  const wikiLinkRegex = /\[\[(.*?)\]\]/g
  let match
  while ((match = wikiLinkRegex.exec(content)) !== null) {
    links.push(match[1])
  }

  // Extract standard Markdown links: [text](url)
  // We only care about relative/internal links for the graph
  const tokens = md.parse(content, {})
  
  const walkTokens = (tokens: any[]) => {
    for (const token of tokens) {
      if (token.type === 'inline' && token.children) {
        for (const child of token.children) {
          if (child.type === 'link_open') {
            const href = child.attrs.find((attr: any) => attr[0] === 'href')?.[1]
            if (href && !href.startsWith('http')) {
              links.push(href)
            }
          }
        }
      }
      if (token.children) {
        walkTokens(token.children)
      }
    }
  }

  walkTokens(tokens)
  
  return [...new Set(links)]
}
