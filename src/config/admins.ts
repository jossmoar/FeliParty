// Correos que pueden entrar a /mama y ver las confirmaciones.
// Si agregás o quitás uno, cambialo también en firestore.rules (función esAdmin) y publicá las reglas.
export const ADMIN_EMAILS = ['jmonteroa1@ucenfotec.ac.cr', 'kpra27@hotmail.com']

export const esAdmin = (email: string | null | undefined) =>
  !!email && ADMIN_EMAILS.includes(email.toLowerCase())
