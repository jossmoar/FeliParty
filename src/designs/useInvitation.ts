import { useEffect, useState, type FormEvent } from 'react'
import { actualizarConfirmacion, crearConfirmacion } from '../firebase/confirmaciones'

// Lógica compartida por todos los diseños de invitación:
// pantalla de bienvenida (nombre), cuenta regresiva y formulario de asistencia.

const pad = (n: number) => String(n).padStart(2, '0')

// Primera letra de cada palabra en mayúscula: "jose maría" → "Jose María"
const capitalizar = (s: string) => s.replace(/(^|\s)(\p{L})/gu, (_, sp: string, l: string) => sp + l.toLocaleUpperCase('es'))

export function useCountdown(targetISO: string) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const target = new Date(targetISO).getTime()
  let diff = Math.max(0, (isNaN(target) ? 0 : target) - now)
  const dias = Math.floor(diff / 86_400_000)
  diff -= dias * 86_400_000
  const horas = Math.floor(diff / 3_600_000)
  diff -= horas * 3_600_000
  const minutos = Math.floor(diff / 60_000)
  diff -= minutos * 60_000
  const segundos = Math.floor(diff / 1000)
  return { dias: pad(dias), horas: pad(horas), minutos: pad(minutos), segundos: pad(segundos) }
}

export function useInvitation() {
  const [paso, setPaso] = useState<'bienvenida' | 'invitacion'>('bienvenida')
  const [nombreTmp, setNombreTmp] = useState('')
  const [errorInicio, setErrorInicio] = useState('')
  const [nombre, setNombre] = useState('')
  const [ninos, setNinos] = useState(1)
  const [adultos, setAdultos] = useState(0)
  const [alergia, setAlergia] = useState<'no' | 'si'>('no')
  const [alergiaTexto, setAlergiaTexto] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  // Id de la confirmación ya guardada: si el invitado edita su respuesta, se actualiza en vez de duplicarse.
  const [confirmacionId, setConfirmacionId] = useState<string | null>(null)

  return {
    paso, nombreTmp, errorInicio, nombre: capitalizar(nombre), ninos, adultos, alergia, alergiaTexto, enviado, enviando, error,
    resumenAlergia: alergia === 'si' ? alergiaTexto : 'Ninguna',

    onNombreTmp: (v: string) => {
      setNombreTmp(v)
      setErrorInicio('')
    },
    entrar: (e: FormEvent) => {
      e.preventDefault()
      const n = nombreTmp.trim()
      if (!n) return setErrorInicio('¡Escribí tu nombre para entrar a la cancha!')
      setNombre(n)
      setPaso('invitacion')
      setErrorInicio('')
      window.scrollTo(0, 0)
    },
    cambiarNombre: () => {
      setNombreTmp(nombre)
      setPaso('bienvenida')
      setEnviado(false)
      window.scrollTo(0, 0)
    },
    onAlergia: (v: string) => {
      setAlergiaTexto(v)
      setError('')
    },
    menosNinos: () => setNinos((n) => Math.max(1, n - 1)),
    masNinos: () => setNinos((n) => Math.min(20, n + 1)),
    menosAdultos: () => setAdultos((n) => Math.max(0, n - 1)),
    masAdultos: () => setAdultos((n) => Math.min(20, n + 1)),
    elegirNo: () => {
      setAlergia('no')
      setError('')
    },
    elegirSi: () => setAlergia('si'),
    editar: () => setEnviado(false),
    enviar: async (e: FormEvent) => {
      e.preventDefault()
      if (enviando) return
      if (!nombre.trim()) return setError('¡Falta tu nombre para la alineación!')
      if (ninos < 1) return setError('Debe venir al menos 1 niño.')
      if (alergia === 'si' && !alergiaTexto.trim()) return setError('Contanos a qué alimento tenés alergia.')
      setError('')
      setEnviando(true)
      const datos = {
        nombre: capitalizar(nombre).slice(0, 80),
        ninos,
        adultos,
        alergia: alergia === 'si' ? alergiaTexto.trim().slice(0, 200) : '',
      }
      try {
        if (confirmacionId) await actualizarConfirmacion(confirmacionId, datos)
        else setConfirmacionId(await crearConfirmacion(datos))
        setEnviado(true)
      } catch (err) {
        console.error('No se pudo guardar la confirmación:', err)
        setError('No pudimos guardar tu confirmación. Revisá tu conexión e intentá de nuevo.')
      } finally {
        setEnviando(false)
      }
    },
  }
}

export type Invitation = ReturnType<typeof useInvitation>

export const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
