import { useState, useMemo } from 'react'
import { Copy, Check, AlertTriangle, CheckCircle } from 'lucide-react'

function base64UrlDecode(str: string): string {
  let s = str.replace(/-/g, '+').replace(/_/g, '/')
  while (s.length % 4) s += '='
  return atob(s)
}

function parseJwt(token: string) {
  try {
    const parts = token.trim().split('.')
    if (parts.length !== 3) return { error: 'JWT必须包含3个部分（用.分隔）' }
    const header = JSON.parse(base64UrlDecode(parts[0]))
    const payload = JSON.parse(base64UrlDecode(parts[1]))
    let expired = false
    if (payload.exp) { expired = payload.exp * 1000 < Date.now() }
    return { header, payload, signature: parts[2], expired, error: null }
  } catch (e: any) {
    return { error: '无效的JWT Token: ' + e.message }
  }
}

const SAMPLE_JWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5OTk5OTk5OTl9.4S5J3r9l8_2G6vE1wL8nX7oP5mY3aQ2bR4cT6uW8yI0'

export default function JwtTool() {
  const [token, setToken] = useState(SAMPLE_JWT)
  const [copiedSection, setCopiedSection] = useState('')

  const parsed = useMemo(() => parseJwt(token), [token])
  const copy = (section: string, label: string) => {
    navigator.clipboard.writeText(section)
    setCopiedSection(label)
    setTimeout(() => setCopiedSection(''), 2000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">JWT解码器</h2>
        <p className="text-gray-500 mt-1">粘贴JWT Token，查看Header和Payload内容</p>
      </div>

      <div className="tool-card">
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-1">JWT Token</label>
        <textarea value={token} onChange={e => setToken(e.target.value)} rows={4} className="input-field font-mono text-xs" placeholder="粘贴JWT Token..." />
      </div>

      {parsed.error ? (
        <div className="tool-card border-red-200 dark:border-red-800">
          <div className="flex items-center gap-2 text-red-600"><AlertTriangle size={16} /><span>{parsed.error}</span></div>
        </div>
      ) : (
        <>
          {'expired' in parsed && (
            <div className={`tool-card flex items-center gap-2 ${parsed.expired ? 'border-yellow-300 dark:border-yellow-700' : 'border-green-300 dark:border-green-700'}`}>
              {parsed.expired ? (
                <><AlertTriangle size={16} className="text-yellow-600" /><span className="text-yellow-600">Token已过期</span></>
              ) : (
                <><CheckCircle size={16} className="text-green-600" /><span className="text-green-600">Token未过期</span></>
              )}
            </div>
          )}

          {'header' in parsed && (
            <div className="tool-card border-l-4 border-red-400">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-red-600">Header</h3>
                <button onClick={() => copy(JSON.stringify(parsed.header, null, 2), 'header')} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
                  {copiedSection === 'header' ? <Check size={12} /> : <Copy size={12} />}复制
                </button>
              </div>
              <pre className="bg-gray-900 text-green-400 font-mono text-sm p-3 rounded-lg overflow-x-auto">{JSON.stringify(parsed.header, null, 2)}</pre>
            </div>
          )}

          {'payload' in parsed && (
            <div className="tool-card border-l-4 border-purple-400">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-purple-600">Payload</h3>
                <button onClick={() => copy(JSON.stringify(parsed.payload, null, 2), 'payload')} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
                  {copiedSection === 'payload' ? <Check size={12} /> : <Copy size={12} />}复制
                </button>
              </div>
              <pre className="bg-gray-900 text-green-400 font-mono text-sm p-3 rounded-lg overflow-x-auto">{JSON.stringify(parsed.payload, null, 2)}</pre>
              {'iat' in parsed.payload && parsed.payload.iat && (
                <p className="text-xs text-gray-500 mt-2">签发时间: {new Date(parsed.payload.iat * 1000).toLocaleString('zh-CN')}</p>
              )}
              {'exp' in parsed.payload && parsed.payload.exp && (
                <p className="text-xs text-gray-500">过期时间: {new Date(parsed.payload.exp * 1000).toLocaleString('zh-CN')}</p>
              )}
            </div>
          )}

          {'signature' in parsed && (
            <div className="tool-card border-l-4 border-blue-400">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-blue-600">Signature</h3>
                <button onClick={() => copy(parsed.signature || '', 'sig')} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
                  {copiedSection === 'sig' ? <Check size={12} /> : <Copy size={12} />}复制
                </button>
              </div>
              <code className="bg-gray-900 text-blue-400 font-mono text-sm p-3 rounded-lg block overflow-x-auto">{parsed.signature}</code>
            </div>
          )}
        </>
      )}
    </div>
  )
}
