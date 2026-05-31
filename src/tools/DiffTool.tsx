import { useState, useMemo } from 'react'

interface DiffLine {
  type: 'same' | 'add' | 'remove'
  content: string
  lineNum1: number
  lineNum2: number
}

function diffText(text1: string, text2: string): DiffLine[] {
  const lines1 = text1.split('\n')
  const lines2 = text2.split('\n')
  const result: DiffLine[] = []
  const maxLen = Math.max(lines1.length, lines2.length)
  let n1 = 0, n2 = 0
  for (let i = 0; i < maxLen; i++) {
    const l1 = lines1[i]
    const l2 = lines2[i]
    if (l1 === l2) {
      n1++; n2++
      result.push({ type: 'same', content: l1 || '', lineNum1: n1, lineNum2: n2 })
    } else {
      if (l1 !== undefined) { n1++; result.push({ type: 'remove', content: l1, lineNum1: n1, lineNum2: 0 }) }
      if (l2 !== undefined) { n2++; result.push({ type: 'add', content: l2, lineNum1: 0, lineNum2: n2 }) }
    }
  }
  return result
}

export default function DiffTool() {
  const [text1, setText1] = useState('function hello() {\n  console.log("Hello");\n  return true;\n}')
  const [text2, setText2] = useState('function hello(name: string) {\n  console.log(`Hello ${name}`);\n  return true;\n}')

  const diff = useMemo(() => diffText(text1, text2), [text1, text2])
  const stats = useMemo(() => {
    const added = diff.filter(d => d.type === 'add').length
    const removed = diff.filter(d => d.type === 'remove').length
    const same = diff.filter(d => d.type === 'same').length
    return { added, removed, same }
  }, [diff])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">文本对比工具</h2>
        <p className="text-gray-500 mt-1">对比两段文本的差异，逐行高亮显示</p>
      </div>

      <div className="flex gap-4 text-sm">
        <span className="text-green-600">+{stats.added} 新增</span>
        <span className="text-red-600">-{stats.removed} 删除</span>
        <span className="text-gray-500">{stats.same} 相同</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="tool-card">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-1">原始文本</label>
          <textarea value={text1} onChange={e => setText1(e.target.value)} rows={8} className="input-field font-mono text-sm" placeholder="粘贴原始文本..." />
        </div>
        <div className="tool-card">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-1">修改后文本</label>
          <textarea value={text2} onChange={e => setText2(e.target.value)} rows={8} className="input-field font-mono text-sm" placeholder="粘贴修改后的文本..." />
        </div>
      </div>

      <div className="tool-card">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">对比结果</h3>
        <div className="bg-gray-900 rounded-lg overflow-hidden font-mono text-sm">
          {diff.map((line, i) => (
            <div key={i} className={`flex ${line.type === 'add' ? 'bg-green-900/30' : line.type === 'remove' ? 'bg-red-900/30' : ''}`}>
              <span className="w-10 text-right pr-2 text-gray-600 select-none shrink-0 py-0.5">
                {line.type !== 'add' ? line.lineNum1 : ''}
              </span>
              <span className="w-10 text-right pr-2 text-gray-600 select-none shrink-0 py-0.5">
                {line.type !== 'remove' ? line.lineNum2 : ''}
              </span>
              <span className="w-4 text-center shrink-0 py-0.5">
                {line.type === 'add' ? <span className="text-green-400">+</span> : line.type === 'remove' ? <span className="text-red-400">-</span> : ' '}
              </span>
              <span className={`py-0.5 ${line.type === 'add' ? 'text-green-300' : line.type === 'remove' ? 'text-red-300' : 'text-gray-400'}`}>
                {line.content}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
