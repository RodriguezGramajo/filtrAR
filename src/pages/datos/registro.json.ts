import { brechas } from '../../datos'

export const GET = async () =>
  Response.json((await brechas()).map((b) => ({ id: b.id, ...b.data, hechos: b.body })))
