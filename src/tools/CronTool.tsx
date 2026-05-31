import { useState, useMemo } from 'react'
import { Clock, Copy, Check, Info } from 'lucide-react'

const FIELD_NAMES = ['分', '时', '日', '月', '周']
const FIELD_NAMES_EN = ['Minute', 'Hour', 'Day', 'Month', 'Weekday']
const DAYS = ['日', '一', '二', '三', '四', '五', '六']

const PRESETS = [
  { label: '每分钟', cron: '* * * * *' },
  { label: '每小时', cron: '0 * * * *' },
  { label: '每天午夜', cron: '0 0 * * *' },
  { label: '每天早9点', cron: '0 9 * * *' },
  { label: '每周一早9点', cron: '0 9 * * 1' },
  { label: '每月1号', cron: '0 0 1 * *' },
  { label: '每5分钟', cron: '*/5 * * * *' },
  { label: '每15分钟', cron: '*/15 * * * *' },
  { label: '每30分钟', cron: '*/30 * * * *' },
  { label: '工作日早9点', cron: '0 9 * * 1-5' },
  { label: '每天6点和18点', cron: '0 6,18 * * *' },
  { label: '每周一到五整点', cron: '0 * * * 1-5' },
]

function explainCron(parts: string[]): string {
  const [min, hour, day, month, dow] = parts
  const lines: string[] = []
  if (min === '*' && hour === '*' && day === '*' && month === '*' && dow === '*') return '每分钟执行一次'
  if (min.startsWith('*/')) lines.push(`每${min.slice(2)}分钟`)
  else if (min !== '*') lines.push(`在第${min}分钟`)
  if (hour.startsWith('*/')) lines.push(`每${hour.slice(2)}小时`)
  else if (hour.includes(',')) lines.push(`在${hour.split(',').map(h => h + '点').join('和')}`)
  else if (hour.includes('-')) lines.push(`在${hour.replace('-', '点到')}之间`)
  else if (hour !== '*') lines.push(`在${hour}点`)
  if (day.startsWith('*/')) lines.push(`每${day.slice(2)}天`)
  else if (day !== '*') lines.push(`每月${day}号`)
  if (month.startsWith('*/')) lines.push(`每${month.slice(2)}个月`)
  else if (month !== '*') lines.push(`在${month}月`)
  if (dow !== '*') {
    if (dow.includes('-')) { const [s, e] = dow.split('-').map(Number); lines.push(`周${DAYS[s]}到周${DAYS[e]}`) }
    else if (dow.includes(',')) lines.push(`在${dow.split(',').map(d => '周' + DAYS[parseInt(d)]).join('、')}`)
    else lines.push(`每周${DAYS[parseInt(dow)]}`)
  }
  const result = lines.join('，')
  return result ? result + '执行' : '自定义时间执行'
}

function matchesField(field: string, value: number): boolean {
  if (field === '*') return true
  if (field.startsWith('*/')) return value % parseInt(field.slice(2)) === 0
  if (field.includes(',')) return field.split(',').some(v => parseInt(v) === value)
  if (field.includes('-')) { const [s, e] = field.split('-').map(Number); return value >= s && value <= e }
  return parseInt(field) === value
}

function getNextRuns(cronParts: string[], count: number = 5): Date[] {
  const runs: Date[] = []
  let now = new Date()
  now.setSeconds(0, 0)
  now.setMinutes(now.getMinutes() + 1)
  for (let i = 0; i < count * 500 && runs.length < count; i++) {
    if (matchesField(cronParts[0], now.getMinutes()) && matchesField(cronParts[1], now.getHours()) &&
        matchesField(cronParts[2], now.getDate()) && matchesField(cronParts[3], now.getMonth() + 1) &&
        matchesField(cronParts[4], now.getDay())) { runs.push(new Date(now)) }
    now = new Date(now.getTime() + 60000)
  }
  return runs
}

export default function CronTool() {
  const [fields, setFields] = useState(['*', '*', '*', '*', '*'])
  const [copied, setCopied] = useState(false)
  const cronExpression = fields.join(' ')
  const explanation = useMemo(() => { try { return explainCron(fields) } catch { return '无法解析' } }, [fields])
  const nextRuns = useMemo(() => getNextRuns(fields), [fields])
  const setField = (index: number, value: string) => { const f = [...fields]; f[index] = value; setFields(f) }
  const copy = () => { navigator.clipboard.writeText(cronExpression); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Cron表达式生成器</h2>
        <p className="text-gray-500 mt-1">可视化构建定时任务表达式，支持中文解读</p>
      </div>
      <div className="tool-card">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">常用预设</h3>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map(p => <button key={p.cron} onClick={() => setFields(p.cron.split(' '))} className="btn-secondary text-xs">{p.label}</button>)}
        </div>
      </div>
      <div className="tool-card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">表达式</h3>
          <button onClick={copy} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
            {copied ? <Check size={14} /> : <Copy size={14} />}{copied ? '已复制' : '复制'}
          </button>
        </div>
        <div className="bg-gray-900 rounded-lg p-4 font-mono text-lg flex gap-4">
          {fields.map((field, i) => (
            <div key={i} className="text-center flex-1">
              <div className="text-green-400">{field}</div>
              <div className="text-gray-500 text-xs mt-1">{FIELD_NAMES[i]}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-5 gap-3">
        {fields.map((field, i) => (
          <div key={i} className="tool-card !p-3">
            <label className="text-xs font-semibold text-gray-500 block mb-1">{FIELD_NAMES[i]} ({FIELD_NAMES_EN[i]})</label>
            <input type="text" value={field} onChange={e => setField(i, e.target.value)} className="input-field text-center font-mono" placeholder="*" />
          </div>
        ))}
      </div>
      <div className="tool-card">
        <div className="flex items-center gap-2 mb-2"><Info size={16} className="text-blue-500" /><h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">中文解读</h3></div>
        <p className="text-lg text-gray-800 dark:text-gray-200">{explanation}</p>
      </div>
      <div className="tool-card">
        <div className="flex items-center gap-2 mb-3"><Clock size={16} className="text-blue-500" /><h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">接下来5次执行时间</h3></div>
        <div className="space-y-2">
          {nextRuns.map((run, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 flex items-center justify-center text-xs font-bold">{i + 1}</span>
              <span className="font-mono text-gray-700 dark:text-gray-300">{run.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' })}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
