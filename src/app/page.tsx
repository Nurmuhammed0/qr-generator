import Header from '@/components/Header'
import QRGenerator from '@/components/QRGenerator'

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F7F8FA]">
      <Header />

      <div className="text-center px-6 py-10 animate-fade-up">
        <div className="inline-flex items-center gap-2 bg-[#EEF0FF] border border-[#C7C9F5] rounded-full px-3.5 py-1.5 mb-5">
          <div className="w-1.5 h-1.5 rounded-full bg-[#5B5BD6]" />
          <span className="text-[12px] text-[#5B5BD6] font-display font-600 tracking-wide">
            Профессионал QR Генератор
          </span>
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-800 text-[#111827] leading-tight mb-3">
          Жасаңыз. Дизайндаңыз.{' '}
          <span className="text-[#5B5BD6]">Бөлүшүңүз.</span>
        </h1>
        <p className="text-[#6B7280] text-base font-body max-w-md mx-auto leading-relaxed">
          Шилтемеңизди берип, каалаган дизайнда QR код жасаңыз — фон сүрөтү менен да.
        </p>
      </div>

      <QRGenerator />

      <footer className="text-center py-8 text-[12px] text-[#9CA3AF] font-body border-t border-[#E4E7EC] bg-white mt-6">
        QR Studio © {new Date().getFullYear()} — Верселде иштейт
      </footer>
    </main>
  )
}
