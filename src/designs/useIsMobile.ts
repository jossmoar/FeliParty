import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

// Mismo corte que los @media de design1.css / design2.css.
export const MOBILE_QUERY = '(max-width: 640px)'

export function useIsMobile() {
  const [m, setM] = useState(() => window.matchMedia(MOBILE_QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

// Variante móvil: "scroll" (página continua + barra fija) o "historia" (pantallas paso a paso).
export type MobileVariant = 'scroll' | 'historia'
export const VARIANT_KEY = 'feliparty-movil'

export function useMobileVariant(): MobileVariant {
  const [sp] = useSearchParams()
  return sp.get('movil') === 'historia' ? 'historia' : 'scroll'
}
