import type { CSSProperties } from 'react'
import { party } from '../config/party'
import {
  AllergyField, Balon, DeadlineNote, Dock, RsvpForm, RsvpSuccess, Steppers, StoryBar, SubmitButton, Summary, WelcomeForm, useStory,
} from './shared'
import { scrollToId, useCountdown, useInvitation, type Invitation } from './useInvitation'
import { useIsMobile, useMobileVariant } from './useIsMobile'
import './design1.css'

// Diseño 1 · Pincelada — trazos de pintura, tipografía Anton + Permanent Marker.
// Escritorio y móvil "scroll" comparten estructura (cambian tamaños por CSS);
// móvil "historia" es un flujo por pasos (D1Historia, más abajo).

type Countdown = ReturnType<typeof useCountdown>

// ── Fondo ──
type Trazo = [anim: string, top: number, h: number, radius: string, bg: string, opacity: number]
const TRAZOS_D: Trazo[] = [
  ['ta', 80, 90, '60px 20px 80px 30px', '#5A0F2E', 0.8],
  ['tb', 260, 40, '40px 10px 50px 20px', '#A32558', 0.7],
  ['tc', 420, 120, '90px 30px 70px 40px', '#64122F', 0.7],
  ['ta', 700, 26, '30px', '#B8346B', 0.6],
  ['tb', 1150, 140, '100px 40px 90px 20px', '#5A0F2E', 0.65],
  ['tc', 1500, 50, '50px 20px', '#A32558', 0.55],
  ['ta', 2050, 110, '80px 30px 60px 40px', '#5A0F2E', 0.65],
  ['tb', 2600, 34, '40px', '#B8346B', 0.5],
]
const TRAZOS_M: Trazo[] = [
  ['ta', 70, 70, '60px 20px 80px 30px', '#5A0F2E', 0.8],
  ['tb', 260, 30, '40px 10px 50px 20px', '#A32558', 0.7],
  ['tc', 460, 100, '90px 30px 70px 40px', '#64122F', 0.7],
  ['ta', 900, 26, '30px', '#B8346B', 0.6],
  ['tb', 1250, 110, '100px 40px 90px 20px', '#5A0F2E', 0.65],
  ['tc', 1800, 40, '50px 20px', '#A32558', 0.55],
  ['ta', 2300, 90, '80px 30px 60px 40px', '#5A0F2E', 0.65],
]
const TRAZOS_H: Trazo[] = [
  ['ta', 70, 70, '60px 20px 80px 30px', '#5A0F2E', 0.8],
  ['tb', 230, 30, '40px 10px 50px 20px', '#A32558', 0.7],
  ['tc', 400, 100, '90px 30px 70px 40px', '#64122F', 0.7],
  ['ta', 620, 22, '30px', '#B8346B', 0.6],
  ['tb', 720, 90, '100px 40px 90px 20px', '#5A0F2E', 0.65],
]
// [left %, tamaño, duración s, retraso s, rosa?]
type Star = [number, number, number, number, boolean?]
const STARS_D: Star[] = [[6, 18, 9, 0], [17, 12, 11, 2, true], [29, 22, 8, 4], [42, 14, 12, 1, true], [55, 20, 10, 3], [68, 12, 9.5, 5, true], [80, 24, 11, 0.5], [92, 16, 8.5, 2.5, true]]
const STARS_M: Star[] = [[6, 16, 9, 0], [24, 11, 11, 2, true], [44, 18, 8, 4], [62, 12, 12, 1, true], [80, 20, 10, 3], [93, 13, 9.5, 5, true]]
const STARS_H: Star[] = [[6, 16, 7, 0], [24, 11, 9, 2, true], [44, 18, 6.5, 4], [62, 12, 10, 1, true], [80, 20, 8, 3], [93, 13, 7.5, 5, true]]

function Fondo({ trazos, stars, caida }: { trazos: Trazo[]; stars: Star[]; caida: number }) {
  return (
    <div className="d1-bg" aria-hidden="true">
      {trazos.map(([a, top, h, r, bg, o], i) => (
        <div key={i} className={`d1-trazo d1-${a}`} style={{ top, height: h, borderRadius: r, background: bg, opacity: o }} />
      ))}
      {stars.map(([left, size, dur, delay, pink], i) => (
        <span key={i} className="d1-est" style={{
          left: `${left}%`, fontSize: size, animationDuration: `${dur}s`, animationDelay: `${delay}s`,
          color: pink ? '#FFC2D8' : undefined, '--caida': `${caida}px`,
        } as CSSProperties}>★</span>
      ))}
    </div>
  )
}

// ── Piezas ──
const RING = [[130, 18], [195, 36], [238, 84], [252, 136], [238, 190], [195, 236], [130, 256], [65, 236], [22, 190], [8, 136], [22, 84], [65, 36]]

function StarRing() {
  return (
    <svg className="d1-girar d1-ring" aria-hidden="true" viewBox="0 0 260 260">
      <g fill="#FFFFFF">
        {RING.map(([x, y]) => <text key={`${x}-${y}`} x={x} y={y} textAnchor="middle" fontSize="18">★</text>)}
      </g>
    </svg>
  )
}

const MARQ_1 = ['¡VAMOS MORADO!', `${party.age} AÑOS`, 'PURA VIDA', '¡SAPRISSA, SAPRISSA!']
const MARQ_2 = ['no faltés', 'goles, pastel y diversión', 'traé tu grito de gol']

function Track({ items, sep, className }: { items: string[]; sep: string; className: string }) {
  const once = items.flatMap((t) => [t, sep])
  return (
    <div className={`d1-marq-track ${className}`}>
      {[...once, ...once].map((t, i) => <span key={i}>{t}</span>)}
    </div>
  )
}

function Welcome({ inv }: { inv: Invitation }) {
  return (
    <section aria-labelledby="d1-bienvenida" className="d1-welcome">
      <div className="d1-welcome-inner">
        <p className="d1-kicker">¡Atención, afición morada!</p>
        <div className="d1-emblem d1-emblem-welcome">
          <StarRing />
          <div className="d1-balon d1-balon-welcome"><Balon size={116} fill="#7E1740" stroke="#3D0718" /></div>
        </div>
        <h1 id="d1-bienvenida" className="d1-welcome-title d1-golpe">¡Tenés una<br />invitación!</h1>
        <p className="d1-lead">Escribí tu nombre para abrirla.</p>
        <WelcomeForm p="d1" inv={inv} />
      </div>
    </section>
  )
}

function HeroTop({ inv, m, short = false }: { inv: Invitation; m: boolean; short?: boolean }) {
  return (
    <>
      <p className="d1-kicker d1-kicker-lg">¡Atención, {inv.nombre}!</p>
      <div className="d1-hero-row">
        {m ? (
          <div className="d1-balon d1-balon-sm"><Balon size={84} fill="#7E1740" stroke="#3D0718" /></div>
        ) : (
          <div className="d1-emblem d1-emblem-hero">
            <StarRing />
            <div className="d1-balon d1-balon-hero"><Balon size={150} fill="#7E1740" stroke="#3D0718" detail label="Balón de fútbol" /></div>
          </div>
        )}
        <div className="d1-age d1-pintar"><span>{party.age}</span></div>
      </div>
      <h1 className="d1-hero-title d1-golpe">¡Se armó<br />la mejenga!</h1>
      <svg aria-hidden="true" width="360" height="26" viewBox="0 0 360 26" className="d1-underline">
        <path className="d1-subr" d="M6 18 C 80 4, 160 26, 230 10 S 340 8, 354 14" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
      </svg>
      <p className="d1-hero-text d1-entrar">
        <strong>{party.birthdayKid}</strong> cumple {party.age} años y te llama a jugar el partido de su vida.{' '}
        {short ? '¡Ponete la morada!' : '¡Ponete la morada, que sin vos no hay fiesta!'}
      </p>
    </>
  )
}

function CountRow({ c, m }: { c: Countdown; m: boolean }) {
  return (
    <div className="d1-count-row">
      <div className="d1-count d1-r1 d1-ola"><div className="d1-count-num">{c.dias}</div><div className="d1-count-label">DÍAS</div></div>
      <div className="d1-count d1-r2 d1-ola d1-ola2"><div className="d1-count-num">{c.horas}</div><div className="d1-count-label">HORAS</div></div>
      <div className="d1-count d1-r1 d1-ola d1-ola3"><div className="d1-count-num">{c.minutos}</div><div className="d1-count-label">{m ? 'MIN' : 'MINUTOS'}</div></div>
      <div className="d1-count d1-r2 d1-dark d1-ola d1-ola4"><div className="d1-count-num d1-latido">{c.segundos}</div><div className="d1-count-label">{m ? 'SEG' : 'SEGUNDOS'}</div></div>
    </div>
  )
}

function Tiles() {
  return (
    <div className="d1-tiles">
      <div className="d1-tile d1-tile-a"><div className="d1-tile-label">Cuándo</div><div className="d1-tile-value">{party.date}</div></div>
      <div className="d1-tile d1-tile-b"><div className="d1-tile-label">A qué hora</div><div className="d1-tile-value">{party.time}</div></div>
      <div className="d1-tile d1-tile-b"><div className="d1-tile-label">Dónde</div><div className="d1-tile-value">{party.place} · {party.address}</div></div>
      <div className="d1-tile d1-tile-a d1-tile-light"><div className="d1-tile-label">Cómo venir</div><div className="d1-tile-value">¡Con la camiseta morada puesta!</div></div>
    </div>
  )
}

// ── Página ──
export function Design1Pincelada() {
  const inv = useInvitation()
  const c = useCountdown(party.dateISO)
  const m = useIsMobile()
  const variant = useMobileVariant()

  if (m && variant === 'historia') return <D1Historia inv={inv} c={c} />

  return (
    <div className="d1">
      <Fondo trazos={m ? TRAZOS_M : TRAZOS_D} stars={m ? STARS_M : STARS_D} caida={m ? 1400 : 1100} />

      {inv.paso === 'bienvenida' ? (
        <Welcome inv={inv} />
      ) : (
        <>
          <header className="d1-hero">
            <div className="d1-hero-inner">
              <HeroTop inv={inv} m={m} />
              {!m && (
                <button type="button" className="d1-cta d1-hover d1-latido" onClick={() => scrollToId('d1-confirmar')}>
                  CONFIRMÁ TU LUGAR
                </button>
              )}
            </div>
          </header>

          <div className="d1-bands" aria-hidden="true">
            <div className="d1-band1"><Track items={MARQ_1} sep="★" className="d1-marq" /></div>
            <div className="d1-band2"><Track items={MARQ_2} sep="✦" className="d1-marq-inv" /></div>
          </div>

          <section aria-labelledby="d1-cuenta" className="d1-countdown">
            <div className="d1-wrap d1-stack">
              <h2 id="d1-cuenta" className="d1-h2-marker">Falta poquito para el pitazo…</h2>
              <CountRow c={c} m={m} />
            </div>
          </section>

          <section aria-labelledby="d1-ficha" className="d1-section">
            <div className="d1-wrap d1-stack-sm">
              <h2 id="d1-ficha" className="d1-h2-anton">LA PREVIA DEL PARTIDO</h2>
              <Tiles />
            </div>
          </section>

          <section id="d1-confirmar" aria-labelledby="d1-form" className="d1-rsvp">
            <div className="d1-rsvp-card">
              <div className="d1-rsvp-head">
                <h2 id="d1-form">¿CELEBRÁS CON NOSOTROS?</h2>
                <p>{m ? `Jugador convocado: ${inv.nombre}` : 'Llená la alineación y confirmá tu asistencia.'}</p>
              </div>
              {inv.enviado ? (
                <RsvpSuccess p="d1" inv={inv} m={m} waiting="ya te está esperando en la cancha!" />
              ) : (
                <RsvpForm p="d1" inv={inv} m={m} />
              )}
            </div>
          </section>

          <footer className="d1-footer">
            <p className="d1-footer-title">¡TE ESPERAMOS EN LA CANCHA!</p>
            <p className="d1-footer-sub">{party.birthdayKid} y familia · {m ? '¡Vamos Morado!' : '¡Pura vida y vamos Morado!'}</p>
          </footer>

          {m && !inv.enviado && <Dock p="d1" dias={c.dias} target="d1-confirmar" />}
        </>
      )}
    </div>
  )
}

// ── Móvil · variante Historia (pantallas paso a paso) ──
function D1Historia({ inv, c }: { inv: Invitation; c: Countdown }) {
  const s = useStory(inv)

  return (
    <div className="d1 d1-story">
      <Fondo trazos={TRAZOS_H} stars={STARS_H} caida={900} />

      {s.step > 0 && (
        <StoryBar p="d1" step={s.step} onBack={s.atras}>
          Cumple {party.age} de {party.birthdayKid}
        </StoryBar>
      )}

      {s.step === 0 && (
        <div className="d1-screen d1-entra-x">
          <Welcome inv={inv} />
        </div>
      )}

      {s.step === 1 && (
        <section className="d1-screen d1-entra-x d1-h1" aria-label="Invitación">
          <HeroTop inv={inv} m short />
          <div className="d1-h-band" aria-hidden="true">
            <div className="d1-band1"><Track items={MARQ_1.slice(0, 3)} sep="★" className="d1-marq" /></div>
          </div>
          <div className="d1-h-cta">
            <button type="button" className="d1-btn-block d1-btn-light d1-hover d1-latido" onClick={s.siguiente}>
              VER LA PREVIA DEL PARTIDO
            </button>
          </div>
        </section>
      )}

      {s.step === 2 && (
        <section className="d1-screen d1-entra-x d1-h2s" aria-labelledby="d1-h-cuenta">
          <h2 id="d1-h-cuenta" className="d1-h2-marker">Falta poquito para el pitazo…</h2>
          <CountRow c={c} m />
          <Tiles />
          <button type="button" className="d1-btn-block d1-btn-dark d1-hover d1-latido" onClick={s.siguiente}>
            ¿CELEBRÁS CON NOSOTROS?
          </button>
        </section>
      )}

      {s.step === 3 && (
        <section className="d1-screen d1-entra-x d1-h3" aria-labelledby="d1-h-form">
          <form onSubmit={inv.enviar} className="d1-hform">
            <div className="d1-rsvp-head">
              <h2 id="d1-h-form">ARMÁ LA ALINEACIÓN</h2>
              <p>Jugador convocado: {inv.nombre}</p>
            </div>
            <div className="d1-hform-body">
              <Steppers p="d1" inv={inv} m />
              <AllergyField p="d1" inv={inv} m />
              <p role="alert" className="d1-alert">{inv.error}</p>
            </div>
            <div className="d1-hform-foot">
              <SubmitButton p="d1" />
              <DeadlineNote p="d1" />
            </div>
          </form>
        </section>
      )}

      {s.step === 4 && (
        <section className="d1-screen d1-h4" aria-labelledby="d1-h-gol">
          <div className="d1-balon d1-balon-gol"><Balon size={90} fill="#7E1740" stroke="#3D0718" /></div>
          <p id="d1-h-gol" className="d1-h4-gol d1-gol">¡GOOOOL!</p>
          <p className="d1-h4-text">Ya estás en la alineación, <span>{inv.nombre}</span>.</p>
          <Summary p="d1" inv={inv} className="d1-h4-summary" />
          <p className="d1-h4-wait">¡{party.birthdayKid} ya te está esperando en la cancha!</p>
          <button type="button" className="d1-h4-edit d1-hover" onClick={s.editar}>Editar mi respuesta</button>
        </section>
      )}
    </div>
  )
}
