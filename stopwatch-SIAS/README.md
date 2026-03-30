# Tiempo Bajo Control

Aplicación web responsive con **cronómetro** y **cuenta atrás**, construida con **HTML**, **Tailwind CSS** y **JavaScript puro (Vanilla JS)**.

## Características

- Modo **Cronómetro**
- Modo **Cuenta atrás**
- Pestañas para cambiar entre modos
- Diseño inspirado en la referencia visual proporcionada, con una interpretación más moderna
- Visualización en formato `HH:MM:SS`
- Botón principal dinámico: `Start`, `Pause`, `Resume`
- Botón `Clear` para reinicio inmediato
- Al finalizar la cuenta atrás:
  - cambio visual a naranja
  - parpadeo visual
  - mensaje `FIN`
- Responsive con distribución en columnas
- Logs detallados en consola
- Gestión defensiva de errores y excepciones

## Estructura

```text
.
├── index.html
├── script.js
└── README.md
```

## Cómo usarlo

1. Abre `index.html` en el navegador.
2. Selecciona el modo:
   - **Cronómetro**
   - **Cuenta atrás**
3. En cuenta atrás, introduce horas, minutos y segundos.
4. Usa:
   - `Start` para iniciar
   - `Pause` para pausar
   - `Resume` para continuar
   - `Clear` para reiniciar

## Decisiones técnicas

### HTML y JavaScript separados
Se cumple el requisito de separar la estructura en `index.html` y la lógica en `script.js`.

### Vanilla JS
No se usan frameworks ni librerías JavaScript externas.

### SOLID
Se han separado responsabilidades principales:

- `Logger`: centraliza logs
- `TimeFormatter`: formatea tiempo
- `CountdownInputParser`: valida y transforma inputs
- `BaseTimer`: lógica temporal base
- `StopwatchService`: comportamiento del cronómetro
- `CountdownService`: comportamiento de la cuenta atrás
- `TimerApp`: coordinación de UI y eventos

Esto facilita mantenimiento, testeo y revisión automatizada.

### Logs
Se incluyen logs de:

- inicio y pausa de temporizadores
- reinicios
- cambio de modo
- renderizados
- validación de inputs
- errores globales y excepciones controladas

### Manejo de errores
Se han añadido:

- validación estricta de elementos DOM
- función `safely(...)` para encapsular operaciones sensibles
- listeners para `error` y `unhandledrejection`
- saneamiento de inputs fuera de rango o no numéricos

## Consideraciones para PR y revisión

- Código modular y legible
- Nombres descriptivos
- Sin dependencias JavaScript innecesarias
- Separación clara de responsabilidades
- Enfoque defensivo ante errores
- Estructura fácil de revisar por herramientas automáticas como CodeRabbit

## Referencias

- Inspiración funcional: Online Stopwatch
- Inspiración visual: maqueta proporcionada por el usuario
