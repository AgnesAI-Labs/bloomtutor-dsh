/**
 * BloomTutor — 一对一的 AI 苏格拉底导师 skill 包。
 *
 * `apply` 时扫描随包内置的 `skills/` 目录，读取每个 `SKILL.md` 的
 * frontmatter（name / description）与正文，并通过 AGH 的 `ctx.skills`
 * 表面注册；若某个 skill 目录下带有 `references/` 参考资料，则把这些
 * 资料全文以附录形式并入正文，使 skill 在 AGH 中自包含、无需再读外部文件。
 *
 * @module bloomtutor-dsh
 */

import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(fileURLToPath(import.meta.url))
const REFERENCES_NOTE =
  '> 以下参考资料全文已随 skill 内置（AGH 以正文形式提供）；正文中提到的 `references/<文件>` 即对应下面的同名小节。'

/** 去掉 YAML 标量两侧的引号。 */
function unquote(value) {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

/** 读取 `SKILL.md` 顶部 frontmatter 中的 name / description，返回正文。 */
function parseSkill(text) {
  const src = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const meta = {}
  if (!src.startsWith('---')) return { meta, body: text }
  const end = src.indexOf('\n---', 3)
  if (end === -1) return { meta, body: text }
  const body = src.slice(end + 4).replace(/^\n+/, '')
  for (const line of src.slice(3, end).split('\n')) {
    const match = /^([A-Za-z0-9_-]+):[ \t]*(.*)$/.exec(line)
    if (!match) continue
    meta[match[1]] = unquote(match[2])
  }
  return { meta, body }
}

/** 递归收集 `dir` 下的 SKILL.md，按路径排序保证输出稳定。 */
function collectSkillFiles(dir) {
  const found = []
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return found
  }
  for (const entry of [...entries].sort((a, b) => a.name.localeCompare(b.name))) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) found.push(...collectSkillFiles(full))
    else if (entry.isFile() && entry.name === 'SKILL.md') found.push(full)
  }
  return found
}

/** 读取同目录 `references/*.md` 全部内容，拼成附录。 */
function readReferences(skillDir) {
  const refDir = join(skillDir, 'references')
  let names
  try {
    names = readdirSync(refDir).filter((name) => name.endsWith('.md')).sort()
  } catch {
    return ''
  }
  if (names.length === 0) return ''
  const parts = ['', '', '---', '', REFERENCES_NOTE]
  for (const name of names) {
    let text
    try {
      text = readFileSync(join(refDir, name), 'utf8').replace(/\r\n/g, '\n').trim()
    } catch {
      continue
    }
    parts.push('', `## references/${name.replace(/\.md$/, '')}`, '', text)
  }
  return parts.join('\n')
}

/** 注册包里所有 skill。 */
export function apply(ctx) {
  for (const file of collectSkillFiles(join(ROOT, 'skills'))) {
    const { meta, body } = parseSkill(readFileSync(file, 'utf8'))
    const name = (meta.name || '').trim()
    const description = (meta.description || '').trim()
    if (!name || !description) continue
    ctx.skills.register({
      name,
      description,
      body: `${body.trim()}${readReferences(dirname(file))}`,
    })
  }
}

export default apply
