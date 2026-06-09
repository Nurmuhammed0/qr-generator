'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { generateQRCanvas, generateTemplateCanvas } from '@/lib/qr'
import { PRESETS } from '@/lib/presets'
import { TEMPLATES } from '@/lib/templates'
import type { BizInfo } from '@/lib/templates'
import clsx from 'clsx'

type ErrorLevel = 'L' | 'M' | 'Q' | 'H'
type BgMode = 'cover' | 'contain' | 'center'
type Tab = 'template' | 'design'

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E4E7EC] p-5 mb-4">
      <p className="text-[11px] font-display font-600 uppercase tracking-widest text-[#9CA3AF] mb-4">{title}</p>
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="block text-[11px] text-[#9CA3AF] uppercase tracking-wider font-display mb-1.5">{label}</span>
      {children}
    </div>
  )
}

const grouped = TEMPLATES.reduce<Record<string, typeof TEMPLATES>>((acc, t) => {
  if (!acc[t.category]) acc[t.category] = []
  acc[t.category].push(t)
  return acc
}, {})

const DEFAULT_BIZ: BizInfo = { name: '', email: '', phone: '', website: '' }

export default function QRGenerator() {
  const [tab, setTab] = useState<Tab>('template')
  const [url, setUrl] = useState('')
  const [darkColor, setDarkColor] = useState('#111827')
  const [lightColor, setLightColor] = useState('#ffffff')
  const [accentColor, setAccentColor] = useState('#5B5BD6')
  const [errorLevel, setErrorLevel] = useState<ErrorLevel>('H')
  const [size, setSize] = useState(280)
  const [templateScale, setTemplateScale] = useState(100)
  const [margin, setMargin] = useState(16)
  const [activePreset, setActivePreset] = useState('')
  const [templateId, setTemplateId] = useState('cafe')
  // Textarea label — supports multi-line
  const [customLabel, setCustomLabel] = useState('')
  // Business card specific info
  const [bizInfo, setBizInfo] = useState<BizInfo>(DEFAULT_BIZ)
  const [bgImage, setBgImage] = useState<string | null>(null)
  const [bgOpacity, setBgOpacity] = useState(30)
  const [bgMode, setBgMode] = useState<BgMode>('cover')
  const [bgBlend, setBgBlend] = useState(false)
  const [bgFileName, setBgFileName] = useState('')
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const debRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const currentTemplate = TEMPLATES.find(t => t.id === templateId)
  const isTemplate = tab === 'template' && templateId !== 'plain'
  const isBizCard = isTemplate && currentTemplate?.hasBizInfo

  const generate = useCallback(async () => {
    if (!url.trim()) { setQrDataUrl(null); return }
    setGenerating(true)
    try {
      let dataUrl: string
      if (isTemplate) {
        const tpl = TEMPLATES.find(t => t.id === templateId)!
        dataUrl = await generateTemplateCanvas(
          tpl,
          { url, size, darkColor, lightColor, errorLevel, margin },
          { imageData: bgImage, opacity: bgOpacity, mode: bgMode, blend: bgBlend },
          accentColor,
          // Use only first line for non-bizcard, all lines joined with \n for multi-line templates
          customLabel,
          isBizCard ? { bizInfo } : undefined
        )
      } else {
        dataUrl = await generateQRCanvas(
          { url, size, darkColor, lightColor, errorLevel, margin },
          { imageData: bgImage, opacity: bgOpacity, mode: bgMode, blend: bgBlend }
        )
      }
      setQrDataUrl(dataUrl)
    } catch (e) { console.error(e); setQrDataUrl(null) }
    finally { setGenerating(false) }
  }, [url, size, darkColor, lightColor, errorLevel, margin, bgImage, bgOpacity, bgMode, bgBlend,
      tab, templateId, accentColor, customLabel, bizInfo, isTemplate, isBizCard])

  useEffect(() => {
    if (debRef.current) clearTimeout(debRef.current)
    debRef.current = setTimeout(generate, 350)
    return () => { if (debRef.current) clearTimeout(debRef.current) }
  }, [generate])

  const onDrop = useCallback((files: File[]) => {
    const file = files[0]; if (!file) return
    setBgFileName(file.name)
    const reader = new FileReader()
    reader.onload = e => setBgImage(e.target?.result as string)
    reader.readAsDataURL(file)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [] }, maxFiles: 1,
  })

  const applyPreset = (name: string) => {
    const p = PRESETS.find(x => x.name === name); if (!p) return
    setDarkColor(p.dark); setLightColor(p.light); setActivePreset(name)
  }

  const download = () => {
    if (!qrDataUrl) return
    const a = document.createElement('a'); a.href = qrDataUrl; a.download = 'qrcode.png'; a.click()
  }

  const previewScale = templateScale / 100

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-5 px-6 pb-10 max-w-5xl mx-auto">

      {/* ── LEFT ── */}
      <div className="animate-fade-up space-y-4">

        {/* URL */}
        <Card title="Шилтеме же текст">
          <input type="url" value={url} onChange={e => setUrl(e.target.value)}
            placeholder="https://example.com" />
        </Card>

        {/* Tabs */}
        <div className="flex bg-[#F1F3F5] rounded-xl p-1 gap-1">
          {(['template', 'design'] as Tab[]).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={clsx(
                'flex-1 py-2.5 rounded-lg text-[13px] font-display font-600 transition-all',
                tab === t ? 'bg-white text-[#111827] shadow-sm' : 'text-[#6B7280] hover:text-[#374151]'
              )}>
              {t === 'template' ? '🎨  Шаблондор' : '⚙️  Дизайн жөндөөлөр'}
            </button>
          ))}
        </div>

        {/* ── TEMPLATE TAB ── */}
        {tab === 'template' && (
          <>
            <Card title="Шаблон тандаңыз">
              {Object.entries(grouped).map(([cat, items]) => (
                <div key={cat} className="mb-5">
                  <p className="text-[11px] text-[#9CA3AF] font-display uppercase tracking-wider mb-2">{cat}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {items.map(t => (
                      <button key={t.id} onClick={() => setTemplateId(t.id)}
                        className={clsx(
                          'flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 transition-all',
                          templateId === t.id
                            ? 'border-[#5B5BD6] bg-[#EEF0FF]'
                            : 'border-[#E4E7EC] bg-[#F7F8FA] hover:border-[#C7C9F5]'
                        )}>
                        <span className="text-2xl">{t.emoji}</span>
                        <span className={clsx('text-[11px] font-500 leading-tight text-center',
                          templateId === t.id ? 'text-[#5B5BD6]' : 'text-[#374151]'
                        )}>{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </Card>

            {isTemplate && (
              <Card title="Шаблон жөндөөлөрү">
                <div className="space-y-4">

                  {/* Accent color */}
                  <Field label="Акцент түсү">
                    <div className="flex items-center gap-3 bg-[#F7F8FA] rounded-xl p-3 border border-[#E4E7EC]">
                      <input type="color" value={accentColor} onChange={e => setAccentColor(e.target.value)}
                        className="w-9 h-9 rounded-lg cursor-pointer" />
                      <span className="text-[12px] font-mono text-[#374151] font-500">{accentColor}</span>
                      <div className="flex gap-1.5 ml-auto flex-wrap">
                        {['#5B5BD6','#16A34A','#DC2626','#D97706','#0EA5E9','#9333EA','#DB2777','#0F766E'].map(c => (
                          <button key={c} onClick={() => setAccentColor(c)} title={c}
                            className={clsx('w-6 h-6 rounded-full border-2 transition-all',
                              accentColor === c ? 'border-[#111827] scale-110' : 'border-white shadow-sm')}
                            style={{ background: c }} />
                        ))}
                      </div>
                    </div>
                  </Field>

                  {/* Bizcard extra fields */}
                  {isBizCard ? (
                    <div className="space-y-3 bg-[#F7F8FA] rounded-xl p-4 border border-[#E4E7EC]">
                      <p className="text-[11px] text-[#9CA3AF] font-display uppercase tracking-wider">
                        Визитка маалыматтары
                      </p>
                      {([
                        { key: 'name',    label: 'Аты / Компания аты', placeholder: 'Нурмухаммед Бизнес' },
                        { key: 'email',   label: 'Электрондук почта',  placeholder: 'info@example.com' },
                        { key: 'phone',   label: 'Телефон номер',      placeholder: '+996 700 000 000' },
                        { key: 'website', label: 'Сайт',               placeholder: 'example.com' },
                      ] as { key: keyof BizInfo; label: string; placeholder: string }[]).map(field => (
                        <div key={field.key}>
                          <span className="block text-[11px] text-[#6B7280] mb-1">{field.label}</span>
                          <input type="text"
                            value={bizInfo[field.key]}
                            onChange={e => setBizInfo(prev => ({ ...prev, [field.key]: e.target.value }))}
                            placeholder={field.placeholder}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    /* Textarea label with Enter support */
                    <Field label="Аталышы (ыктыярдуу)">
                      <textarea
                        value={customLabel}
                        onChange={e => setCustomLabel(e.target.value)}
                        placeholder={`${currentTemplate?.label} аталышы...`}
                        rows={2}
                        className="w-full bg-white border-[1.5px] border-[#E4E7EC] text-[#111827] rounded-xl
                          px-4 py-3 text-sm outline-none resize-none transition-colors font-body
                          focus:border-[#5B5BD6] focus:shadow-[0_0_0_3px_rgba(91,91,214,0.1)]
                          placeholder-[#9CA3AF]"
                      />
                      <p className="text-[11px] text-[#9CA3AF] mt-1">
                        Enter баскычы менен кийинки катарга өтүңүз
                      </p>
                    </Field>
                  )}

                  {/* QR dot color + error level */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 bg-[#F7F8FA] rounded-xl p-3 border border-[#E4E7EC]">
                      <input type="color" value={darkColor} onChange={e => setDarkColor(e.target.value)}
                        className="w-8 h-8 rounded-lg cursor-pointer" />
                      <div>
                        <div className="text-[10px] text-[#9CA3AF] font-display uppercase">QR чекит</div>
                        <div className="text-[11px] font-mono text-[#374151]">{darkColor}</div>
                      </div>
                    </div>
                    <Field label="Катадан коргоо">
                      <select value={errorLevel} onChange={e => setErrorLevel(e.target.value as ErrorLevel)}>
                        <option value="L">Төмөн (L)</option>
                        <option value="M">Орто (M)</option>
                        <option value="Q">Жогору (Q)</option>
                        <option value="H">Өтө жогору (H)</option>
                      </select>
                    </Field>
                  </div>

                  {/* Preview scale */}
                  <Field label={`Алдын ала көрүү өлчөмү — ${templateScale}%`}>
                    <input type="range" min="40" max="100" step="5" value={templateScale}
                      onChange={e => setTemplateScale(Number(e.target.value))} />
                  </Field>
                </div>
              </Card>
            )}
          </>
        )}

        {/* ── DESIGN TAB ── */}
        {tab === 'design' && (
          <>
            <Card title="Стил темалар">
              <div className="flex flex-wrap gap-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p.name)}
                    className={clsx(
                      'px-3.5 py-1.5 rounded-full text-[13px] font-500 transition-all border',
                      activePreset === p.name
                        ? 'bg-[#5B5BD6] border-[#5B5BD6] text-white'
                        : 'bg-white border-[#E4E7EC] text-[#374151] hover:border-[#5B5BD6] hover:text-[#5B5BD6]'
                    )}>{p.label}</button>
                ))}
              </div>
            </Card>

            <Card title="Дизайн жөндөөлөрү">
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: 'Чекит', val: darkColor, set: (v: string) => { setDarkColor(v); setActivePreset('') } },
                  { label: 'Фон',   val: lightColor, set: (v: string) => { setLightColor(v); setActivePreset('') } },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-3 bg-[#F7F8FA] rounded-xl p-3 border border-[#E4E7EC]">
                    <input type="color" value={item.val} onChange={e => item.set(e.target.value)}
                      className="w-9 h-9 rounded-lg cursor-pointer" />
                    <div>
                      <div className="text-[10px] text-[#9CA3AF] font-display uppercase tracking-wider">{item.label}</div>
                      <div className="text-[12px] font-mono text-[#111827] font-500">{item.val}</div>
                    </div>
                  </div>
                ))}
              </div>

              {[
                { label: 'Өлчөм', val: size, set: setSize, min: 160, max: 600, step: 10, unit: 'px' },
                { label: 'Четтер', val: margin, set: setMargin, min: 0, max: 60, step: 4, unit: 'px' },
              ].map(s => (
                <div key={s.label} className="mb-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-[13px] text-[#374151]">{s.label}</span>
                    <span className="text-[13px] font-mono text-[#5B5BD6] font-500">{s.val}{s.unit}</span>
                  </div>
                  <input type="range" min={s.min} max={s.max} step={s.step} value={s.val}
                    onChange={e => s.set(Number(e.target.value))} />
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3">
                <Field label="Катадан коргоо">
                  <select value={errorLevel} onChange={e => setErrorLevel(e.target.value as ErrorLevel)}>
                    <option value="L">Төмөн (L)</option>
                    <option value="M">Орто (M)</option>
                    <option value="Q">Жогору (Q)</option>
                    <option value="H">Өтө жогору (H)</option>
                  </select>
                </Field>
                <Field label="Сүрөт режими">
                  <select value={bgMode} onChange={e => setBgMode(e.target.value as BgMode)}>
                    <option value="cover">Толук жабуу</option>
                    <option value="contain">Ичине сыйдыруу</option>
                    <option value="center">Борборго</option>
                  </select>
                </Field>
              </div>
            </Card>
          </>
        )}

        {/* BG image */}
        <Card title="Фон сүрөт (ыктыярдуу)">
          {!bgImage ? (
            <div {...getRootProps()} className={clsx(
              'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all',
              isDragActive ? 'border-[#5B5BD6] bg-[#EEF0FF]' : 'border-[#D1D5DB] hover:border-[#5B5BD6] hover:bg-[#F7F8FF]'
            )}>
              <input {...getInputProps()} />
              <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-[#F1F3F5] flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <rect x="2" y="4" width="16" height="12" rx="2" stroke="#9CA3AF" strokeWidth="1.5"/>
                  <circle cx="7" cy="8" r="1.5" fill="#9CA3AF"/>
                  <path d="M2 13l4-3 3 2.5 3-4 4 4.5" stroke="#9CA3AF" strokeWidth="1.5" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="text-[13px] text-[#374151] font-500">
                {isDragActive ? 'Таштаңыз!' : 'Сүйрөп таштаңыз же чыкылдатыңыз'}
              </p>
              <p className="text-[11px] text-[#9CA3AF] mt-1">PNG, JPG, WEBP</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3 bg-[#F7F8FA] rounded-xl p-3 border border-[#E4E7EC]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bgImage} alt="preview" className="w-11 h-11 object-cover rounded-lg border border-[#E4E7EC]" />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] text-[#111827] font-500 truncate">{bgFileName}</p>
                  <p className="text-[11px] text-[#9CA3AF]">Фон сүрөт</p>
                </div>
                <button onClick={() => { setBgImage(null); setBgFileName('') }}
                  className="text-[12px] text-[#EF4444] border border-[#FCA5A5] bg-[#FEF2F2] rounded-lg px-3 py-1.5 hover:bg-[#FEE2E2] transition-colors font-500">
                  Өчүр
                </button>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-[13px] text-[#374151]">Ачыктык</span>
                  <span className="text-[13px] font-mono text-[#5B5BD6] font-500">{bgOpacity}%</span>
                </div>
                <input type="range" min="5" max="100" step="5" value={bgOpacity}
                  onChange={e => setBgOpacity(Number(e.target.value))} />
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={bgBlend} onChange={e => setBgBlend(e.target.checked)} />
                <span className="text-[13px] text-[#374151]">QR менен аралаштыруу (multiply)</span>
              </label>
            </div>
          )}
        </Card>
      </div>

      {/* ── RIGHT: Preview ── */}
      <div className="animate-fade-up delay-100">
        <div className="bg-white rounded-2xl border border-[#E4E7EC] p-5 sticky top-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-display font-600 uppercase tracking-widest text-[#9CA3AF]">Натыйжа</span>
            {qrDataUrl && (
              <span className="text-[11px] text-[#16A34A] font-500 bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-0.5 rounded-full">✓ Даяр</span>
            )}
          </div>

          <div className="flex items-center justify-center min-h-[300px] bg-[#F7F8FA] rounded-xl border border-[#E4E7EC] mb-4 relative overflow-hidden">
            <div className="absolute inset-0 opacity-30"
              style={{ backgroundImage: 'radial-gradient(circle, #D1D5DB 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

            {generating && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/70 z-10">
                <div className="w-8 h-8 border-2 border-[#5B5BD6] border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {!url.trim() && !generating && (
              <div className="relative z-10 text-center px-4">
                <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-white border border-[#E4E7EC] flex items-center justify-center float-anim">
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <rect x="2" y="2" width="10" height="10" rx="2" stroke="#5B5BD6" strokeWidth="1.5"/>
                    <rect x="20" y="2" width="10" height="10" rx="2" stroke="#5B5BD6" strokeWidth="1.5"/>
                    <rect x="2" y="20" width="10" height="10" rx="2" stroke="#5B5BD6" strokeWidth="1.5"/>
                    <rect x="5" y="5" width="4" height="4" rx="0.5" fill="#5B5BD6"/>
                    <rect x="23" y="5" width="4" height="4" rx="0.5" fill="#5B5BD6"/>
                    <rect x="5" y="23" width="4" height="4" rx="0.5" fill="#5B5BD6"/>
                    <rect x="20" y="20" width="4" height="4" rx="0.5" fill="#5B5BD6" opacity="0.3"/>
                    <rect x="26" y="20" width="4" height="4" rx="0.5" fill="#5B5BD6" opacity="0.3"/>
                    <rect x="20" y="26" width="4" height="4" rx="0.5" fill="#5B5BD6" opacity="0.3"/>
                    <rect x="26" y="26" width="4" height="4" rx="0.5" fill="#5B5BD6" opacity="0.3"/>
                  </svg>
                </div>
                <p className="text-[#9CA3AF] text-[13px]">Шилтемени солдон киргизиңиз</p>
              </div>
            )}

            {qrDataUrl && !generating && (
              <div className="relative z-10 p-3 w-full flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt="QR Code"
                  className="rounded-xl object-contain transition-all duration-200"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '420px',
                    width: isTemplate ? `${previewScale * 100}%` : 'auto',
                  }}
                />
              </div>
            )}
          </div>

          <button onClick={download} disabled={!qrDataUrl}
            className={clsx(
              'w-full py-3.5 rounded-xl font-display font-600 text-[14px] tracking-wide transition-all mb-4',
              qrDataUrl ? 'bg-[#5B5BD6] text-white hover:bg-[#4F4FBF] active:scale-[0.98]'
                        : 'bg-[#F1F3F5] text-[#9CA3AF] cursor-not-allowed'
            )}>
            PNG катары жүктөп алуу
          </button>

          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              { label: 'Шаблон', value: currentTemplate?.emoji + ' ' + (isTemplate ? currentTemplate?.label : 'Жок') },
              { label: 'Коргоо', value: errorLevel },
              { label: 'Фон',    value: bgImage ? 'Бар' : 'Жок' },
            ].map(item => (
              <div key={item.label} className="bg-[#F7F8FA] rounded-lg p-2.5 text-center border border-[#E4E7EC]">
                <div className="text-[10px] text-[#9CA3AF] font-display uppercase tracking-wider">{item.label}</div>
                <div className="text-[11px] font-mono text-[#5B5BD6] font-500 mt-0.5 truncate">{item.value}</div>
              </div>
            ))}
          </div>

          <div className="bg-[#EEF0FF] rounded-xl p-3.5 border border-[#C7C9F5]">
            <p className="text-[10px] text-[#5B5BD6] uppercase tracking-wider font-display font-600 mb-2">Кеңештер</p>
            <ul className="space-y-1.5">
              {[
                'Акцент түсүн брендиңизге ылайыктаңыз',
                'Коргоону H деп коюңуз — ар дайым жакшы сканерленет',
                'PNG жогорку сапатта жүктөлөт',
              ].map((tip, i) => (
                <li key={i} className="text-[11px] text-[#4F4FBF] flex gap-2 leading-relaxed">
                  <span className="shrink-0">→</span>{tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
