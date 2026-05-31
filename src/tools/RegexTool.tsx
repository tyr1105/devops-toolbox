import { useState, useMemo } from 'react'
import { Copy, Check } from 'lucide-react'

const EXAMPLES = [
  { label: '邮箱', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', flag: 'g' },
  { label: 'URL', pattern: 'https?://[\\w\\-]+(\\.[\\w\\-]+)+[\\w\\-.,@?^=%&:/~+#]*', flag: 'g' },
  { label: '手机号', pattern: '1[3-9]\\d{9}', flag: 'g' },
  { label: 'IP地址', pattern: '\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}', flag: 'g' },
  { label: '日期', pattern: '\\d{4}[-/]\\d{2}[-/]\\d{2}', flag: 'g' },
  { label: 'HTML标签', pattern: '<[^>]+>', flag: 'g' },
]

export default function RegexTool() {
  const [pattern, setPattern] = useState('[a-z]+')
  const [flags, setFlags] = useState('g')
  const [testStr, setTestStr] = useState('Hello World 123 foo bar baz\n测试中文 abc@example.com\nhttps://example.com 192.168.1.1')
  const [copied, setCopied] = useState(false)

  const result = useMemo(() => {
    try {
      const re = new RegExp(pattern, flags)
      const matches: { match: string; index: number; groups: string[] }[] = []
      let m
      const re2 = new RegExp(pattern, flags)
      while ((m = re2.exec(testStr)) !== null) {
        matches.push({ match: m[0], index: m.index, groups: m.slice(1) })
        if (!flags.includes('g')) break
        if (m[0].length === 0) { re2.lastIndex++ }
      }
      const highlighted = testStr.split(re).length > 1 ? testStr.replace(re, '<mark class="bg-yellow-200 dark:bg-yellow-800 rounded px-0.5">$&</mark>') : testStr
      return { matches, highlighted, error: null }
    } catch (e: any) {
      return { matches: [], highlighted: testStr, error: e.message }
    }
  }, [pattern, flags, testStr])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">正则表达式测试器</h2>
        <p className="text-gray-500 mt-1">实时测试正则表达式，高亮匹配结果</p>
      </div>

      <div className="tool-card">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">常用模板</h3>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map(ex => (
            <button key={ex.label} onClick={() => { setPattern(ex.pattern); setFlags(ex.flag) }} className="btn-secondary text-xs">{ex.label}</button>
          ))}
        </div>
      </div>

      <div className="tool-card space-y-3">
        <div>
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-1">正则表达式</label>
          <div className="flex gap-2">
            <div className="flex-1 flex items-center bg-gray-900 rounded-lg overflow-hidden">
              <span className="text-green-400 font-mono px-2">/</span>
              <input type="text" value={pattern} onChange={e => setPattern(e.target.value)} className="flex-1 bg-transparent text-green-400 font-mono px-1 py-2 outline-none" />
              <span className="text-green-400 font-mono px-2">/</span>
              <input type="text" value={flags} onChange={e => setFlags(e.target.value)} className="w-16 bg-transparent text-yellow-400 font-mono px-2 py-2 outline-none" />
            </div>
            <button onClick={() => { navigator.clipboard.writeText(`/${pattern}/${flags}`); setCopied(true); setTimeout(() => setCopied(false), 2000) }} className="btn-secondary">
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
        </div>
        {result.error && <p className="text-red-500 text-sm">错误: {result.error}</p>}
      </div>

      <div className="tool-card">
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-1">测试字符串</label>
        <textarea value={testStr} onChange={e => setTestStr(e.target.value)} rows={5} className="input-field font-mono" placeholder="输入测试文本..." />
      </div>

      <div className="tool-card">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">匹配结果 <span className="text-blue-500">({result.matches.length} 个匹配)</span></h3>
        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 font-mono text-sm whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: result.highlighted }} />
      </div>

      {result.matches.length > 0 && (
        <div className="tool-card">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">匹配详情</h3>
          <div className="space-y-2">
            {result.matches.map((m, i) => (
              <div key={i} className="flex items-center gap-3 text-sm bg-gray-50 dark:bg-gray-900 rounded-lg p-2">
                <span className="text-gray-400 w-8 text-right">#{i + 1}</span>
                <span className="text-green-600 dark:text-green-400 font-mono">"{m.match}"</span>
                <span className="text-gray-400">位置 {m.index}</span>
                {m.groups.length > 0 && <span className="text-blue-500">分组: [{m.groups.map(g => `"${g}"`).join(', ')}]</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
