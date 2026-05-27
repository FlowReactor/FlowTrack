import type { BrowserWindow } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { app, screen } from 'electron'

interface WindowState {
  x?: number
  y?: number
  width: number
  height: number
  isMaximized: boolean
}

const DEFAULT: WindowState = { width: 1280, height: 800, isMaximized: false }

function stateFile() {
  return path.join(app.getPath('userData'), 'window-state.json')
}

export function loadWindowState(): WindowState {
  try {
    const raw = fs.readFileSync(stateFile(), 'utf8')
    return { ...DEFAULT, ...JSON.parse(raw) }
  }
  catch {
    return DEFAULT
  }
}

function isOnScreen(state: WindowState): boolean {
  if (state.x == null || state.y == null)
    return false
  const displays = screen.getAllDisplays()
  return displays.some((d) => {
    const b = d.bounds
    return state.x! >= b.x && state.y! >= b.y && state.x! < b.x + b.width && state.y! < b.y + b.height
  })
}

export function watchWindowState(win: BrowserWindow): void {
  function save() {
    if (win.isDestroyed())
      return
    const isMaximized = win.isMaximized()
    const state: WindowState = isMaximized
      ? { ...loadWindowState(), isMaximized: true }
      : { ...win.getBounds(), isMaximized: false }
    try {
      fs.writeFileSync(stateFile(), JSON.stringify(state))
    }
    catch {
      /* ignore */
    }
  }

  win.on('resize', save)
  win.on('move', save)
  win.on('close', save)
}

export function applyWindowState(win: BrowserWindow, state: WindowState): void {
  if (isOnScreen(state) && state.x != null && state.y != null) {
    win.setPosition(state.x, state.y)
  }
  win.setSize(state.width, state.height)
  if (state.isMaximized)
    win.maximize()
}
