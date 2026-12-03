import { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';

/** Сколько кадров подряд панель должна стоять на месте, чтобы остановить цикл */
const STILL_FRAMES = 10;
/**
 * Порог «стоит на месте», px за кадр. Кривая vaul в конце очень пологая и двигается
 * меньше полпикселя за кадр — с грубым порогом цикл засыпал раньше, чем панель доезжала
 */
const STILL_EPSILON = 0.05;

/**
 * Следит за реальным положением drawer и переводит его в смещение кнопки.
 * Кнопка не анимируется сама — она повторяет панель кадр в кадр:
 * при перетаскивании, при отпускании и при нажатии.
 * Цикл крутится, пока палец/мышь держит панель или пока она ещё едет после отпускания.
 */
export function useFollowDrawer(
  drawer: HTMLDivElement | null,
  target: MotionValue<number>,
  options: {
    collapsed: number; // доля экрана, видимая в свёрнутом состоянии (snap point)
    expanded: number; // доля экрана в открытом состоянии
    lift: number; // смещение кнопки в свёрнутом состоянии, px
    trigger: unknown; // смена этого значения запускает слежение (например, snap)
  },
) {
  const { collapsed, expanded, lift, trigger } = options;
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (!drawer) return;

    let lastY = Number.NaN;
    let still = 0;
    // Пока панель держат, цикл не останавливаем, даже если она замерла под пальцем:
    // после паузы её могут снова потянуть, а новых pointerdown уже не будет
    let pressed = false;

    const tick = () => {
      // Текущий translateY панели. Во время CSS-перехода vaul это промежуточное значение.
      const y = new DOMMatrixReadOnly(getComputedStyle(drawer).transform).m42;
      const h = window.innerHeight;
      const collapsedY = h * (1 - collapsed);
      const expandedY = h * (1 - expanded);
      const progress = Math.min(
        Math.max((collapsedY - y) / (collapsedY - expandedY), 0),
        1,
      );
      target.set(-lift * (1 - progress));

      still = Math.abs(y - lastY) < STILL_EPSILON ? still + 1 : 0;
      lastY = y;
      frame.current =
        pressed || still < STILL_FRAMES ? requestAnimationFrame(tick) : null;
    };

    const start = () => {
      still = 0;
      if (frame.current === null) frame.current = requestAnimationFrame(tick);
    };

    const press = () => {
      pressed = true;
      start();
    };
    // Отпустить могут где угодно, поэтому слушаем window. После отпускания панель ещё доезжает до snap —
    // цикл продолжится сам и остановится, когда она замрёт
    const release = () => {
      pressed = false;
      start();
    };

    start(); // первый замер и реакция на смену trigger
    drawer.addEventListener('pointerdown', press);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('resize', start);
    // Страховка: когда переход vaul закончился, делаем финальный замер
    drawer.addEventListener('transitionend', start);

    return () => {
      drawer.removeEventListener('transitionend', start);
      drawer.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('resize', start);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
    };
  }, [drawer, target, collapsed, expanded, lift, trigger]);
}
