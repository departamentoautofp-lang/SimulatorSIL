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
- Montaje como en el banco ELWE: un borne de componente por casquillo; se une con conectores (recto, ángulo, T, cruz) o cables. `?libre=1` desactiva esta regla.
- **Diagnóstico de averías**: con el montaje correcto, «Provocar avería al azar» (abierto o cortocircuito) y el alumno la localiza.
- **Cursores** del osciloscopio (ΔV, Δt, 1/Δt) e indicador de cero central en el generador inductivo.
- **Informe PDF**: tarjeta al final de cada práctica (imprimir → Guardar como PDF).
- **Modo examen**: botón «📝 Examen» o enlace `?examen=1&p=12.3,12.4&t=20&r=5&averia=1` (el profesor lo genera con `?profesor=1` → «📝 Examen»). Cuenta atrás, sin comprobaciones, «Entregar» bloquea y genera el informe.
- Profesor: «💡 Ver solución» coloca el montaje de referencia.
- Accesibilidad: estilo «Alto contraste» (`?theme=contraste`) y botón «A+» (letra más grande).

## Contenido
- UT1: 2.1–7.1 (ley de Ohm, serie, paralelo, mixto, relé, bombilla, PTC, NTC, potencia, divisor).
- UT2: 12.1–12.4 (diodos, rectificación) y 13.1–13.3 (diodos Z).
- UT2: 3.09.2-4, 3.09.2-10 (generador Hall y etapa de conmutación) y 3.09.3-6, 3.09.3-8, 3.09.3-10 (generador inductivo, etapa de forma y ángulo de cierre). Panel «Accionamiento del generador»: motor, revoluciones y giro a mano.
