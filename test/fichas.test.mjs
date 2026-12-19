import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { leerFichas } from '../src/datos.ts'

const ficha = (fecha, url = 'https://x.test') => `---
organizacion: "Acme"
titulo: "t"
fecha: "${fecha}"
estado: prensa
riesgo: Alto
datos: "d"
respuesta: "r"
fuentes:
  - { titulo: "f", url: "${url}" }
---

Qué pasó.
`

test('ordena por fecha y omite las fichas mal formadas sin caerse', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'fichas-'))
  await writeFile(join(dir, 'vieja.md'), ficha('2025-01-01'))
  await writeFile(join(dir, 'nueva.md'), ficha('2026-01-01'))
  await writeFile(join(dir, 'enlace.md'), ficha('2026-01-01', 'javascript:alert(1)'))
  await writeFile(join(dir, 'rota.md'), 'sin encabezado')
  const { fichas, errores } = await leerFichas(dir)
  assert.deepEqual(fichas.map((f) => f.id), ['nueva', 'vieja'])
  assert.equal(fichas[0].body, 'Qué pasó.')
  assert.deepEqual(errores.map((e) => e.split(':')[0]).sort(), ['enlace.md', 'rota.md'])
})

test('una carpeta que no existe es un error, no un registro vacío', async () => {
  await assert.rejects(leerFichas('/no/existe'))
})
