# Web central CPS

Muestra los 6 proyectos en miniatura, da acceso a cada uno y dice qué le falta.

## Pantallas

- **Proyectos.** Miniatura, qué hace, cuánto falta y botón para entrar.
- **Avance de un proyecto.** Qué ya funciona y qué falta, con lo que lo reemplaza.
- **Datos.** Todo lo pendiente de los 6 proyectos, con su estado: smoke (inventado), generado (hecho por nosotros, por confirmar) o falta (vacío).

## De dónde sale el avance

`api/avance.js` lee los archivos de cada repositorio en `main`. Al completar, por ejemplo, `contact-config.js` en la ONG, ese punto pasa a «Listo» sin tocar este proyecto. Si GitHub no responde, se muestra `public/respaldo.json`.

Los datos reales de los tres sistemas nunca se suben a GitHub, así que no se detectan solos. Cuando la clínica entregue uno, escribe su nombre en `recibidos`, en `lib/proyectos.js`. Lo mismo para logo, fotos y Libro de Reclamaciones. La lista «Ya funciona» también se edita ahí.

La explicación de cada dato de los tres sistemas (categoría, qué es smoke, qué lo reemplaza y para qué sirve) está en `lib/datos.js`.

Los tres sistemas están en repositorios privados. Para leerlos en vivo, crea en GitHub un token de solo lectura de contenido y guárdalo en Vercel como `GITHUB_TOKEN`. Sin él, esos tres muestran el avance del respaldo.

## Acceso

Es pública y sin clave mientras se presenta la propuesta. Antes de conectar datos reales hay que ponerle clave. No aparece en buscadores, y al abrir un proyecto no envía la dirección de origen.

## Desarrollo

```
npm test              # pruebas, sin dependencias
npm run respaldo      # actualiza las fichas y el avance guardado (necesita GITHUB_TOKEN)
npm run miniaturas    # vuelve a sacar las miniaturas (necesita Playwright)
```

Ejecuta `npm run respaldo` después de editar `lib/proyectos.js`.
