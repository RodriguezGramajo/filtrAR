# filtrAR

Registro público de brechas de datos personales en Argentina. Idea tomada de [brechas.es](https://github.com/midudev/brechas.es); el código es propio.

```sh
nvm use          # Node 26 (.nvmrc)
pnpm install
pnpm dev     # http://localhost:4321, lee las fichas de ./fichas
pnpm test
pnpm build   # servidor Node en dist/
```

## Agregar un caso

Las fichas no están en este repositorio: el servidor las lee de una carpeta (`FICHAS_DIR`) en cada pedido. Cada una es un archivo `<organizacion>-<AAAA-MM-DD>.md`:

```md
---
organizacion: "Nombre"
titulo: "Qué pasó, en una línea"
fecha: "2026-01-31"
estado: prensa
riesgo: Alto
datos: "Qué datos se expusieron."
respuesta: "Qué dijo la organización."
fuentes:
  - { titulo: "Medio: nota", url: "https://ejemplo.com/nota" }
---

Los hechos, en texto plano. Una línea en blanco separa párrafos.
```

`node scripts/validar.mjs <carpeta>` revisa que estén bien formadas.

- `estado`: `confirmada`, `prensa` o `no-verificada`.
- `riesgo`: `Muy alto`, `Alto`, `Medio` o `Bajo`.
- Al menos una fuente `https` que hayas leído. Ante la duda, atribuir ("según...").
- Nunca copiar datos filtrados, enlazar foros ni nombrar personas afectadas.

## Correcciones

Para corregir una ficha o responder como organización, [abrí un issue](https://github.com/RodriguezGramajo/filtrAR/issues) con la fuente. Los issues son públicos: no incluyas datos personales ni datos filtrados.

Contacto privado: <filtrar@dublingroup.com.ar>.

## Licencia

El código se distribuye bajo la [licencia MIT](LICENSE). Los nombres de las organizaciones pertenecen a sus titulares y se usan para identificar las fichas.

## Publicación

Cada push a `main` compila el servidor y lo copia (`.github/workflows/deploy.yml`). Corre en Docker (`deploy/compose.yml`) detrás de nginx. Publicar una ficha no requiere cambios en este repositorio.
