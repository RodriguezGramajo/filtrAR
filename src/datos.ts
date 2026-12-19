import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { z } from 'astro/zod'
import { load } from 'js-yaml'

export const riesgos = ['Muy alto', 'Alto', 'Medio', 'Bajo'] as const

export const estados = {
  confirmada: {
    nombre: 'Confirmada',
    ayuda: 'La organización o una autoridad reconoció el incidente.',
  },
  prensa: {
    nombre: 'Reportada por prensa',
    ayuda: 'Medios periodísticos aportan evidencia, sin reconocimiento oficial.',
  },
  'no-verificada': {
    nombre: 'No verificada',
    ayuda: 'Alguien afirma tener los datos. Nadie lo comprobó y puede ser falso.',
  },
} as const

export const fecha = (iso: string) =>
  new Intl.DateTimeFormat('es-AR', { timeZone: 'UTC', dateStyle: 'long' }).format(new Date(iso))

// Este esquema es el control de calidad del registro. Lo aplican el servidor y scripts/validar.mjs.
const esquema = z.strictObject({
  organizacion: z.string().min(1),
  titulo: z.string().min(1),
  fecha: z.iso.date(),
  estado: z.enum(Object.keys(estados) as [keyof typeof estados]),
  riesgo: z.enum(riesgos),
  datos: z.string().min(1),
  respuesta: z.string().min(1),
  fuentes: z.array(z.object({ titulo: z.string().min(1), url: z.url({ protocol: /^https$/ }) })).min(1),
})

export async function leerFichas(dir: string) {
  const fichas: { id: string; data: z.infer<typeof esquema>; body: string }[] = []
  const errores: string[] = []
  // Si la carpeta no existe, falla: mejor un error que un registro vacío.
  for (const archivo of (await readdir(dir)).filter((a) => a.endsWith('.md') && !a.startsWith('.'))) {
    try {
      const partes = (await readFile(join(dir, archivo), 'utf8')).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
      if (!partes) throw new Error('falta el encabezado entre ---')
      fichas.push({ id: archivo.slice(0, -3), data: esquema.parse(load(partes[1])), body: partes[2].trim() })
    } catch (e) {
      errores.push(`${archivo}: ${(e as Error).message}`)
    }
  }
  fichas.sort((a, b) => b.data.fecha.localeCompare(a.data.fecha) || a.id.localeCompare(b.id))
  return { fichas, errores }
}

// ponytail: lee la carpeta en cada pedido; con cientos de fichas, cachear por fecha de modificación.
export async function brechas() {
  const { fichas, errores } = await leerFichas(process.env.FICHAS_DIR ?? 'fichas')
  for (const error of errores) console.error('Ficha omitida:', error)
  return fichas
}
