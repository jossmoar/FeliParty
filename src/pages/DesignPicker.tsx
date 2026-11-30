import { useState } from 'react'
import { Link } from 'react-router-dom'
import { party } from '../config/party'
import { Balon } from '../designs/shared'
import { VARIANT_KEY, useMobileVariant, type MobileVariant } from '../designs/useIsMobile'

const VARIANTS: { v: MobileVariant; label: string; desc: string }[] = [
  { v: 'scroll', label: 'B · Scroll', desc: 'Página continua con botón fijo abajo' },
  { v: 'historia', label: 'A · Historia', desc: 'Pantallas paso a paso, tipo historia' },
]

function readVariant(): MobileVariant {
  try {
    return localStorage.getItem(VARIANT_KEY) === 'historia' ? 'historia' : 'scroll'
  } catch {
    return 'scroll'
  }
}

// Pantalla inicial en desarrollo: elegir qué diseño de invitación ver.

const DESIGNS = [
  {
    to: '/disenos/1',
    num: '1',
    name: 'Pincelada',
    desc: 'Trazos de pintura, estrellas que caen y tipografía de marcador.',
    fonts: 'Anton · Permanent Marker',
    colors: ['#7E1740', '#3D0718', '#FFC2D8', '#FFFFFF'],
  },
  {
    to: '/disenos/2',
    num: '2',
    name: 'Panal',
    desc: 'Hexágonos en movimiento, brillos y aire de estadio nocturno.',
    fonts: 'Russo One · Nunito',
    colors: ['#2B0615', '#7A1238', '#C2185B', '#FF9CC9'],
  },
  {
    to: '/disenos/3',
    num: '3',
    name: 'Almuerzo',
    desc: 'El fondo del Panal con textos de almuerzo familiar, sin mayúsculas.',
    fonts: 'Russo One · Nunito',
    colors: ['#2B0615', '#7A1238', '#C2185B', '#FBE7EF'],
  },
]

function PreviewPincelada() {
  return (
    <div className="relative h-full overflow-hidden" style={{ background: '#7E1740' }}>
      <div className="absolute -left-10 top-8 h-8 w-[140%] -rotate-[14deg] rounded-[40px_10px_50px_20px]" style={{ background: '#5A0F2E' }} />
      <div className="absolute -left-10 top-28 h-4 w-[140%] -rotate-[10deg] rounded-full" style={{ background: '#A32558' }} />
      <div className="absolute -left-10 bottom-6 h-10 w-[140%] -rotate-[14deg] rounded-[60px_20px_50px_30px]" style={{ background: '#64122F' }} />
      <div className="relative flex h-full flex-col items-center justify-center gap-2 text-center text-white">
        <span className="rotate-[-3deg] text-sm" style={{ fontFamily: "'Permanent Marker', cursive", color: '#FFD3E2' }}>
          ¡Atención, afición morada!
        </span>
        <div className="flex items-center gap-3">
          <Balon size={48} fill="#7E1740" stroke="#3D0718" />
          <span className="rotate-[-4deg] rounded-[10px_30px_12px_26px] bg-white px-3 text-6xl leading-tight" style={{ fontFamily: 'Anton, sans-serif', color: '#7E1740' }}>
            {party.age}
          </span>
        </div>
        <span className="text-3xl uppercase leading-none" style={{ fontFamily: 'Anton, sans-serif' }}>
          ¡Se armó la mejenga!
        </span>
      </div>
    </div>
  )
}

function PreviewPanal() {
  return (
    <div className="relative h-full overflow-hidden" style={{ background: '#2B0615' }}>
      <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id="pick-hex" width="28" height="50" patternUnits="userSpaceOnUse">
            <path d="M14 33L0 25L0 8L14 0L28 8L28 25L14 33L14 50" fill="none" stroke="rgba(255,190,215,0.18)" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pick-hex)" />
      </svg>
      <div
        className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(194,24,91,0.7) 0%, rgba(43,6,21,0) 70%)' }}
      />
      <div className="relative flex h-full flex-col items-center justify-center gap-2 text-center text-white">
        <span className="border-2 px-3 py-0.5 text-[10px] font-black tracking-[0.22em]" style={{ borderColor: '#FF9CC9', color: '#FFD3E6' }}>
          CONVOCATORIA OFICIAL
        </span>
        <div
          className="flex h-28 w-24 flex-col items-center justify-center"
          style={{ background: '#7A1238', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)' }}
        >
          <span className="text-5xl leading-none" style={{ fontFamily: "'Russo One', sans-serif" }}>{party.age}</span>
        </div>
        <span className="text-2xl uppercase leading-none" style={{ fontFamily: "'Russo One', sans-serif" }}>
          ¡Te <span style={{ color: '#FF9CC9' }}>convoca!</span>
        </span>
      </div>
    </div>
  )
}

function PreviewAlmuerzo() {
  return (
    <div className="relative h-full overflow-hidden" style={{ background: '#2B0615' }}>
      <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id="pick-hex-3" width="28" height="50" patternUnits="userSpaceOnUse">
            <path d="M14 33L0 25L0 8L14 0L28 8L28 25L14 33L14 50" fill="none" stroke="rgba(255,190,215,0.18)" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pick-hex-3)" />
      </svg>
      <div
        className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(194,24,91,0.7) 0%, rgba(43,6,21,0) 70%)' }}
      />
      <div className="relative flex h-full flex-col items-center justify-center gap-3 text-center text-white">
        <span className="text-sm font-bold" style={{ color: '#FF9CC9' }}>Almuerzo de cumpleaños</span>
        <div
          className="flex h-24 w-20 flex-col items-center justify-center"
          style={{ background: '#7A1238', clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)' }}
        >
          <span className="text-4xl leading-none" style={{ fontFamily: "'Russo One', sans-serif" }}>{party.age}</span>
        </div>
        <span className="text-2xl leading-none" style={{ fontFamily: "'Russo One', sans-serif" }}>
          {party.birthdayKid} cumple {party.age} años
        </span>
      </div>
    </div>
  )
}

export function DesignPicker() {
  const [variant, setVariant] = useState<MobileVariant>(readVariant)
  const choose = (v: MobileVariant) => {
    setVariant(v)
    try {
      localStorage.setItem(VARIANT_KEY, v)
    } catch {
      /* sin almacenamiento: solo queda en memoria */
    }
  }

  return (
    <div className="min-h-screen bg-[#140A0F] px-6 py-16 text-white" style={{ fontFamily: 'Nunito, system-ui, sans-serif' }}>
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-[#FF9CC9]">FeliParty · Vista previa</p>
        <h1 className="mt-3 text-5xl font-black tracking-tight">Elegí un diseño</h1>
        <p className="mt-3 max-w-xl text-lg font-semibold text-white/70">
          Invitación para el cumple {party.age} de {party.birthdayKid}. Abrí cada opción para verla completa.
        </p>

        <div className="mt-10 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 sm:p-5">
          <p className="text-sm font-extrabold uppercase tracking-widest text-white/60">Versión en celular</p>
          <div role="radiogroup" aria-label="Versión en celular" className="mt-3 grid gap-2 sm:grid-cols-2">
            {VARIANTS.map((o) => (
              <button
                key={o.v}
                type="button"
                role="radio"
                aria-checked={variant === o.v}
                onClick={() => choose(o.v)}
                className={`rounded-xl px-4 py-3 text-left ring-1 transition ${
                  variant === o.v ? 'bg-[#FF9CC9] text-[#2B0615] ring-[#FF9CC9]' : 'bg-transparent text-white ring-white/15 hover:bg-white/10'
                }`}
              >
                <span className="block font-black">{o.label}</span>
                <span className={`block text-sm font-semibold ${variant === o.v ? 'text-[#2B0615]/75' : 'text-white/60'}`}>{o.desc}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs font-semibold text-white/45">
            Se aplica con pantallas de 640px o menos. En la computadora, probalo con el modo dispositivo del navegador (F12 → Ctrl+Shift+M).
          </p>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {DESIGNS.map((d) => (
            <Link
              key={d.to}
              to={`${d.to}?movil=${variant}`}
              className="group flex flex-col overflow-hidden rounded-3xl bg-white/5 ring-1 ring-white/10 transition duration-200 hover:-translate-y-1 hover:bg-white/10 hover:ring-[#FF9CC9]/60 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#FF9CC9]"
            >
              <div className="aspect-[4/3]">{d.num === '1' ? <PreviewPincelada /> : d.num === '3' ? <PreviewAlmuerzo /> : <PreviewPanal />}</div>
              <div className="flex flex-1 flex-col gap-3 p-6">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-2xl font-black">
                    <span className="text-white/50">Diseño {d.num} ·</span> {d.name}
                  </h2>
                  <span className="text-sm font-extrabold text-[#FF9CC9] transition group-hover:translate-x-1">Ver →</span>
                </div>
                <p className="font-semibold text-white/70">{d.desc}</p>
                <div className="mt-auto flex items-center justify-between gap-4 pt-2">
                  <div className="flex gap-1.5">
                    {d.colors.map((c) => (
                      <span key={c} className="h-6 w-6 rounded-full ring-1 ring-white/20" style={{ background: c }} title={c} />
                    ))}
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-white/50">{d.fonts}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-12 text-sm font-semibold text-white/50">
          Flujo real con cuenta (lo que abre el QR):{' '}
          <Link to="/login" className="text-white/80 underline hover:text-white">
            ir al login
          </Link>
        </p>
      </div>
    </div>
  )
}

// Botón flotante para volver al selector desde un diseño.
// En móvil "historia" se ubica en el hueco derecho de la barra de pasos; si no, bien arriba para no tapar textos.
export function BackToPicker() {
  const historia = useMobileVariant() === 'historia'
  return (
    <Link
      to="/disenos"
      className={`fixed right-2 z-50 rounded-full bg-black/60 px-3 py-1 text-xs font-extrabold text-white backdrop-blur transition hover:bg-black/80 sm:right-4 sm:top-4 sm:px-4 sm:py-2 sm:text-sm ${historia ? 'top-[40px]' : 'top-1.5'}`}
      style={{ fontFamily: 'Nunito, system-ui, sans-serif' }}
    >
      ← Diseños
    </Link>
  )
}
