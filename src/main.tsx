import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { mockApi } from './lib/mockApi'
import { initTheme } from './store/themeStore'

import './index.css'

if (!(window as unknown as { api?: unknown }).api) {
  ;(window as unknown as { api: unknown }).api = mockApi
}

initTheme()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
