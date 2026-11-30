import { useState, type ReactNode } from 'react'
import { party } from '../config/party'
import type { Invitation } from './useInvitation'

// Piezas con la misma estructura en todos los diseños.
// `p` es el prefijo de clases CSS del diseño (ej. "d1" → .d1-input, .d1-paso…),
// así cada diseño las estiliza a su manera desde su propio .css.
// `m` = versión móvil (textos más cortos y otro orden en algunos bloques).

export function Balon({ size, fill, stroke, strokeWidth = 3, detail = false, label }: {
  size: number
  fill: string
  stroke: string
  strokeWidth?: number
  detail?: boolean
  label?: string
}) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <circle cx="50" cy="50" r="46" fill="#FFFFFF" stroke={stroke} strokeWidth={strokeWidth} />
      <polygon points="50,30 69,44 62,66 38,66 31,44" fill={fill} />
      <path d="M50 30 L50 6 M69 44 L92 36 M62 66 L76 88 M38 66 L24 88 M31 44 L8 36" stroke={stroke} strokeWidth={strokeWidth} />
      {detail && (
        <>
          <polygon points="50,4 58,9 50,13 42,9" fill={fill} />
          <polygon points="93,38 92,48 85,44 88,36" fill={fill} />
          <polygon points="7,38 8,48 15,44 12,36" fill={fill} />
        </>
      )}
    </svg>
  )
}

export function WelcomeForm({ p, inv }: { p: string; inv: Invitation }) {
  return (
    <form onSubmit={inv.entrar} className={`${p}-welcome-form`}>
      <label htmlFor={`${p}-nombre-inicio`} className={`${p}-welcome-label`}>
        ¿Cómo te llamás?
      </label>
      <input
        id={`${p}-nombre-inicio`}
        className={`${p}-input`}
        type="text"
        autoComplete="given-name"
        enterKeyHint="go"
        placeholder="Escribí tu nombre"
        value={inv.nombreTmp}
        onChange={(e) => inv.onNombreTmp(e.target.value)}
      />
      <p role="alert" className={`${p}-alert`}>{inv.errorInicio}</p>
      <button type="submit" className={`${p}-btn-primary ${p}-hover`}>
        ABRIR MI INVITACIÓN
      </button>
    </form>
  )
}

function Stepper({ p, m, id, title, hint, value, min, onMinus, onPlus, what }: {
  p: string
  m: boolean
  id: string
  title: string
  hint: string
  value: number
  min: number
  onMinus: () => void
  onPlus: () => void
  what: string
}) {
  const row = (
    <div role="group" aria-labelledby={id} className={`${p}-stepper-row`}>
      <button type="button" className={`${p}-paso ${p}-hover`} aria-label={`Quitar un ${what}`} disabled={value <= min} onClick={onMinus}>
        −
      </button>
      <output aria-live="polite" className={`${p}-stepper-val`}>{value}</output>
      <button type="button" className={`${p}-paso ${p}-hover`} aria-label={`Agregar un ${what}`} onClick={onPlus}>
        +
      </button>
    </div>
  )
  return (
    <div className={`${p}-panel ${p}-stepper`}>
      {m ? (
        <>
          <div id={id} className={`${p}-stepper-title`}>{title}</div>
          {row}
          <div className={`${p}-hint`}>{hint}</div>
        </>
      ) : (
        <>
          <div>
            <div id={id} className={`${p}-stepper-title`}>{title}</div>
            <div className={`${p}-hint`}>{hint}</div>
          </div>
          {row}
        </>
      )}
    </div>
  )
}

export function Steppers({ p, inv, m }: { p: string; inv: Invitation; m: boolean }) {
  return (
    <div className={`${p}-steppers`}>
      <Stepper p={p} m={m} id={`${p}-l-ninos`} what="niño"
        title={m ? 'Niños' : 'Niños que asisten'} hint={m ? 'Mínimo 1' : 'Mínimo 1 jugador'}
        value={inv.ninos} min={1} onMinus={inv.menosNinos} onPlus={inv.masNinos} />
      <Stepper p={p} m={m} id={`${p}-l-adultos`} what="adulto"
        title={m ? 'Adultos' : 'Adultos que acompañan'} hint={m ? 'La barra cuenta' : 'La barra también cuenta'}
        value={inv.adultos} min={0} onMinus={inv.menosAdultos} onPlus={inv.masAdultos} />
    </div>
  )
}

export function AllergyField({ p, inv, m }: { p: string; inv: Invitation; m: boolean }) {
  return (
    <fieldset className={`${p}-fieldset`}>
      <legend className={`${p}-legend`}>¿Alguna alergia a algún alimento?</legend>
      <div className={`${p}-choices`}>
        <button type="button" className={`${p}-choice ${p}-hover`} aria-pressed={inv.alergia === 'no'} onClick={inv.elegirNo}>
          {m ? 'No' : 'No, ninguna'}
        </button>
        <button type="button" className={`${p}-choice ${p}-hover`} aria-pressed={inv.alergia === 'si'} onClick={inv.elegirSi}>
          {m ? 'Sí' : 'Sí, tengo alergia'}
        </button>
      </div>
      {inv.alergia === 'si' && (
        <div className={`${p}-allergy`}>
          <label htmlFor={`${p}-alergia`}>{m ? '¿A qué alimento?' : '¿A qué alimento? Contanos para cuidarte'}</label>
          <textarea
            id={`${p}-alergia`}
            className={`${p}-input ${p}-textarea`}
            rows={m ? 2 : 3}
            placeholder="Ej.: maní, lácteos, gluten…"
            value={inv.alergiaTexto}
            onChange={(e) => inv.onAlergia(e.target.value)}
          />
        </div>
      )}
    </fieldset>
  )
}

export function SubmitButton({ p }: { p: string }) {
  return (
    <button type="submit" className={`${p}-btn-primary ${p}-submit ${p}-hover`}>
      ¡ME APUNTO A FESTEJAR!
    </button>
  )
}

export function DeadlineNote({ p }: { p: string }) {
  return <p className={`${p}-note`}>Confirmá antes del {party.rsvpDeadline}.</p>
}

export function RsvpForm({ p, inv, m }: { p: string; inv: Invitation; m: boolean }) {
  return (
    <form onSubmit={inv.enviar} className={`${p}-form`}>
      {!m && (
        <div className={`${p}-panel ${p}-player`}>
          <div>
            <div className={`${p}-caps`}>JUGADOR CONVOCADO</div>
            <div className={`${p}-player-name`}>{inv.nombre}</div>
          </div>
          <button type="button" className={`${p}-btn-outline ${p}-hover`} onClick={inv.cambiarNombre}>
            Cambiar nombre
          </button>
        </div>
      )}
      <Steppers p={p} inv={inv} m={m} />
      <AllergyField p={p} inv={inv} m={m} />
      <p role="alert" className={`${p}-alert`}>{inv.error}</p>
      <SubmitButton p={p} />
      <DeadlineNote p={p} />
    </form>
  )
}

export function Summary({ p, inv, className = '' }: { p: string; inv: Invitation; className?: string }) {
  return (
    <div className={className || `${p}-panel ${p}-summary`}>
      <div>
        Niños: <strong>{inv.ninos}</strong> · Adultos: <strong>{inv.adultos}</strong>
      </div>
      <div>
        Alergias: <strong>{inv.resumenAlergia}</strong>
      </div>
    </div>
  )
}

export function RsvpSuccess({ p, inv, waiting, m, gol = '¡GOOOOL!' }: {
  p: string
  inv: Invitation
  waiting: string
  m: boolean
  gol?: string
}) {
  return (
    <div className={`${p}-success`}>
      <p className={`${p}-gol`}>{gol}</p>
      <p className={`${p}-success-text`}>
        Ya estás en la alineación, <span className={`${p}-success-name`}>{inv.nombre}</span>.
      </p>
      <Summary p={p} inv={inv} />
      {!m && (
        <p className={`${p}-waiting`}>
          ¡{party.birthdayKid} {waiting}
        </p>
      )}
      <button type="button" className={`${p}-btn-outline ${p}-hover`} onClick={inv.editar}>
        Editar mi respuesta
      </button>
    </div>
  )
}

// ── Variante móvil "historia": barra de progreso + navegación por pasos ──

export function useStory(inv: Invitation) {
  const [etapa, setEtapa] = useState(1)
  const step = inv.paso === 'bienvenida' ? 0 : inv.enviado ? 4 : etapa
  return {
    step,
    siguiente: () => setEtapa((e) => Math.min(3, e + 1)),
    atras: () => {
      if (step === 4) {
        inv.editar()
        setEtapa(3)
      } else if (step === 1) inv.cambiarNombre()
      else setEtapa((e) => Math.max(1, e - 1))
    },
    editar: () => {
      inv.editar()
      setEtapa(3)
    },
  }
}

export function StoryBar({ p, step, onBack, children }: { p: string; step: number; onBack: () => void; children: ReactNode }) {
  return (
    <div className={`${p}-story-bar`}>
      <div className={`${p}-segs`}>
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className={`${p}-seg`}>{step >= n && <div className={`${p}-seg-fill`} />}</div>
        ))}
      </div>
      <div className={`${p}-story-row`}>
        <button type="button" aria-label="Volver" className={`${p}-back`} onClick={onBack}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <span className={`${p}-story-title`}>{children}</span>
        <span style={{ width: 44 }} />
      </div>
    </div>
  )
}

// Barra fija inferior de la variante "scroll".
export function Dock({ p, dias, target }: { p: string; dias: string; target: string }) {
  return (
    <div className={`${p}-dock ${p}-sube`}>
      <div className={`${p}-dock-days`}>
        <b>{dias}</b>
        <small>DÍAS</small>
      </div>
      <button type="button" className={`${p}-dock-btn ${p}-latido`} onClick={() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })}>
        CONFIRMAR ASISTENCIA
      </button>
    </div>
  )
}
