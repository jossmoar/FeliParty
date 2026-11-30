import type { CSSProperties, ReactNode } from 'react'
import { party } from '../config/party'
import {
  AllergyField, Balon, DeadlineNote, Dock, RsvpForm, RsvpSuccess, Steppers, StoryBar, SubmitButton, Summary, WelcomeForm, useStory,
} from './shared'
import { scrollToId, useCountdown, useInvitation, type Invitation } from './useInvitation'
import { useIsMobile, useMobileVariant } from './useIsMobile'
import './design2.css'

// Diseño 2 · Panal — hexágonos, brillos y tipografía Russo One.
// Escritorio y móvil "scroll" comparten estructura (cambian tamaños por CSS);
// móvil "historia" es un flujo por pasos (D2Historia, más abajo).

type Countdown = ReturnType<typeof useCountdown>

// ── Fondo ──
const HEX = 'M28 2L54 17L54 49L28 64L2 49L2 17Z'
const HEX_LUCES = [
  { cls: 'd2-h1l', style: { top: 260, left: '12%' }, w: 70, h: 80, fill: 'rgba(255,122,182,0.35)' },
  { cls: 'd2-h2l', style: { top: 520, right: '10%' }, w: 90, h: 102, fill: 'rgba(255,122,182,0.3)' },
  { cls: 'd2-h3l', style: { top: 1500, left: '6%' }, w: 80, h: 92, fill: 'rgba(255,122,182,0.3)' },
  { cls: 'd2-h1l', style: { top: 2200, right: '7%' }, w: 70, h: 80, fill: 'rgba(255,122,182,0.3)' },
]
// [left %, duración s, retraso s]
const SPARKS_D = [[8, 5, 0], [18, 6.5, 1], [30, 4.8, 2], [44, 6, 0.5], [58, 5.4, 1.6], [70, 6.8, 2.4], [82, 5.1, 0.8], [93, 6.2, 3]]
const SPARKS_M = [[10, 5, 0], [30, 6.5, 1], [52, 4.8, 2], [72, 6, 0.5], [90, 5.4, 1.6]]

function Fondo({ m, subida }: { m: boolean; subida: number }) {
  return (
    <div className="d2-bg" aria-hidden="true">
      <div className="d2-deriva">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="d2-hexPanal" width="56" height="100" patternUnits="userSpaceOnUse">
              <path d="M28 66L0 50L0 16L28 0L56 16L56 50L28 66L28 100" fill="none" stroke="rgba(255,190,215,0.16)" strokeWidth="2.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#d2-hexPanal)" />
        </svg>
      </div>
      <div className="d2-glow d2-pulso" />
      {!m && HEX_LUCES.map((h, i) => (
        <svg key={i} className={h.cls} style={{ position: 'absolute', ...h.style }} width={h.w} height={h.h} viewBox="0 0 56 66">
          <path d={HEX} fill={h.fill} stroke="#FF9CC9" strokeWidth="2" />
        </svg>
      ))}
      <div className="d2-sparks">
        {(m ? SPARKS_M : SPARKS_D).map(([left, dur, delay], i) => (
          <span key={i} className="d2-ch" style={{
            left: `${left}%`, animationDuration: `${dur}s`, animationDelay: `${delay}s`, '--subida': `-${subida}px`,
          } as CSSProperties} />
        ))}
      </div>
    </div>
  )
}

// ── Piezas ──
const MARQ = ['¡SAPRISSA, SAPRISSA!', `${party.age} AÑOS DE PURO GOL`, 'PURA VIDA', '¡NO FALTÉS!', 'LA FIESTA ES MORADA']

function Band({ m }: { m: boolean }) {
  const once = (m ? MARQ.slice(0, 3) : MARQ).flatMap((t) => [t, '⬢'])
  return (
    <div className="d2-band" aria-hidden="true">
      <div className="d2-marq-track d2-marq">
        {[...once, ...once].map((t, i) => <span key={i}>{t}</span>)}
      </div>
    </div>
  )
}

function Words({ words }: { words: ReactNode[] }) {
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className={`d2-p${i + 1}`}>{w}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  )
}

function Welcome({ inv }: { inv: Invitation }) {
  return (
    <section aria-labelledby="d2-bienvenida" className="d2-welcome">
      <div className="d2-welcome-inner">
        <p className="d2-badge">CONVOCATORIA OFICIAL</p>
        <div className="d2-emblem-sm">
          <svg className="d2-girar d2-ring" aria-hidden="true" viewBox="0 0 400 400">
            <path d="M200 14L361 107L361 293L200 386L39 293L39 107Z" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeDasharray="18 12" />
          </svg>
          <svg className="d2-in" aria-hidden="true" viewBox="0 0 340 340">
            <path d="M170 8L310 89L310 251L170 332L30 251L30 89Z" fill="#7A1238" stroke="#FF9CC9" strokeWidth="6" />
          </svg>
          <div className="d2-latido d2-rel d2-ball-sm">
            <Balon size={96} fill="#2B0615" stroke="#2B0615" strokeWidth={4} />
          </div>
        </div>
        <h1 id="d2-bienvenida" className="d2-welcome-title">
          <Words words={['¡Tenés', 'una', 'convocatoria', <span className="d2-oro">especial!</span>]} />
        </h1>
        <p className="d2-lead">Escribí tu nombre para abrir tu invitación.</p>
        <WelcomeForm p="d2" inv={inv} />
      </div>
    </section>
  )
}

function HeroTop({ inv, m }: { inv: Invitation; m: boolean }) {
  return (
    <>
      <div className="d2-emblem">
        <svg className="d2-girar d2-ring" aria-hidden="true" viewBox="0 0 400 400">
          <path d="M200 14L361 107L361 293L200 386L39 293L39 107Z" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="14 10" />
        </svg>
        <svg className="d2-girar-inv d2-in" aria-hidden="true" viewBox="0 0 340 340">
          <path d="M170 8L310 89L310 251L170 332L30 251L30 89Z" fill="#7A1238" stroke="#FF9CC9" strokeWidth="4" />
        </svg>
        <div className="d2-emblem-clip">
          <div className="d2-barrido d2-sweep" />
        </div>
        <div className="d2-age">
          <span className="d2-age-cap">CUMPLE</span>
          <span className="d2-age-num d2-oro">{party.age}</span>
          <span className="d2-age-cap">AÑOS</span>
        </div>
        <div className="d2-orbit-center" aria-hidden="true">
          <div className="d2-orbita">
            <Balon size={44} fill="#2B0615" stroke="#2B0615" strokeWidth={4} />
          </div>
        </div>
      </div>

      <h1 className="d2-hero-title">
        <Words words={[`¡${inv.nombre},`, 'el', 'Deportivo Saprissa', <span className="d2-pink">te convoca!</span>]} />
      </h1>
      <p className="d2-hero-text">
        <strong>{party.birthdayKid}</strong> cumple {party.age} y arma la fiesta más morada de Costa Rica.{' '}
        {m ? 'Sin vos, el partido no arranca.' : 'Sin vos en la cancha, el partido no arranca.'}
      </p>
    </>
  )
}

function CountRow({ c }: { c: Countdown }) {
  return (
    <div className="d2-count-row">
      {[
        { v: c.dias, l: 'DÍAS' },
        { v: c.horas, l: 'HORAS' },
        { v: c.minutos, l: 'MIN' },
        { v: c.segundos, l: 'SEG', light: true },
      ].map((b, i) => (
        <div key={b.l} className={`d2-count d2-flotar${b.light ? ' d2-count-light' : ''}`} style={{ animationDelay: `${i * 0.3}s` }}>
          <div className={`d2-count-num${b.light ? ' d2-latido' : ''}`}>{b.v}</div>
          <div className="d2-count-label">{b.l}</div>
        </div>
      ))}
    </div>
  )
}

function Ficha({ m }: { m: boolean }) {
  if (m) {
    return (
      <>
        <div className="d2-ficha-card d2-vivo">
          <div className="d2-ficha-row"><div className="d2-tile-label">FECHA</div><div className="d2-tile-value">{party.date}</div></div>
          <div className="d2-ficha-row"><div className="d2-tile-label">HORA DEL PITAZO</div><div className="d2-tile-value">{party.time}</div></div>
          <div className="d2-ficha-row"><div className="d2-tile-label">ESTADIO</div><div className="d2-tile-value">{party.place} · {party.address}</div></div>
        </div>
        <div className="d2-uniforme"><div className="d2-tile-label">UNIFORME</div><div className="d2-tile-value">¡Todos de morado!</div></div>
      </>
    )
  }
  return (
    <div className="d2-tiles">
      <div className="d2-tile d2-vivo"><span className="d2-tile-label">FECHA</span><span className="d2-tile-value">{party.date}</span></div>
      <div className="d2-tile d2-vivo"><span className="d2-tile-label">HORA DEL PITAZO</span><span className="d2-tile-value">{party.time}</span></div>
      <div className="d2-tile d2-vivo"><span className="d2-tile-label">ESTADIO</span><span className="d2-tile-value">{party.place} · {party.address}</span></div>
      <div className="d2-tile d2-tile-light"><span className="d2-tile-label">UNIFORME</span><span className="d2-tile-value">¡Todos de morado!</span></div>
    </div>
  )
}

function RsvpHead({ id, inv, m }: { id: string; inv: Invitation; m: boolean }) {
  return (
    <div className="d2-rsvp-head">
      <div className="d2-barrido d2-sweep-head" />
      <h2 id={id}>ARMÁ LA ALINEACIÓN</h2>
      <p>{m ? <>Jugador convocado: <strong>{inv.nombre}</strong></> : 'Confirmá tu asistencia y asegurá tu espacio.'}</p>
    </div>
  )
}

// ── Página ──
export function Design2Panal() {
  const inv = useInvitation()
  const c = useCountdown(party.dateISO)
  const m = useIsMobile()
  const variant = useMobileVariant()

  if (m && variant === 'historia') return <D2Historia inv={inv} c={c} />

  return (
    <div className="d2">
      <Fondo m={m} subida={m ? 600 : 420} />

      {inv.paso === 'bienvenida' ? (
        <Welcome inv={inv} />
      ) : (
        <>
          <header className="d2-hero">
            <div className="d2-hero-inner">
              <p className="d2-badge">{m ? 'CONVOCATORIA OFICIAL' : `CONVOCATORIA OFICIAL · TEMPORADA ${party.age}`}</p>
              <HeroTop inv={inv} m={m} />
              {!m && (
                <button type="button" className="d2-cta d2-hover d2-latido" onClick={() => scrollToId('d2-confirmar')}>
                  ¡ENTRO A LA CANCHA!
                </button>
              )}
            </div>
          </header>

          <Band m={m} />

          <section aria-labelledby="d2-cuenta" className="d2-countdown">
            <div className="d2-wrap d2-stack">
              <h2 id="d2-cuenta" className="d2-h2">CUENTA REGRESIVA AL PITAZO</h2>
              <CountRow c={c} />
            </div>
          </section>

          <section aria-labelledby="d2-ficha" className="d2-section">
            <div className="d2-wrap d2-stack-sm">
              <h2 id="d2-ficha" className="d2-h2">FICHA DEL PARTIDO</h2>
              <Ficha m={m} />
            </div>
          </section>

          <section id="d2-confirmar" aria-labelledby="d2-form" className="d2-rsvp">
            <div className="d2-rsvp-card d2-vivo">
              <RsvpHead id="d2-form" inv={inv} m={m} />
              {inv.enviado ? (
                <RsvpSuccess p="d2" inv={inv} m={m} gol={m ? '¡GOOOL!' : '¡GOOOOL!'} waiting="ya te está esperando con la camiseta puesta!" />
              ) : (
                <RsvpForm p="d2" inv={inv} m={m} />
              )}
            </div>
          </section>

          <footer className="d2-footer">
            <p className="d2-footer-title d2-oro">¡TE ESPERAMOS EN LA CANCHA!</p>
            <p className="d2-footer-sub">{party.birthdayKid} y familia · {m ? '¡Vamos Morado!' : 'Pura vida y ¡vamos Morado!'}</p>
          </footer>

          {m && !inv.enviado && <Dock p="d2" dias={c.dias} target="d2-confirmar" />}
        </>
      )}
    </div>
  )
}

// ── Móvil · variante Historia (pantallas paso a paso) ──
function D2Historia({ inv, c }: { inv: Invitation; c: Countdown }) {
  const s = useStory(inv)

  return (
    <div className="d2 d2-story">
      <Fondo m subida={500} />

      {s.step > 0 && (
        <StoryBar p="d2" step={s.step} onBack={s.atras}>
          CUMPLE {party.age} · {party.birthdayKid.toUpperCase()}
        </StoryBar>
      )}

      {s.step === 0 && (
        <div className="d2-screen d2-entra-x">
          <Welcome inv={inv} />
        </div>
      )}

      {s.step === 1 && (
        <section className="d2-screen d2-entra-x d2-h1" aria-label="Invitación">
          <HeroTop inv={inv} m />
          <div className="d2-h-band"><Band m /></div>
          <div className="d2-h-cta">
            <button type="button" className="d2-btn-block d2-btn-white d2-hover d2-latido" onClick={s.siguiente}>
              VER LA FICHA DEL PARTIDO
            </button>
          </div>
        </section>
      )}

      {s.step === 2 && (
        <section className="d2-screen d2-entra-x d2-h2s" aria-labelledby="d2-h-cuenta">
          <h2 id="d2-h-cuenta" className="d2-h2">CUENTA REGRESIVA AL PITAZO</h2>
          <CountRow c={c} />
          <Ficha m />
          <button type="button" className="d2-btn-block d2-btn-fucsia d2-hover d2-latido" onClick={s.siguiente}>
            CONFIRMAR MI ASISTENCIA
          </button>
        </section>
      )}

      {s.step === 3 && (
        <section className="d2-screen d2-entra-x d2-h3" aria-labelledby="d2-h-form">
          <form onSubmit={inv.enviar} className="d2-hform d2-vivo">
            <RsvpHead id="d2-h-form" inv={inv} m />
            <div className="d2-hform-body">
              <Steppers p="d2" inv={inv} m />
              <AllergyField p="d2" inv={inv} m />
              <p role="alert" className="d2-alert">{inv.error}</p>
            </div>
            <div className="d2-hform-foot">
              <SubmitButton p="d2" />
              <DeadlineNote p="d2" />
            </div>
          </form>
        </section>
      )}

      {s.step === 4 && (
        <section className="d2-screen d2-h4" aria-labelledby="d2-h-gol">
          <div className="d2-confetti" aria-hidden="true">
            {[1, 2, 3, 4, 5, 6].map((n) => <span key={n} className={`d2-cf d2-f${n}`} />)}
          </div>
          <p id="d2-h-gol" className="d2-h4-gol d2-gol">¡GOOOL!</p>
          <p className="d2-h4-text">Ya estás en la alineación, <span>{inv.nombre}</span>.</p>
          <Summary p="d2" inv={inv} className="d2-h4-summary d2-vivo" />
          <p className="d2-h4-wait">¡{party.birthdayKid} ya te está esperando con la camiseta puesta!</p>
          <button type="button" className="d2-h4-edit d2-hover" onClick={s.editar}>Editar mi respuesta</button>
          <p className="d2-h4-footer d2-oro">¡TE ESPERAMOS EN LA CANCHA!</p>
        </section>
      )}
    </div>
  )
}
