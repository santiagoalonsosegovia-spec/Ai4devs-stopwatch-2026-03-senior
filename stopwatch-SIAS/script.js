'use strict';

(function bootstrapApplication() {
  /**
   * Logger utilitario centralizado.
   * Evita duplicidad y facilita la revisión del flujo en consola.
   */
  class Logger {
    static info(message, context = {}) {
      console.info(`[INFO] ${message}`, context);
    }

    static warn(message, context = {}) {
      console.warn(`[WARN] ${message}`, context);
    }

    static error(message, error) {
      console.error(`[ERROR] ${message}`, error);
    }

    static debug(message, context = {}) {
      console.debug(`[DEBUG] ${message}`, context);
    }
  }

  /**
   * Ejecuta una función con protección ante excepciones.
   * @param {string} label
   * @param {Function} fn
   * @returns {*}
   */
  function safely(label, fn) {
    try {
      return fn();
    } catch (error) {
      Logger.error(`Excepción controlada en ${label}`, error);
      return null;
    }
  }

  /**
   * Busca un elemento del DOM validando su existencia.
   * @param {string} selector
   * @returns {HTMLElement}
   */
  function getRequiredElement(selector) {
    const element = document.querySelector(selector);

    if (!(element instanceof HTMLElement)) {
      throw new Error(`No se encontró el elemento requerido: ${selector}`);
    }

    return element;
  }

  /**
   * Formatea tiempo en HH:MM:SS.
   */
  class TimeFormatter {
    /**
     * @param {number} totalSeconds
     * @returns {string}
     */
    static format(totalSeconds) {
      const safeTotalSeconds = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
      const hours = Math.floor(safeTotalSeconds / 3600);
      const minutes = Math.floor((safeTotalSeconds % 3600) / 60);
      const seconds = safeTotalSeconds % 60;

      return [hours, minutes, seconds]
        .map((unit) => String(unit).padStart(2, '0'))
        .join(':');
    }
  }

  /**
   * Valida y normaliza inputs de cuenta atrás.
   */
  class CountdownInputParser {
    /**
     * @param {HTMLInputElement} hoursInput
     * @param {HTMLInputElement} minutesInput
     * @param {HTMLInputElement} secondsInput
     */
    constructor(hoursInput, minutesInput, secondsInput) {
      this.hoursInput = hoursInput;
      this.minutesInput = minutesInput;
      this.secondsInput = secondsInput;
    }

    /**
     * @param {HTMLInputElement} input
     * @param {number} min
     * @param {number} max
     * @returns {number}
     */
    sanitizeInput(input, min, max) {
      const rawValue = Number.parseInt(input.value, 10);

      if (Number.isNaN(rawValue)) {
        Logger.warn('Valor no numérico detectado en input. Se reemplaza por el mínimo permitido.', {
          id: input.id,
          value: input.value
        });
        input.value = String(min);
        return min;
      }

      const boundedValue = Math.min(max, Math.max(min, rawValue));

      if (boundedValue !== rawValue) {
        Logger.warn('Valor fuera de rango ajustado automáticamente.', {
          id: input.id,
          rawValue,
          boundedValue
        });
      }

      input.value = String(boundedValue);
      return boundedValue;
    }

    /**
     * @returns {number}
     */
    toSeconds() {
      const hours = this.sanitizeInput(this.hoursInput, 0, 99);
      const minutes = this.sanitizeInput(this.minutesInput, 0, 59);
      const seconds = this.sanitizeInput(this.secondsInput, 0, 59);
      const totalSeconds = (hours * 3600) + (minutes * 60) + seconds;

      Logger.debug('Tiempo de cuenta atrás convertido a segundos.', {
        hours,
        minutes,
        seconds,
        totalSeconds
      });

      return totalSeconds;
    }

    reset() {
      this.hoursInput.value = '0';
      this.minutesInput.value = '0';
      this.secondsInput.value = '0';
      Logger.info('Inputs de cuenta atrás reiniciados.');
    }
  }

  /**
   * Motor base de temporización.
   * Sigue SRP al encargarse solo de la lógica temporal.
   */
  class BaseTimer {
    constructor() {
      this.intervalId = null;
      this.isRunning = false;
      this.lastTickTimestamp = 0;
    }

    startInterval(tickCallback) {
      this.stopInterval();
      this.lastTickTimestamp = Date.now();

      this.intervalId = window.setInterval(() => {
        const now = Date.now();
        const elapsedMs = now - this.lastTickTimestamp;
        this.lastTickTimestamp = now;
        tickCallback(elapsedMs);
      }, 250);

      this.isRunning = true;
      Logger.info('Intervalo iniciado.');
    }

    stopInterval() {
      if (this.intervalId !== null) {
        window.clearInterval(this.intervalId);
        this.intervalId = null;
        Logger.info('Intervalo detenido.');
      }

      this.isRunning = false;
    }
  }

  /**
   * Cronómetro.
   */
  class StopwatchService extends BaseTimer {
    constructor(onTick) {
      super();
      this.hasStarted = false;
      this.elapsedSeconds = 0;
      this.pendingMilliseconds = 0;
      this.onTick = onTick;
    }

    start() {
      if (this.isRunning) {
        Logger.warn('Se intentó iniciar el cronómetro, pero ya estaba en ejecución.');
        return;
      }

      this.hasStarted = true;
      Logger.info('Cronómetro iniciado o reanudado.', { elapsedSeconds: this.elapsedSeconds });

      this.startInterval((elapsedMs) => {
        this.pendingMilliseconds += elapsedMs;
        let didChange = false;

        while (this.pendingMilliseconds >= 1000) {
          this.elapsedSeconds += 1;
          this.pendingMilliseconds -= 1000;
          didChange = true;
        }

        if (didChange) {
          this.onTick(this.elapsedSeconds);
        }
      });
    }

    pause() {
      if (!this.isRunning) {
        Logger.warn('Se intentó pausar el cronómetro, pero no estaba en ejecución.');
        return;
      }

      this.stopInterval();
      Logger.info('Cronómetro pausado.', { elapsedSeconds: this.elapsedSeconds });
    }

    reset() {
      this.stopInterval();
      this.hasStarted = false;
      this.elapsedSeconds = 0;
      this.pendingMilliseconds = 0;
      this.onTick(this.elapsedSeconds);
      Logger.info('Cronómetro reiniciado.');
    }
  }

  /**
   * Cuenta atrás.
   */
  class CountdownService extends BaseTimer {
    constructor(onTick, onFinish) {
      super();
      this.hasStarted = false;
      this.remainingSeconds = 0;
      this.pendingMilliseconds = 0;
      this.onTick = onTick;
      this.onFinish = onFinish;
    }

    setDuration(totalSeconds) {
      this.remainingSeconds = Math.max(0, Math.floor(totalSeconds));
      this.pendingMilliseconds = 0;
      this.hasStarted = false;
      this.onTick(this.remainingSeconds);
      Logger.info('Duración de cuenta atrás configurada.', { totalSeconds: this.remainingSeconds });
    }

    start() {
      if (this.isRunning) {
        Logger.warn('Se intentó iniciar la cuenta atrás, pero ya estaba en ejecución.');
        return;
      }

      if (this.remainingSeconds <= 0) {
        Logger.warn('No se puede iniciar una cuenta atrás con duración cero.');
        window.alert('Introduce un tiempo mayor que 00:00:00');
        return;
      }

      this.hasStarted = true;
      Logger.info('Cuenta atrás iniciada o reanudada.', { remainingSeconds: this.remainingSeconds });

      this.startInterval((elapsedMs) => {
        this.pendingMilliseconds += elapsedMs;
        let didChange = false;

        while (this.pendingMilliseconds >= 1000 && this.remainingSeconds > 0) {
          this.remainingSeconds -= 1;
          this.pendingMilliseconds -= 1000;
          didChange = true;
        }

        if (didChange) {
          this.onTick(this.remainingSeconds);
        } 
        if (this.remainingSeconds <= 0) {
         this.finish();
        }
      });
    }

    pause() {
      if (!this.isRunning) {
        Logger.warn('Se intentó pausar la cuenta atrás, pero no estaba en ejecución.');
        return;
      }

      this.stopInterval();
      Logger.info('Cuenta atrás pausada.', { remainingSeconds: this.remainingSeconds });
    }

    reset(totalSeconds = 0) {
      this.stopInterval();
      this.hasStarted = false;
      this.remainingSeconds = Math.max(0, Math.floor(totalSeconds));
      this.pendingMilliseconds = 0;
      this.onTick(this.remainingSeconds);
      Logger.info('Cuenta atrás reiniciada.', { totalSeconds: this.remainingSeconds });
    }

    finish() {
      this.stopInterval();
      this.remainingSeconds = 0;
      this.pendingMilliseconds = 0;
      this.onTick(this.remainingSeconds);
      this.onFinish();
      Logger.info('Cuenta atrás finalizada.');
    }
  }

  /**
   * Controla la vista y los eventos de la interfaz.
   * Mantiene desacoplados los servicios de la UI.
   */
  class TimerApp {
    constructor() {
      this.activeMode = 'stopwatch';

      this.elements = {
        tabStopwatch: getRequiredElement('#tab-stopwatch'),
        tabCountdown: getRequiredElement('#tab-countdown'),
        panelStopwatch: getRequiredElement('#panel-stopwatch'),
        panelCountdown: getRequiredElement('#panel-countdown'),
        stopwatchDisplay: getRequiredElement('#stopwatch-display'),
        stopwatchPrimary: getRequiredElement('#stopwatch-primary'),
        stopwatchClear: getRequiredElement('#stopwatch-clear'),
        countdownDisplay: getRequiredElement('#countdown-display'),
        countdownPrimary: getRequiredElement('#countdown-primary'),
        countdownClear: getRequiredElement('#countdown-clear'),
        countdownCard: getRequiredElement('#countdown-display-card'),
        countdownFinishMessage: getRequiredElement('#countdown-finish-message'),
        countdownHours: getRequiredElement('#countdown-hours'),
        countdownMinutes: getRequiredElement('#countdown-minutes'),
        countdownSeconds: getRequiredElement('#countdown-seconds')
      };

      this.countdownParser = new CountdownInputParser(
        /** @type {HTMLInputElement} */ (this.elements.countdownHours),
        /** @type {HTMLInputElement} */ (this.elements.countdownMinutes),
        /** @type {HTMLInputElement} */ (this.elements.countdownSeconds)
      );

      this.stopwatchService = new StopwatchService((elapsedSeconds) => {
        this.renderStopwatch(elapsedSeconds);
      });

      this.countdownService = new CountdownService(
        (remainingSeconds) => {
          this.renderCountdown(remainingSeconds);
        },
        () => {
          this.handleCountdownFinish();
        }
      );
    }

    init() {
      Logger.info('Inicializando aplicación de cronómetro y cuenta atrás.');
      this.bindEvents();
      this.renderStopwatch(0);
      this.countdownService.setDuration(this.countdownParser.toSeconds());
      this.updateStopwatchPrimaryLabel();
      this.updateCountdownPrimaryLabel();
      this.setMode('stopwatch');
    }

    bindEvents() {
      this.elements.tabStopwatch.addEventListener('click', () => safely('click tab cronómetro', () => {
        this.setMode('stopwatch');
      }));

      this.elements.tabCountdown.addEventListener('click', () => safely('click tab cuenta atrás', () => {
        this.setMode('countdown');
      }));

      this.elements.stopwatchPrimary.addEventListener('click', () => safely('click botón principal cronómetro', () => {
        if (this.stopwatchService.isRunning) {
          this.stopwatchService.pause();
        } else {
          this.stopwatchService.start();
        }

        this.updateStopwatchPrimaryLabel();
      }));

      this.elements.stopwatchClear.addEventListener('click', () => safely('click clear cronómetro', () => {
        this.stopwatchService.reset();
        this.updateStopwatchPrimaryLabel();
      }));

      this.elements.countdownPrimary.addEventListener('click', () => safely('click botón principal cuenta atrás', () => {
        if (this.countdownService.isRunning) {
          this.countdownService.pause();
          this.updateCountdownPrimaryLabel();
          return;
        }

        if (this.countdownService.remainingSeconds <= 0) {
          this.resetCountdownFeedback();
          this.countdownService.setDuration(this.countdownParser.toSeconds());
        }

        this.countdownService.start();
        this.updateCountdownPrimaryLabel();
      }));

      this.elements.countdownClear.addEventListener('click', () => safely('click clear cuenta atrás', () => {
        this.countdownService.reset();
        this.countdownParser.reset();
        this.resetCountdownFeedback();
        this.updateCountdownPrimaryLabel();
      }));

      [this.elements.countdownHours, this.elements.countdownMinutes, this.elements.countdownSeconds].forEach((input) => {
        input.addEventListener('change', () => safely(`change input ${input.id}`, () => {
          this.resetCountdownFeedback();

          if (!this.countdownService.isRunning) {
            this.countdownService.setDuration(this.countdownParser.toSeconds());
            this.updateCountdownPrimaryLabel();
          }
        }));
      });

      window.addEventListener('error', (event) => {
        Logger.error('Error global capturado por window.', event.error || event.message);
      });

      window.addEventListener('unhandledrejection', (event) => {
        Logger.error('Promesa rechazada sin capturar.', event.reason);
      });
    }

    setMode(mode) {
      if (mode !== 'stopwatch' && mode !== 'countdown') {
        Logger.warn('Modo no soportado solicitado.', { mode });
        return;
      }

      this.activeMode = mode;
      const isStopwatch = mode === 'stopwatch';

      this.elements.panelStopwatch.classList.toggle('hidden', !isStopwatch);
      this.elements.panelCountdown.classList.toggle('hidden', isStopwatch);

      this.elements.tabStopwatch.setAttribute('aria-selected', String(isStopwatch));
      this.elements.tabCountdown.setAttribute('aria-selected', String(!isStopwatch));

      this.elements.tabStopwatch.setAttribute('tabindex', isStopwatch ? '0' : '-1');
      this.elements.tabCountdown.setAttribute('tabindex', isStopwatch ? '-1' : '0');

      this.elements.tabStopwatch.className = isStopwatch
        ? 'rounded-2xl border-4 border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-zinc-400'
        : 'rounded-2xl border-4 border-zinc-700 bg-zinc-300 px-4 py-3 text-sm font-bold uppercase tracking-wide text-zinc-900 transition hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-zinc-400';

      this.elements.tabCountdown.className = !isStopwatch
        ? 'rounded-2xl border-4 border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-zinc-400'
        : 'rounded-2xl border-4 border-zinc-700 bg-zinc-300 px-4 py-3 text-sm font-bold uppercase tracking-wide text-zinc-900 transition hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-zinc-400';

      Logger.info('Modo actualizado.', { mode });
    }

    renderStopwatch(elapsedSeconds) {
      this.elements.stopwatchDisplay.textContent = TimeFormatter.format(elapsedSeconds);
      Logger.debug('Cronómetro renderizado.', { elapsedSeconds });
    }

    renderCountdown(remainingSeconds) {
      this.elements.countdownDisplay.textContent = TimeFormatter.format(remainingSeconds);
      Logger.debug('Cuenta atrás renderizada.', { remainingSeconds });
    }

    updateStopwatchPrimaryLabel() {
      if (this.stopwatchService.isRunning) {
        this.elements.stopwatchPrimary.textContent = 'Pause';
        return;
      }

     this.elements.stopwatchPrimary.textContent = this.stopwatchService.hasStarted ? 'Resume' : 'Start';
    }

    updateCountdownPrimaryLabel() {
      if (this.countdownService.isRunning) {
        this.elements.countdownPrimary.textContent = 'Pause';
        return;
      }

this.elements.countdownPrimary.textContent =
  this.countdownService.hasStarted && this.countdownService.remainingSeconds > 0
    ? 'Resume'
    : 'Start';
    }

    handleCountdownFinish() {
      this.elements.countdownCard.classList.remove('bg-indigo-100');
      this.elements.countdownCard.classList.add('bg-orange-300', 'animate-pulse');
      this.elements.countdownFinishMessage.classList.remove('hidden');
      this.updateCountdownPrimaryLabel();

      Logger.info('Se muestra el estado final de la cuenta atrás.');
      window.setTimeout(() => {
        window.alert('FIN');
      }, 0);
    }

    resetCountdownFeedback() {
      this.elements.countdownCard.classList.remove('bg-orange-300', 'animate-pulse');
      this.elements.countdownCard.classList.add('bg-indigo-100');
      this.elements.countdownFinishMessage.classList.add('hidden');
      Logger.debug('Feedback visual de cuenta atrás restablecido.');
    }
  }

  safely('bootstrapApplication', () => {
    const app = new TimerApp();
    app.init();
  });
})();
