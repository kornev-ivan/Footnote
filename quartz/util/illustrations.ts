import path from "node:path"

export const daySuffix = /[(（](\s*)д(\s*)[)）](\s*\.png)$/iu
const themeSuffix = /[(（]\s*([дн])\s*[)）]\s*(?=\.png$)/iu

export function illustrationNameKey(name: string) {
  return name.normalize("NFC").toLowerCase().replace(themeSuffix, "($1)")
}

export function indexNightIllustrations<T extends string>(files: readonly T[]) {
  const index = new Map<string, T[]>()
  for (const file of files) {
    const name = path.posix.basename(file)
    if (name.match(themeSuffix)?.[1].toLowerCase() !== "н") continue
    const key = illustrationNameKey(name)
    const matches = index.get(key) ?? []
    matches.push(file)
    index.set(key, matches)
  }
  return index
}

export function findNightIllustration<T extends string>(day: string, index: Map<string, T[]>) {
  if (!daySuffix.test(day)) return undefined
  const expected = day.replace(daySuffix, "($1н$2)$3")
  const matches = index.get(illustrationNameKey(path.posix.basename(expected))) ?? []
  const nearby = matches.filter(
    (candidate) => path.posix.dirname(candidate) === path.posix.dirname(day),
  )
  return (
    nearby.find((candidate) => candidate === expected) ??
    (nearby.length === 1 ? nearby[0] : undefined) ??
    (nearby.length === 0 && matches.length === 1 ? matches[0] : undefined)
  )
}

export function resolveIllustrationPath(slug: string, src: string) {
  try {
    return decodeURI(path.posix.join(path.posix.dirname(slug), src))
  } catch {
    return undefined
  }
}

export function relativeIllustrationSrc(slug: string, target: string) {
  return encodeURI(path.posix.relative(path.posix.dirname(slug), target))
}
