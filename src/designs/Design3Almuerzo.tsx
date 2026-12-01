import type { CSSProperties } from 'react'
import { party } from '../config/party'
import { useInvitation, type Invitation } from './useInvitation'
import './design3.css'

// Diseño 3 · Almuerzo — mismo fondo del Panal (hexágonos, brillos, chispas),
// pero con textos de almuerzo familiar y sin mayúsculas sostenidas.

const HEX = 'M28 2L54 17L54 49L28 64L2 49L2 17Z'
// [left %, duración s, retraso s]
const SPARKS = [[10, 5, 0], [26, 6.5, 1.4], [44, 4.8, 3.1], [62, 6, 0.7], [78, 5.4, 2.3], [92, 6.2, 4.2]]

const diasFaltan = () => {
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const fiesta = new Date(party.dateISO)
  fiesta.setHours(0, 0, 0, 0)
  const d = Math.round((fiesta.getTime() - hoy.getTime()) / 86_400_000)
  if (d > 1) return `Faltan ${d} días`
  if (d === 1) return '¡Es mañana!'
  if (d === 0) return '¡Es hoy!'
  return null
}

function Fondo() {
  return (
    <div className="d3-bg" aria-hidden="true">
      <div className="d3-deriva">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="d3-hexPanal" width="56" height="100" patternUnits="userSpaceOnUse">
              <path d="M28 66L0 50L0 16L28 0L56 16L56 50L28 66L28 100" fill="none" stroke="rgba(255,190,215,0.07)" strokeWidth="2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#d3-hexPanal)" />
        </svg>
      </div>
      <div className="d3-glow d3-pulso" />
      <svg className="d3-hexluz d3-hl1" style={{ top: 250, left: '4%' }} width="56" height="64" viewBox="0 0 56 66"><path d={HEX} /></svg>
      <svg className="d3-hexluz d3-hl2" style={{ top: 470, right: '3%' }} width="64" height="74" viewBox="0 0 56 66"><path d={HEX} /></svg>
      <svg className="d3-hexluz d3-hl3" style={{ bottom: 120, left: '5%' }} width="60" height="70" viewBox="0 0 56 66"><path d={HEX} /></svg>
      <div className="d3-sparks">
        {SPARKS.map(([left, dur, delay], i) => (
          <span key={i} className="d3-ch" style={{ left: `${left}%`, animationDuration: `${dur}s`, animationDelay: `${delay}s` } as CSSProperties} />
        ))}
      </div>
    </div>
  )
}

function Pelota({ size, className }: { size: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 7.2l3.3 2.4-1.3 3.9H10l-1.3-3.9z" />
      <path d="M12 7.2V2.6M15.3 9.6l4.4-1.4M14 13.5l2.7 3.8M10 13.5l-2.7 3.8M8.7 9.6L4.3 8.2" />
    </svg>
  )
}

// Dragón con la S (imagen sin fondo en public/dragon.webp, proporción 649×720, humo incluido).
function Dragon({ width, className }: { width: number; className?: string }) {
  return (
    <img
      src="/dragon.webp"
      alt=""
      aria-hidden="true"
      width={width}
      height={Math.round((width * 720) / 649)}
      className={`d3-dragon ${className ?? ''}`}
      decoding="async"
    />
  )
}

function Bienvenida({ inv }: { inv: Invitation }) {
  return (
    <section className="d3-welcome" aria-labelledby="d3-bienvenida">
      <Dragon width={180} className="d3-flotar" />
      <div className="d3-intro">
        <p className="d3-kicker">Almuerzo de cumpleaños</p>
        <h1 id="d3-bienvenida" className="d3-title">Tenés una invitación</h1>
        <p className="d3-lead">Escribí tu nombre para abrirla.</p>
      </div>
      <form onSubmit={inv.entrar} className="d3-card-light d3-vivo d3-welcome-form">
        <label htmlFor="d3-nombre-inicio" className="d3-label">¿Cómo te llamás?</label>
        <input
          id="d3-nombre-inicio"
          className="d3-input"
          type="text"
          autoComplete="given-name"
          enterKeyHint="go"
          placeholder="Tu nombre"
          value={inv.nombreTmp}
          onChange={(e) => inv.onNombreTmp(e.target.value)}
        />
        {inv.errorInicio && <p role="alert" className="d3-alert">Escribí tu nombre para continuar.</p>}
        <button type="submit" className="d3-btn d3-hover">Abrir invitación</button>
      </form>
    </section>
  )
}

function Stepper({ id, title, value, min, onMinus, onPlus, what }: {
  id: string; title: string; value: number; min: number; onMinus: () => void; onPlus: () => void; what: string
}) {
  return (
    <div className="d3-stepper" role="group" aria-labelledby={id}>
      <span id={id} className="d3-stepper-title">{title}</span>
      <div className="d3-stepper-row">
        <button type="button" className="d3-paso" aria-label={`Quitar un ${what}`} disabled={value <= min} onClick={onMinus}>−</button>
        <output aria-live="polite" className="d3-stepper-val">{value}</output>
        <button type="button" className="d3-paso" aria-label={`Agregar un ${what}`} onClick={onPlus}>+</button>
      </div>
    </div>
  )
}

function Confirmacion({ inv }: { inv: Invitation }) {
  const error = inv.error.includes('alineación') ? 'Falta tu nombre.' : inv.error
  return (
    <section id="d3-confirmar" className="d3-card-light d3-vivo d3-rsvp" aria-labelledby="d3-form">
      <div className="d3-rsvp-head">
        <h2 id="d3-form" className="d3-h2">{inv.enviado ? '¡Gracias por confirmar!' : 'Confirmá tu asistencia'}</h2>
        <p>{inv.enviado ? 'Ya te tenemos en la lista.' : 'Así sabemos para cuántos preparar comida.'}</p>
      </div>

      {inv.enviado ? (
        <div className="d3-rsvp-body">
          <div className="d3-summary">
            <div>Invitado: <strong>{inv.nombre}</strong></div>
            <div>Niños: <strong>{inv.ninos}</strong> · Adultos: <strong>{inv.adultos}</strong></div>
            <div>Alergias: <strong>{inv.resumenAlergia}</strong></div>
          </div>
          <button type="button" className="d3-btn-outline" onClick={inv.editar}>Editar mi respuesta</button>
        </div>
      ) : (
        <form onSubmit={inv.enviar} className="d3-rsvp-body">
          <div className="d3-row d3-divider">
            <div className="d3-field">
              <span className="d3-field-label">Invitado</span>
              <span className="d3-field-value">{inv.nombre}</span>
            </div>
            <button type="button" className="d3-link-btn" onClick={inv.cambiarNombre}>Cambiar</button>
          </div>

          <Stepper id="d3-l-ninos" title="Niños" what="niño" value={inv.ninos} min={1} onMinus={inv.menosNinos} onPlus={inv.masNinos} />
          <Stepper id="d3-l-adultos" title="Adultos" what="adulto" value={inv.adultos} min={0} onMinus={inv.menosAdultos} onPlus={inv.masAdultos} />

          <fieldset className="d3-fieldset">
            <legend className="d3-legend">¿Alguien tiene alergia a algún alimento?</legend>
            <div className="d3-choices">
              <button type="button" className="d3-choice" aria-pressed={inv.alergia === 'no'} onClick={inv.elegirNo}>No</button>
              <button type="button" className="d3-choice" aria-pressed={inv.alergia === 'si'} onClick={inv.elegirSi}>Sí</button>
            </div>
            {inv.alergia === 'si' && (
              <div className="d3-allergy">
                <label htmlFor="d3-alergia">¿A qué alimento?</label>
                <input
                  id="d3-alergia"
                  className="d3-input d3-input-sm"
                  type="text"
                  placeholder="Por ejemplo: maní"
                  value={inv.alergiaTexto}
                  onChange={(e) => inv.onAlergia(e.target.value)}
                />
              </div>
            )}
          </fieldset>

          {error && <p role="alert" className="d3-alert">{error}</p>}
          <button type="submit" className="d3-btn d3-hover" disabled={inv.enviando}>
            {inv.enviando ? 'Guardando…' : 'Confirmar asistencia'}
          </button>
          <p className="d3-note">Por favor confirmá antes del {party.rsvpDeadline}.</p>
        </form>
      )}
    </section>
  )
}

function Invitacion({ inv }: { inv: Invitation }) {
  const faltan = diasFaltan()
  return (
    <main className="d3-main">
      <header className="d3-hero">
        <p className="d3-hola">Hola, {inv.nombre}</p>
        <Dragon width={220} className="d3-flotar" />
        <h1 className="d3-title">{party.birthdayKid} cumple {party.age} años</h1>
        <p className="d3-lead">
          Queremos celebrarlo con un almuerzo en familia. Nos encantaría que nos acompañés a comer y a cantarle el cumpleaños.
        </p>
      </header>

      <section className="d3-card-dark" aria-labelledby="d3-detalles">
        <div className="d3-row">
          <h2 id="d3-detalles" className="d3-h2">Detalles</h2>
          {faltan && <span className="d3-chip">{faltan}</span>}
        </div>
        <div className="d3-detail">
          <span className="d3-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
          </span>
          <div className="d3-field"><span className="d3-field-label">Fecha</span><span className="d3-field-value">{party.date}</span></div>
        </div>
        <div className="d3-detail">
          <span className="d3-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
          </span>
          <div className="d3-field"><span className="d3-field-label">Hora</span><span className="d3-field-value">{party.time}</span></div>
        </div>
        <div className="d3-detail">
          <span className="d3-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
          </span>
          <div className="d3-field">
            <span className="d3-field-label">Lugar</span>
            <span className="d3-field-value">{party.place}</span>
            <span className="d3-field-sub">{party.address}</span>
            <span className="d3-links">
              <a className="d3-link" href={party.wazeUrl} target="_blank" rel="noreferrer">Abrir en Waze</a>
              <a className="d3-link" href={party.mapsUrl} target="_blank" rel="noreferrer">Google Maps</a>
            </span>
          </div>
        </div>
      </section>

      <div className="d3-tip">
        <Pelota size={26} className="d3-flotar d3-tip-icon" />
        <p>Si querés, vení con algo morado. A {party.birthdayKid} le va a encantar.</p>
      </div>

      <Confirmacion inv={inv} />

      <footer className="d3-footer">
        <p className="d3-footer-title d3-oro">¡Te esperamos!</p>
        <p className="d3-footer-sub">{party.birthdayKid} y familia · ¡Vamos Morado!</p>
      </footer>
    </main>
  )
}

export function Design3Almuerzo() {
  const inv = useInvitation()
  return (
    <div className="d3">
      <Fondo />
      <div className="d3-content">
        {inv.paso === 'bienvenida' ? <Bienvenida inv={inv} /> : <Invitacion inv={inv} />}
      </div>
    </div>
  )
}
