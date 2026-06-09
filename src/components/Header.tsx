'use client'

export default function Header() {
  return (
    <header className="bg-white border-b border-[#E4E7EC] px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-[#5B5BD6] flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="5" height="5" rx="1" fill="white"/>
            <rect x="10" y="1" width="5" height="5" rx="1" fill="white"/>
            <rect x="1" y="10" width="5" height="5" rx="1" fill="white"/>
            <rect x="10" y="10" width="2" height="2" rx="0.4" fill="white"/>
            <rect x="13" y="10" width="2" height="2" rx="0.4" fill="white"/>
            <rect x="10" y="13" width="2" height="2" rx="0.4" fill="white"/>
            <rect x="13" y="13" width="2" height="2" rx="0.4" fill="white"/>
          </svg>
        </div>
        <span className="font-display font-700 text-lg text-[#111827] tracking-tight">
          QR <span className="text-[#5B5BD6]">Studio</span>
        </span>
      </div>
      <span className="text-[11px] font-mono text-[#6B7280] bg-[#F1F3F5] px-2.5 py-1 rounded-full border border-[#E4E7EC]">
        v1.0
      </span>
    </header>
  )
}
