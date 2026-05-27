import type { GitCommit, GitStatus } from '@shared/types'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { ipcMain } from 'electron'
import { projectQueries } from '../db/queries/projects'

const exec = promisify(execFile)

const ITEM_ID_RE = /\b[TBRCH]-\d+\b/g

async function git(cwd: string, args: string[]): Promise<string> {
  const { stdout } = await exec('git', args, { cwd, timeout: 5000 })
  return stdout.trim()
}

async function getRootPath(projectId: string): Promise<string | null> {
  const project = projectQueries.getById(projectId)
  return project?.rootPath ?? null
}

export function registerGitHandlers() {
  ipcMain.handle('git:getStatus', async (_e, projectId: string): Promise<GitStatus | null> => {
    const rootPath = await getRootPath(projectId)
    if (!rootPath)
      return null
    try {
      const [branch, diffCount, aheadBehind] = await Promise.allSettled([
        git(rootPath, ['rev-parse', '--abbrev-ref', 'HEAD']),
        git(rootPath, ['diff', '--name-only', 'HEAD']).then(s => s ? s.split('\n').length : 0).catch(() => 0),
        git(rootPath, ['rev-list', '--left-right', '--count', '@{u}...HEAD']).catch(() => '0\t0'),
      ])
      const branchName = branch.status === 'fulfilled' ? branch.value : null
      const changed = diffCount.status === 'fulfilled' ? (diffCount.value as number) : 0
      const [behind = 0, ahead = 0] = aheadBehind.status === 'fulfilled'
        ? (aheadBehind.value as string).split('\t').map(Number)
        : [0, 0]
      return { branch: branchName, filesChanged: changed, ahead, behind }
    }
    catch {
      return null
    }
  })

  ipcMain.handle('git:getLog', async (_e, projectId: string, limit = 20): Promise<GitCommit[]> => {
    const rootPath = await getRootPath(projectId)
    if (!rootPath)
      return []
    try {
      const out = await git(rootPath, ['log', `--format=%H|%h|%s|%an|%ct`, `-${limit}`])
      if (!out)
        return []
      return out.split('\n').map((line): GitCommit => {
        const [sha, shortSha, message, author, dateStr] = line.split('|')
        const linkedItemIds = [...(message ?? '').matchAll(ITEM_ID_RE)].map(match => match[0])
        return { sha, shortSha, message: message ?? '', author: author ?? '', date: Number(dateStr) * 1000, linkedItemIds }
      })
    }
    catch {
      return []
    }
  })
}
