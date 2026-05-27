export type RefToken
  = | { type: 'text', value: string, start: number }
    | { type: 'taskRef', seqNum: number, raw: string, start: number }
    | { type: 'questionRef', seqNum: number, raw: string, start: number }

export function parseRefs(text: string): RefToken[] {
  const tokens: RefToken[] = []
  const pattern = /([#?])(\d+)/g
  let last = 0
  for (const match of text.matchAll(pattern)) {
    if (match.index > last)
      tokens.push({ type: 'text', value: text.slice(last, match.index), start: last })
    if (match[1] === '#') {
      tokens.push({ type: 'taskRef', seqNum: Number.parseInt(match[2]), raw: match[0], start: match.index })
    }
    else {
      tokens.push({ type: 'questionRef', seqNum: Number.parseInt(match[2]), raw: match[0], start: match.index })
    }
    last = match.index + match[0].length
  }
  if (last < text.length)
    tokens.push({ type: 'text', value: text.slice(last), start: last })
  return tokens
}
