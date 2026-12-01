import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth'
import { auth } from '../firebase/config'
import { useAuth } from '../context/AuthContext'
import { eliminarConfirmacion, escucharConfirmaciones, type Confirmacion } from '../firebase/confirmaciones'
import { esAdmin } from '../config/admins'
import { party } from '../config/party'
import './mama.css'

// Panel privado de confirmaciones. Ruta: /mama
// Especificación: Claude outputs/Panel-mama-diseno.md · referencia visual: Claude outputs/Registros.dc.html

// ── Formato "29 nov, 6:05 p.m." en hora de Costa Rica ──
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const partesFecha = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Costa_Rica',
  day: 'numeric',
  month: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})
function fmt(d: Date) {
  const p = Object.fromEntries(partesFecha.formatToParts(d).map((x) => [x.type, x.value]))
  return `${p.day} ${MESES[Number(p.month) - 1]}, ${p.hour}:${p.minute} ${p.dayPeriod === 'AM' ? 'a.m.' : 'p.m.'}`
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
const normalizar = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const iniciales = (nombre: string) =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')

// Mientras el servidor no asigna la hora (escritura pendiente), se usa la local.
const fechaDe = (c: Confirmacion) => c.creado ?? new Date()

// ── Íconos (decorativos) ──
const ico = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
const IcoFecha = () => <svg {...ico}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
const IcoHora = () => <svg {...ico}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
const IcoLugar = () => <svg {...ico}><path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
const IcoAviso = () => <svg {...ico} width={20} height={20} stroke="#8A5300"><path d="M12 3.5l9 16H3z" /><path d="M12 10v4.5M12 17.5v.01" /></svg>
const IcoBasura = () => <svg {...ico} width={18} height={18}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
const IcoLupa =() => <svg {...ico} width={18} height={18} stroke="#6B6572"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>
const IcoGoogle = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
)

// ── Inicio de sesión ──
function mensajeError(code: string) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'Correo o contraseña incorrectos.'
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Esperá unos minutos.'
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return ''
    case 'auth/unauthorized-domain':
      return 'Este dominio no está autorizado en Firebase (Authentication → Configuración → Dominios autorizados).'
    case 'auth/operation-not-allowed':
      return 'Este método de acceso no está activado en Firebase.'
    default:
      return 'No se pudo iniciar sesión. Intentá de nuevo.'
  }
}

function Entrar({ sinAcceso }: { sinAcceso?: string | null }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const conCorreo = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (err) {
      setError(mensajeError((err as { code?: string }).code ?? ''))
    } finally {
      setCargando(false)
    }
  }

  const conGoogle = async () => {
    setError('')
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch (err) {
      setError(mensajeError((err as { code?: string }).code ?? ''))
    }
  }

  return (
    <div className="mm-login">
      <div>
        <p className="mm-kicker">Almuerzo de {party.birthdayKid}</p>
        <h1 className="mm-title">Panel de confirmaciones</h1>
      </div>
      <p>Iniciá sesión con el correo autorizado para ver las confirmaciones.</p>

      {sinAcceso ? (
        <div className="mm-card">
          <p className="mm-login-error">La cuenta {sinAcceso} no tiene acceso a este panel.</p>
          <button type="button" className="mm-btn" onClick={() => signOut(auth)}>Usar otra cuenta</button>
        </div>
      ) : (
        <form className="mm-card" onSubmit={conCorreo}>
          <label className="mm-field">
            Correo
            <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="mm-field">
            Contraseña
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p role="alert" className="mm-login-error">{error}</p>}
          <button type="submit" className="mm-btn" disabled={cargando}>{cargando ? 'Entrando…' : 'Entrar'}</button>
          <div className="mm-sep">o</div>
          <button type="button" className="mm-btn-google" onClick={conGoogle}>
            <IcoGoogle /> Entrar con Google
          </button>
        </form>
      )}
    </div>
  )
}

// ── Excel (CSV) ──
function descargarCSV(items: Confirmacion[]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
  const filas = [
    ['Invitado', 'Niños', 'Adultos', 'Total', 'Alergia', 'Registrado'],
    ...items.map((c) => [c.nombre, c.ninos, c.adultos, c.ninos + c.adultos, c.alergia || 'Ninguna', fmt(fechaDe(c))]),
  ]
  // BOM para que Excel respete las tildes
  const blob = new Blob(['﻿' + filas.map((f) => f.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `confirmaciones-${party.birthdayKid.toLowerCase()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// ── Diálogo para confirmar la eliminación ──
// <dialog> nativo: atrapa el foco, cierra con Esc y oculta el resto a lectores de pantalla.
function ConfirmarEliminar({ registro, onCerrar }: { registro: Confirmacion | null; onCerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [borrando, setBorrando] = useState(false)
  const [error, setError] = useState('')
  // Se conserva el último registro para que el contenido no desaparezca mientras se cierra.
  const [mostrado, setMostrado] = useState<Confirmacion | null>(registro)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (registro) {
      setMostrado(registro)
      setError('')
      setBorrando(false)
      if (!d.open) d.showModal()
    } else if (d.open) d.close()
  }, [registro])

  const cerrar = () => {
    if (!borrando) onCerrar()
  }

  const confirmar = async () => {
    if (!mostrado) return
    setBorrando(true)
    setError('')
    try {
      await eliminarConfirmacion(mostrado.id)
      onCerrar()
    } catch (err) {
      console.error(err)
      setError('No se pudo eliminar. Revisá tu conexión e intentá de nuevo.')
    } finally {
      setBorrando(false)
    }
  }

  const c = mostrado
  return (
    <dialog
      ref={ref}
      className="mm-modal"
      aria-labelledby="mm-modal-titulo"
      aria-describedby="mm-modal-texto"
      onCancel={(e) => {
        e.preventDefault()
        cerrar()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) cerrar() // clic en el fondo
      }}
    >
      {c && (
        <div className="mm-modal-body">
          <span className="mm-modal-ico" aria-hidden="true"><IcoBasura /></span>
          <h2 id="mm-modal-titulo" className="mm-modal-titulo">¿Eliminar este registro?</h2>
          <p id="mm-modal-texto" className="mm-modal-texto">
            Se va a quitar de la lista y de los totales. Esta acción no se puede deshacer.
          </p>

          <div className="mm-modal-registro">
            <span className="mm-avatar" aria-hidden="true">{iniciales(c.nombre)}</span>
            <div className="mm-fila-nombre">
              <strong>{c.nombre}</strong>
              <span>
                {plural(c.ninos, 'niño', 'niños')} · {plural(c.adultos, 'adulto', 'adultos')} · {fmt(fechaDe(c))}
              </span>
            </div>
          </div>

          {error && <p role="alert" className="mm-modal-error">{error}</p>}

          <div className="mm-modal-acciones">
            <button type="button" className="mm-btn-sec" onClick={cerrar} disabled={borrando} autoFocus>
              Cancelar
            </button>
            <button type="button" className="mm-btn-peligro" onClick={confirmar} disabled={borrando}>
              {borrando ? 'Eliminando…' : 'Eliminar'}
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}

// ── Panel ──
function Panel() {
  const [items, setItems] = useState<Confirmacion[] | null>(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [aEliminar, setAEliminar] = useState<Confirmacion | null>(null)

  useEffect(
    () =>
      escucharConfirmaciones(
        (data) => {
          setItems(data)
          setError('')
        },
        (err) => {
          console.error(err)
          setError('No se pudieron cargar las confirmaciones. Revisá que las reglas de Firestore estén publicadas.')
        },
      ),
    [],
  )

  const lista = items ?? []
  const ninos = lista.reduce((s, c) => s + c.ninos, 0)
  const adultos = lista.reduce((s, c) => s + c.adultos, 0)
  const alergias = lista.filter((c) => c.alergia)
  const filas = useMemo(() => {
    const nq = normalizar(q.trim())
    return nq ? lista.filter((c) => normalizar(c.nombre).includes(nq)) : lista
  }, [lista, q])

  return (
    <div className="mm-wrap">
      <header className="mm-header">
        <div className="mm-header-main">
          <p className="mm-kicker">Panel de confirmaciones</p>
          <h1 className="mm-title">Almuerzo de {party.birthdayKid}</h1>
          <div className="mm-meta">
            <span><IcoFecha />{party.date}</span>
            <span><IcoHora />{party.time}</span>
            <span><IcoLugar />{party.place}</span>
          </div>
        </div>
        {items && (
          <span className="mm-pill">
            <span className="mm-dot" aria-hidden="true" />
            {lista.length ? `Última confirmación: ${fmt(fechaDe(lista[0]))}` : 'Aún no hay confirmaciones'}
          </span>
        )}
      </header>

      {error && <p role="alert" className="mm-error">{error}</p>}

      <section aria-label="Resumen" className="mm-resumen">
        <div className="mm-stat mm-stat-total">
          <span className="mm-stat-label">Asisten en total</span>
          <span className="mm-stat-num">{items ? ninos + adultos : '–'}</span>
          <span className="mm-stat-sub">personas</span>
        </div>
        {[
          ['Niños', ninos],
          ['Adultos', adultos],
          ['Registros', lista.length],
        ].map(([label, n]) => (
          <div key={label} className="mm-stat">
            <span className="mm-stat-label">{label}</span>
            <span className="mm-stat-num">{items ? n : '–'}</span>
          </div>
        ))}
      </section>

      {alergias.length > 0 && (
        <section aria-labelledby="mm-alergias" className="mm-alergias">
          <div className="mm-alergias-head">
            <IcoAviso />
            <h2 id="mm-alergias">Alergias a tener en cuenta</h2>
          </div>
          <div className="mm-alergias-list">
            {alergias.map((c) => (
              <span key={c.id} className="mm-alergia-chip"><strong>{c.nombre}</strong> · {c.alergia}</span>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="mm-lista" className="mm-lista">
        <div className="mm-lista-head">
          <div className="mm-lista-title">
            <h2 id="mm-lista">Registros</h2>
            {items && <span>{plural(filas.length, 'registro', 'registros')}</span>}
          </div>
          <div className="mm-buscar">
            <label htmlFor="mm-buscar" className="mm-sr">Buscar por nombre</label>
            <IcoLupa />
            <input id="mm-buscar" type="search" placeholder="Buscar por nombre" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>

        {items === null && !error && <p className="mm-vacio">Cargando confirmaciones…</p>}
        {items?.length === 0 && (
          <p className="mm-vacio">Todavía nadie ha confirmado. Las confirmaciones aparecerán aquí en cuanto lleguen.</p>
        )}
        {lista.length > 0 && filas.length === 0 && <p className="mm-vacio">No hay registros con ese nombre.</p>}

        {filas.map((c) => (
          <div key={c.id} className="mm-fila">
            <div className="mm-fila-quien">
              <span className="mm-avatar" aria-hidden="true">{iniciales(c.nombre)}</span>
              <div className="mm-fila-nombre">
                <strong>{c.nombre}</strong>
                <span><span className="mm-solo-desk">Registrado el </span>{fmt(fechaDe(c))}{c.actualizado ? ' · editado' : ''}</span>
              </div>
            </div>
            <div className="mm-fila-datos">
              <div className="mm-chips">
                <span className="mm-chip">{plural(c.ninos, 'niño', 'niños')}</span>
                <span className="mm-chip">{plural(c.adultos, 'adulto', 'adultos')}</span>
                {c.alergia && <span className="mm-chip mm-chip-alergia">Alergia: {c.alergia}</span>}
              </div>
              <span className="mm-fila-total">{plural(c.ninos + c.adultos, 'persona', 'personas')}</span>
            </div>
            <button
              type="button"
              className="mm-borrar"
              onClick={() => setAEliminar(c)}
              aria-haspopup="dialog"
              aria-label={`Eliminar el registro de ${c.nombre}`}
              title="Eliminar registro"
            >
              <IcoBasura />
            </button>
          </div>
        ))}
      </section>

      <ConfirmarEliminar registro={aEliminar} onCerrar={() => setAEliminar(null)} />

      <div className="mm-pie">
        {lista.length > 0 && (
          <button type="button" className="mm-link" onClick={() => descargarCSV(lista)}>Descargar en Excel</button>
        )}
        <button type="button" className="mm-link" onClick={() => signOut(auth)}>Cerrar sesión ({auth.currentUser?.email})</button>
      </div>
    </div>
  )
}

export function Mama() {
  const { user, loading } = useAuth()

  // Este panel es de fondo claro (el resto del sitio es vino oscuro).
  useEffect(() => {
    document.documentElement.classList.add('fondo-claro')
    const meta = document.querySelector('meta[name="theme-color"]')
    const antes = meta?.getAttribute('content')
    meta?.setAttribute('content', '#f6f4f1')
    return () => {
      document.documentElement.classList.remove('fondo-claro')
      if (antes) meta?.setAttribute('content', antes)
    }
  }, [])

  let contenido
  if (loading) contenido = <p className="mm-vacio" style={{ border: 0 }}>Cargando…</p>
  else if (!user) contenido = <Entrar />
  else if (!esAdmin(user.email)) contenido = <Entrar sinAcceso={user.email ?? 'actual'} />
  else contenido = <Panel />

  return <div className="mm">{contenido}</div>
}
