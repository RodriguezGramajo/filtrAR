// Uso: node scripts/validar.mjs <carpeta>. Falla si alguna ficha está mal o si no hay ninguna.
import { leerFichas } from '../src/datos.ts'

const { fichas, errores } = await leerFichas(process.argv[2] ?? 'fichas')
for (const error of errores) console.error(error)
console.log(`${fichas.length} fichas válidas, ${errores.length} con errores`)
if (errores.length || !fichas.length) process.exit(1)
