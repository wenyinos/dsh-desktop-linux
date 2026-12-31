/** Check this fork's GitHub Releases for a newer build; never downloads or installs. */

import { gt, valid } from 'semver'

const DEFAULT_REPOSITORY = 'wenyinos/dsh-desktop-linux'
const DEFAULT_TIMEOUT_MS = 10_000
const RELEASE_TAG_PREFIX = 'dsh-v'

/** A published release newer than the installed build, with its manual download page. */
export interface GitHubReleaseUpdate {
  readonly version: string
  readonly url: string
}

/**
 * Result of one release check. `unavailable` collapses every transport, status, and parse failure
 * so an automatic caller can stay silent instead of surfacing a transient network problem.
 */
export type GitHubReleaseCheckResult =
  | ({ readonly kind: 'update' } & GitHubReleaseUpdate)
  | { readonly kind: 'current' }
  | { readonly kind: 'unavailable' }

/**
 * Strip the release tag prefix and return the semantic version it carries.
 * @param tag - GitHub release tag such as `dsh-v0.4.0-rc.1`.
 * @returns Valid version, or undefined for an unrelated or malformed tag.
 */
export function releaseTagVersion(tag: string): string | undefined {
  if (!tag.startsWith(RELEASE_TAG_PREFIX)) return undefined
  const version = valid(tag.slice(RELEASE_TAG_PREFIX.length))
  return version ?? undefined
}

/**
 * Build the public release page URL for one tag.
 * @param tag - GitHub release tag.
 * @param repository - `owner/name` of this fork.
 * @returns Absolute GitHub release page URL.
 */
export function releaseTagUrl(tag: string, repository: string = DEFAULT_REPOSITORY): string {
  return `https://github.com/${repository}/releases/tag/${encodeURIComponent(tag)}`
}

/**
 * Restrict what the shell may open to this fork's https release pages.
 * @param url - Candidate URL from a release feed.
 * @param repository - `owner/name` of this fork.
 * @returns Whether the URL is an https release page of the fixed repository.
 */
export function isAllowedReleaseUrl(url: string, repository: string = DEFAULT_REPOSITORY): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && parsed.hostname === 'github.com'
      && parsed.username === '' && parsed.password === ''
      && parsed.pathname.startsWith(`/${repository}/releases/`)
  } catch { return false }
}

/**
 * Read the tag and page URL of every entry in a GitHub releases Atom feed. The entry title is
 * the release display name ("DeepSeek Harness 0.4.0-rc.2"), so the tag comes from the alternate
 * link's `/releases/tag/<tag>` path instead.
 * @param xml - Feed body.
 * @returns Entries in feed order; malformed entries are skipped.
 */
export function parseReleaseAtom(xml: string): Array<{ tag: string; url: string }> {
  const entries: Array<{ tag: string; url: string }> = []
  for (const match of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/gu)) {
    const body = match[1] ?? ''
    const href = /<link[^>]*rel="alternate"[^>]*href="([^"]+)"/u.exec(body)?.[1]
    if (href === undefined) continue
    const path = /\/releases\/tag\/([^/?#]+)$/u.exec(href)?.[1]
    if (path === undefined) continue
    entries.push({ tag: decodeURIComponent(path), url: href })
  }
  return entries
}

/**
 * Look for the newest release strictly newer than the installed version.
 * @param options - Installed version, repository override, fetch implementation, and timeout.
 * @returns The newest applicable release, `current`, or `unavailable`.
 */
export async function checkGitHubReleaseUpdate(options: {
  readonly currentVersion: string
  readonly repository?: string
  readonly fetch?: typeof fetch
  readonly timeoutMs?: number
}): Promise<GitHubReleaseCheckResult> {
  if (valid(options.currentVersion) === null) return { kind: 'unavailable' }
  const repository = options.repository ?? DEFAULT_REPOSITORY
  const request = options.fetch ?? fetch
  const controller = new AbortController()
  const timeout = setTimeout(() => { controller.abort() }, options.timeoutMs ?? DEFAULT_TIMEOUT_MS)
  try {
    const response = await request(`https://github.com/${repository}/releases.atom`, {
      headers: { accept: 'application/atom+xml', 'user-agent': `dsh-desktop/${options.currentVersion}` },
      signal: controller.signal, redirect: 'follow',
    })
    if (!response.ok) return { kind: 'unavailable' }
    let newest: GitHubReleaseUpdate | undefined
    for (const entry of parseReleaseAtom(await response.text())) {
      const version = releaseTagVersion(entry.tag)
      if (version === undefined || !isAllowedReleaseUrl(entry.url, repository)) continue
      if (!gt(version, options.currentVersion)) continue
      if (newest === undefined || gt(version, newest.version)) newest = { version, url: entry.url }
    }
    return newest === undefined ? { kind: 'current' } : { kind: 'update', ...newest }
  } catch {
    return { kind: 'unavailable' }
  } finally {
    clearTimeout(timeout)
  }
}
