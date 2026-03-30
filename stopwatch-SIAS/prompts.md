Crea un **cronómetro y cuenta atrás**, siguiendo estos criterios de aceptación: Criterios técnicos: 
1.Separa el código HTML y JavaScript en index.html y script.js. 2.Usa JavaScript puro (Vanilla JS). 
3.Aplica los principios SOLID. 
4.Implementa todos los logs necesarios en la consola. 
5.Captura todas las posibles excepciones. 
6.Para el CSS utiliza Tailwind. 
7.Haz que la web sea responsive. 
8.Ten en cuenta que al realizar la PR, el sistema destino hace análisis con CodeRabbit, por lo que el código debe pasar la revisión. 

Criterios funcionales: 
1.Toma como referencia: [https://www.online-stopwatch.com/] 
2.Toma como referencia de diseño la imagen que adjunto. 

Criterios generales: 
1.Añade un título y una descripción atractivos y divertidos. Pregúntame toda la información adicional que necesites antes de construirlo.

---------Preguntas respondidas---------------
Cuenta atrás ¿Cómo quieres introducir el tiempo? campos hh:mm:ss inputs separados botones +/- teclado numérico visual ¿Quieres permitir también milisegundos en la cuenta atrás? No Cronómetro ¿Debe incluir solo Start / Pause / Resume / Clear, o también vueltas/laps? No laps ¿Quieres mostrar milisegundos siempre, como en la imagen? No Comportamiento Cuando la cuenta atrás llegue a 00:00:00, ¿qué debe pasar? sonido NO parpadeo visual SI cambio de color SI, a naranja mensaje emergente Si, "FIN" todo lo anterior ¿El botón principal debe cambiar dinámicamente entre Start, Pause y Resume? SI Diseño ¿Quieres que siga la imagen muy fielmente o prefieres una versión inspirada pero más moderna? Más moderna ¿Mantengo exactamente la paleta de la imagen: fondo gris, display claro, botón verde y botón rojo? SI Responsive SI En móvil, ¿prefieres: botones uno debajo del otro o seguir en dos columnas mientras quepan? Columnas Texto ¿Quieres que el título y la descripción estén en español o en inglés? Español ¿Prefieres un tono más: divertido NO profesional SI retro arcade NO? Alcance ¿Quieres una sola pantalla con modo cronómetro / modo cuenta atrás mediante pestañas o selector? pestañas ¿O dos bloques visibles a la vez? Entrega ¿Quieres que te lo entregue solo con: index.html script.js o también con un pequeño README.md para facilitar la PR y la revisión de CodeRabbit? Readme también

----------------------prompt soliictado final----------
# 🕒 Cronómetro y Cuenta Atrás — Prompt Completo

Crea una aplicación web de **cronómetro y cuenta atrás**, cumpliendo estrictamente los siguientes requisitos:

---

## 🎯 Criterios técnicos

1. Separa el código en:
   - `index.html`
   - `script.js`
   - (opcional) `README.md`

2. Usa exclusivamente **JavaScript puro (Vanilla JS)**.  
   ❌ No uses frameworks (React, Vue, etc.)

3. Aplica principios **SOLID**, especialmente:
   - Separación clara de responsabilidades
   - Clases o módulos bien definidos
   - Código mantenible y desacoplado

4. Implementa **logs completos en consola**:
   - Acciones de usuario
   - Cambios de estado
   - Errores
   - Debug relevante

5. Captura **todas las posibles excepciones**:
   - try/catch en lógica crítica
   - validación de inputs
   - control de errores globales (`error`, `unhandledrejection`)

6. Usa **Tailwind CSS** para el diseño (puede ser vía CDN).

7. La web debe ser **responsive**:
   - Mantener botones en **dos columnas** siempre que sea posible

8. El código debe estar preparado para pasar revisión automática (ej. CodeRabbit):
   - limpio
   - bien estructurado
   - nombres claros
   - sin duplicidades innecesarias

---

## 🎯 Criterios funcionales

### 🔹 Estructura general
- Una sola pantalla con **pestañas (tabs)**:
  - Cronómetro
  - Cuenta atrás

---

### ⏱️ Cronómetro

- Formato: `HH:MM:SS`
- Sin milisegundos
- Funcionalidades:
  - Start
  - Pause
  - Resume
  - Clear
- El botón principal debe cambiar dinámicamente:
  - `Start → Pause → Resume`

- ❌ No incluir laps (vueltas)

---

### ⏳ Cuenta atrás

- Inputs separados:
  - Horas
  - Minutos
  - Segundos

- ❌ Sin milisegundos

- Funcionalidades:
  - Start
  - Pause
  - Resume
  - Clear

- Validaciones:
  - No permitir valores negativos
  - Limitar minutos/segundos a 59

---

### 🚨 Comportamiento al finalizar

Cuando la cuenta atrás llegue a `00:00:00`:

- ✅ Cambio de color a **naranja**
- ✅ Parpadeo visual
- ✅ Mostrar mensaje visible: **"FIN"**
- ✅ Mostrar `alert("FIN")`
- ❌ Sin sonido

---

## 🎨 Diseño

- Inspirado en: https://www.online-stopwatch.com/
- Basado en una referencia visual tipo display digital

### Estilo:
- Versión **moderna** (no copia exacta)
- Paleta:
  - Fondo gris
  - Display claro
  - Botón verde (Start)
  - Botón rojo (Clear)

- Tipografía grande tipo display
- Bordes redondeados grandes
- Botones grandes y accesibles

---

## 📱 Responsive

- Mantener diseño usable en móvil
- Botones en **dos columnas**
- Escalado de texto y layout

---

## 🧠 Buenas prácticas

- Código modular
- Funciones reutilizables
- Evitar lógica duplicada
- Separar lógica de UI y lógica de negocio

---

## 📝 Contenido adicional

Añade:

### 🔹 Título
Un título profesional en español (no divertido)

### 🔹 Descripción
Breve texto profesional explicando la utilidad

---

## 📦 Entrega esperada

- `index.html`
- `script.js`
- `README.md` que incluya:
  - descripción
  - estructura
  - decisiones técnicas
  - cómo ejecutar
  - explicación de arquitectura

---

## ⚠️ Importante

El resultado debe:
- Ser funcional sin dependencias externas (excepto Tailwind CDN)
- Tener código limpio y preparado para revisión automática
- Ser robusto ante errores de usuario