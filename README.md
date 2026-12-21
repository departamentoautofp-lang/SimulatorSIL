# Simulador de prácticas ELWE · Sistemas eléctricos (CFGS Automoción)

Página web estática (HTML + CSS + JavaScript, sin dependencias) con las prácticas del manual ELWE de clase:
el alumnado coloca los bloques de componentes en el panel reticular siguiendo el esquema eléctrico,
conecta la fuente, los multímetros y el osciloscopio, mide y comprueba montaje y valores.

## Publicar en GitHub Pages
1. Crea un repositorio nuevo en GitHub (por ejemplo `simulador-sil`).
2. Sube todo el contenido de esta carpeta (index.html, css/, js/, img/) a la raíz del repositorio.
3. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   rama `main`, carpeta `/ (root)` → **Save**.
4. En uno o dos minutos la web queda en `https://<tu-usuario>.github.io/simulador-sil/`.

## Uso
- Cada práctica tiene su dirección: `…/#12.3`, `…/#2.2`, etc.
- Estilos: botones Aula / Laboratorio / Banco de taller (o `?theme=aula|lab|taller`).
- **Modo profesor**: añade `?profesor=1` a la dirección (`…/?profesor=1#12.3`). Al seleccionar un bloque
  aparece «Avería oculta» (interrumpido o cortocircuitado) y la temperatura de PTC/NTC.
- El montaje y la tabla de cada práctica se guardan en el navegador del alumno.

## Contenido
- UT1: 2.1–7.1 (ley de Ohm, serie, paralelo, mixto, relé, bombilla, PTC, NTC, potencia, divisor).
- UT2: 12.1–12.4 (diodos, rectificación) y 13.1–13.3 (diodos Z).
- UT2: 3.09.2-4, 3.09.2-10 (generador Hall y etapa de conmutación) y 3.09.3-6, 3.09.3-8, 3.09.3-10 (generador inductivo, etapa de forma y ángulo de cierre). Panel «Accionamiento del generador»: motor, revoluciones y giro a mano.
