import { useState, useMemo } from 'react'
import { Copy, Check, Upload } from 'lucide-react'

async function computeHash(data: BufferSource, algo: string): Promise<string> {
  const hash = await crypto.subtle.digest(algo, data)
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export default function HashTool() {
  const [input, setInput] = useState('Hello World')
  const [fileHash, setFileHash] = useState<Record<string, string> | null>(null)
  const [copied, setCopied] = useState('')

  const textHashes = useMemo(() => {
    const encoder = new TextEncoder()
    const data = encoder.encode(input)
    return {
      'MD5': '(浏览器不支持MD5)',
      'SHA-1': '(计算中...)',
      'SHA-256': '(计算中...)',
      'SHA-512': '(计算中...)',
    }
  }, [input])

  const [hashes, setHashes] = useState<Record<string, string>>({})

  // Compute hashes
  useMemo(() => {
    const encoder = new TextEncoder()
    const data = encoder.encode(input)
    Promise.all([
      computeHash(data, 'SHA-1'),
      computeHash(data, 'SHA-256'),
      computeHash(data, 'SHA-512'),
    ]).then(([sha1, sha256, sha512]) => {
      setHashes({ 'SHA-1': sha1, 'SHA-256': sha256, 'SHA-512': sha512 })
    })
  }, [input])

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const buffer = await file.arrayBuffer()
    const [sha1, sha256, sha512] = await Promise.all([
      computeHash(buffer, 'SHA-1'),
      computeHash(buffer, 'SHA-256'),
      computeHash(buffer, 'SHA-512'),
    ])
    setFileHashes({ 'SHA-1': sha1, 'SHA-256': sha256, 'SHA-512': sha512 })
  }

  function setFileHashes(h: Record<string, string>) { setFileHash(h) }

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    setCopied(label)
    setTimeout(() => setCopied(''), 2000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Hash生成器</h2>
        <p className="text-gray-500 mt-1">生成SHA-1/SHA-256/SHA-512哈希值，支持文件</p>
      </div>

      <div className="tool-card">
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-1">输入文本</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} rows={3} className="input-field font-mono text-sm" placeholder="输入要计算哈希的文本..." />
      </div>

      <div className="tool-card">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">文本哈希结果</h3>
        <div className="space-y-3">
          {Object.entries(hashes).map(([algo, hash]) => (
            <div key={algo} className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500 w-16 shrink-0">{algo}</span>
              <code className="flex-1 bg-gray-900 text-green-400 font-mono text-xs p-2 rounded overflow-x-auto">{hash}</code>
              <button onClick={() => copy(hash, algo)} className="shrink-0">
                {copied === algo ? <Check size={14} className="text-green-500" /> : <Copy size={14} className="text-gray-400 hover:text-gray-600" />}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="tool-card">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">文件哈希（拖拽或选择文件）</h3>
        <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 cursor-pointer hover:border-blue-400 transition-colors">
          <Upload size={20} className="text-gray-400" />
          <span className="text-sm text-gray-500">点击选择文件</span>
          <input type="file" onChange={handleFile} className="hidden" />
        </label>
        {fileHash && (
          <div className="mt-3 space-y-3">
            {Object.entries(fileHash).map(([algo, hash]) => (
              <div key={algo} className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-500 w-16 shrink-0">{algo}</span>
                <code className="flex-1 bg-gray-900 text-green-400 font-mono text-xs p-2 rounded overflow-x-auto">{hash}</code>
                <button onClick={() => copy(hash, 'file-' + algo)} className="shrink-0">
                  {copied === 'file-' + algo ? <Check size={14} className="text-green-500" /> : <Copy size={14} className="text-gray-400" />}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
