import { useState } from 'react'
import { Copy, Check, ArrowDown, ArrowUp } from 'lucide-react'

export default function UrlTool() {
  const [input, setInput] = useState('https://example.com/path?name=张三&age=25&tag=前端开发#section1')
  const [mode, setMode] = useState<'encode' | 'decode' | 'parse'>('parse')
  const [copied, setCopied] = useState(false)

  const result = (() => {
    try {
      if (mode === 'encode') return { text: encodeURIComponent(input), error: null }
      if (mode === 'decode') return { text: decodeURIComponent(input), error: null }
      const url = new URL(input)
      const params: Record<string, string> = {}
      url.searchParams.forEach((v, k) => { params[k] = v })
      return {
        text: JSON.stringify({ protocol: url.protocol, host: url.host, pathname: url.pathname, search: url.search, hash: url.hash, params }, null, 2),
        error: null
      }
    } catch (e: any) { return { text: '', error: e.message } }
  })()

  const copy = () => { navigator.clipboard.writeText(result.text); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">URL编解码工具</h2>
        <p className="text-gray-500 mt-1">URL编码、解码、解析查询参数</p>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setMode('encode')} className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'encode' ? 'bg-blue-600 text-white' : 'btn-secondary'}`}>
          <ArrowUp size={14} />编码
        </button>
        <button onClick={() => setMode('decode')} className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'decode' ? 'bg-blue-600 text-white' : 'btn-secondary'}`}>
          <ArrowDown size={14} />解码
        </button>
        <button onClick={() => setMode('parse')} className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${mode === 'parse' ? 'bg-blue-600 text-white' : 'btn-secondary'}`}>
          解析URL
        </button>
      </div>

      <div className="tool-card">
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-1">输入</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} rows={3} className="input-field font-mono text-sm" placeholder="输入URL或文本..." />
      </div>

      <div className="tool-card">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">结果</h3>
          <button onClick={copy} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
            {copied ? <Check size={14} /> : <Copy size={14} />}{copied ? '已复制' : '复制'}
          </button>
        </div>
        {result.error ? (
          <p className="text-red-500 text-sm">{result.error}</p>
        ) : (
          <pre className="bg-gray-900 text-green-400 font-mono text-sm p-3 rounded-lg overflow-x-auto whitespace-pre-wrap">{result.text}</pre>
        )}
      </div>
    </div>
  )
}
