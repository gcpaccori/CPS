# Web central CPS

Muestra los 6 proyectos en miniatura, da acceso a cada uno y dice qué le falta.

## Pantallas

- **Proyectos.** Miniatura, qué hace, cuánto falta y botón para entrar.
- **Avance de un proyecto.** Qué ya funciona y qué falta, con lo que lo reemplaza.
- **Datos.** Todo lo pendiente de los 6 proyectos, con su estado: smoke (inventado), generado (hecho por nosotros, por confirmar) o falta (vacío).

## Qué se actualiza solo

Al abrir la página, `api/avance.js` lee los 6 proyectos. Un cambio publicado se ve en un minuto.

| Parte | De dónde sale |
|---|---|
| Miniatura | Una imagen del sitio publicado que saca `api/miniatura.js`. Se renueva cuando el proyecto cambia. Mientras carga, o si falla, queda la de `public/miniaturas`. |
| Datos de los sistemas | Los archivos que publica cada sistema (`datos.js`, `diccionario.js`). |
| Datos de los sitios web | Su configuración en `main`. Al completar `contact-config.js` en la ONG, pasa a «Listo». |
| Fecha del último cambio | `version.json` en los sistemas y GitHub en los sitios web. |

Lo que no se puede leer se toma de `public/respaldo.json`.

## Qué se edita a mano

- El resumen y la lista «Ya funciona», en `lib/proyectos.js`.
- La explicación de cada dato (categoría, qué lo reemplaza y para qué sirve), en `lib/datos.js`.
- Los datos reales ya entregados: escribe su nombre en `recibidos`, en `lib/proyectos.js`. Lo mismo para logo, fotos y Libro de Reclamaciones.

## Acceso

Es pública y sin clave mientras se presenta la propuesta. Antes de conectar datos reales hay que ponerle clave. No aparece en buscadores, y al abrir un proyecto no envía la dirección de origen.

## Desarrollo

```
npm test              # pruebas, sin dependencias
npm run respaldo      # actualiza las fichas y el avance guardado
npm run miniaturas    # vuelve a sacar las imágenes (necesita Playwright)
```

`respaldo` y `miniaturas` leen los 6 repositorios clonados junto a este, con `public/datos.js` ya generado. Ejecuta `npm run respaldo` después de editar `lib/`.
