import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore'
import { db } from './config'

// Confirmaciones de asistencia (colección "confirmaciones" en Firestore).
// Los invitados solo pueden crear/editar la suya; solo los administradores pueden leerlas
// (ver firestore.rules).

export interface DatosConfirmacion {
  nombre: string
  ninos: number
  adultos: number
  alergia: string // '' si no tiene
}

export interface Confirmacion extends DatosConfirmacion {
  id: string
  creado: Date | null
  actualizado: Date | null
}

const col = collection(db, 'confirmaciones')

/** Crea la confirmación y devuelve su id (para poder editarla después). */
export async function crearConfirmacion(datos: DatosConfirmacion): Promise<string> {
  const ref = await addDoc(col, { ...datos, creado: serverTimestamp() })
  return ref.id
}

/** Actualiza una confirmación ya enviada (el invitado tocó "Editar mi respuesta"). */
export async function actualizarConfirmacion(id: string, datos: DatosConfirmacion): Promise<void> {
  await updateDoc(doc(db, 'confirmaciones', id), { ...datos, actualizado: serverTimestamp() })
}

/** Elimina una confirmación (solo administradores, ver firestore.rules). */
export async function eliminarConfirmacion(id: string): Promise<void> {
  await deleteDoc(doc(db, 'confirmaciones', id))
}

/** Escucha todas las confirmaciones en tiempo real (más recientes primero). */
export function escucharConfirmaciones(
  onData: (items: Confirmacion[]) => void,
  onError: (err: Error) => void,
) {
  const q = query(col, orderBy('creado', 'desc'))
  return onSnapshot(
    q,
    (snap) =>
      onData(
        snap.docs.map((d) => {
          const x = d.data()
          return {
            id: d.id,
            nombre: x.nombre ?? '',
            ninos: x.ninos ?? 0,
            adultos: x.adultos ?? 0,
            alergia: x.alergia ?? '',
            creado: (x.creado as Timestamp | null)?.toDate() ?? null,
            actualizado: (x.actualizado as Timestamp | undefined)?.toDate() ?? null,
          }
        }),
      ),
    onError,
  )
}
