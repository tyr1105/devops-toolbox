import { Routes, Route, NavLink } from 'react-router-dom'
import { Clock, RegexIcon, KeyRound, Link2, Hash, GitCompareArrows } from 'lucide-react'
import CronTool from './tools/CronTool'
import RegexTool from './tools/RegexTool'
import JwtTool from './tools/JwtTool'
import UrlTool from './tools/UrlTool'
import HashTool from './tools/HashTool'
import DiffTool from './tools/DiffTool'

const tools = [
  { path: '/', name: 'Cron', icon: Clock, component: CronTool },
  { path: '/regex', name: '正则', icon: RegexIcon, component: RegexTool },
  { path: '/jwt', name: 'JWT', icon: KeyRound, component: JwtTool },
  { path: '/url', name: 'URL', icon: Link2, component: UrlTool },
  { path: '/hash', name: 'Hash', icon: Hash, component: HashTool },
  { path: '/diff', name: '对比', icon: GitCompareArrows, component: DiffTool },
]

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">DT</div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">DevOps工具箱</h1>
          </div>
          <nav className="flex gap-1 overflow-x-auto">
            {tools.map(function(tool) {
              var Icon = tool.icon
              return (
                <NavLink
                  key={tool.path}
                  to={tool.path}
                  className={function(param) {
                    return 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ' +
                      (param.isActive
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800')
                  }}
                >
                  <Icon size={16} />
                  <span className="hidden sm:inline">{tool.name}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        <Routes>
          {tools.map(function(tool) {
            var Comp = tool.component
            return <Route key={tool.path} path={tool.path} element={<Comp />} />
          })}
        </Routes>
      </main>

      <footer className="border-t border-gray-200 dark:border-gray-800 py-6 mt-12">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-gray-500">
          DevOps工具箱 - 免费在线开发者工具 | 纯浏览器端运行
        </div>
      </footer>
    </div>
  )
}
