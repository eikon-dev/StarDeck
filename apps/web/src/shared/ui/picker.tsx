'use client';

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from 'framer-motion';

type PickerProps = {
  setActiveItem: (index: number) => void;
  activeItem: number;
  items: string[];
  /**
   * Дробный индекс текущей позиции: 1.37 — между первой и второй категорией.
   * Приходит из ленты задач, поэтому подписи и капсула едут вместе с пальцем
   */
  position: MotionValue<number>;
  /** Нажатие на подписи может начать свайп ленты */
  onSwipeStart?: (event: PointerEvent) => void;
};

type PickerItemProps = {
  label: string;
  index: number;
  active: boolean;
  position: MotionValue<number>;
  spacing: number;
  onSelect: (event: MouseEvent) => void;
  itemRef: (el: HTMLDivElement | null) => void;
};

/** Отдельный компонент, потому что useTransform — хук, а хуки нельзя вызывать в цикле */
function PickerItem({
  label,
  index,
  active,
  position,
  spacing,
  onSelect,
  itemRef,
}: PickerItemProps) {
  // Насколько подпись далеко от центра, в «категориях»: 0 — в центре, 1 — соседняя
  const distance = useTransform(position, (p) => index - p);
  // spacing меняется при ресайзе. Функция в useTransform запоминается при первом рендере,
  // поэтому свежий spacing передаём как MotionValue, а не замыканием
  const spacingValue = useMotionValue(spacing);
  useEffect(() => spacingValue.set(spacing), [spacing, spacingValue]);
  const x = useTransform([distance, spacingValue], ([d, s]: number[]) => d * s);
  // Соседние видны полностью, дальше второй — растворяются
  const opacity = useTransform(distance, (d) =>
    Math.min(Math.max(2 - Math.abs(d), 0), 1),
  );
  const scale = useTransform(
    distance,
    (d) => 1 - 0.1 * Math.min(Math.abs(d), 1),
  );

  return (
    <motion.div
      ref={itemRef}
      role="tab"
      aria-selected={active}
      onClick={onSelect}
      // Центрирование через translate (Tailwind v4 — отдельное CSS-свойство),
      // смещение и масштаб через transform от framer: они складываются, а не спорят
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap px-6 py-2 text-center text-xl text-white select-none"
      style={{ x, opacity, scale }}
    >
      {label}
    </motion.div>
  );
}

export default function Picker({
  setActiveItem,
  activeItem,
  items,
  position,
  onSwipeStart,
}: PickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Ширина капсулы — тоже MotionValue: между подписями она плавно перетекает
  // от ширины одной к ширине другой вслед за пальцем
  const capsuleWidth = useMotionValue(0);

  // Если по подписи начали свайп, отпускание пальца на ней всё равно рождает click.
  // Без этой проверки свайп с подписи сразу «откатывался» бы кликом обратно
  const pointerStartX = useRef(0);
  const TAP_SLOP = 6; // px: дальше — уже свайп, а не нажатие

  const [itemSpacing, setItemSpacing] = useState(250);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      setItemSpacing(Math.min(container.clientWidth / 1.8, 280));
    };

    update();
    window.addEventListener('resize', update);

    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    let widths: number[] = [];

    // offsetWidth не учитывает scale, поэтому ширины подписей стабильны
    const measure = () => {
      widths = itemRefs.current.map((el) => el?.offsetWidth ?? 0);
    };

    const update = (p: number) => {
      if (!widths.length) return;
      const last = widths.length - 1;
      const clamped = Math.min(Math.max(p, 0), last);
      const from = Math.floor(clamped);
      const to = Math.min(from + 1, last);
      const t = clamped - from;
      capsuleWidth.set(widths[from] + (widths[to] - widths[from]) * t);
    };

    const remeasure = () => {
      measure();
      update(position.get());
    };

    remeasure();
    // Manrope грузится асинхронно: до загрузки шрифта ширины подписей другие
    document.fonts?.ready.then(remeasure);
    window.addEventListener('resize', remeasure);
    const unsubscribe = position.on('change', update);

    return () => {
      window.removeEventListener('resize', remeasure);
      unsubscribe();
    };
  }, [items, position, capsuleWidth]);

  return (
    <div className="flex items-center">
      {/* левая стрелка */}
      <div className="hidden sm:block pl-6">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-8 text-white"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 19.5 8.25 12l7.5-7.5"
          />
        </svg>
      </div>

      <div className="rounded-4xl flex-1" style={{ position: 'relative' }}>
        {/* центр */}
        <motion.div
          className="
          font-medium
          font-manrope
          absolute
          left-1/2
          top-1/2
          -translate-x-1/2
          -translate-y-1/2
          h-12
          rounded-full
          bg-white/10
          border
          border-[rgba(100,180,255,0.4)]
          shadow-[0_0_6px_rgba(100,180,255,0.4)]
          "
          style={{ width: capsuleWidth }}
        />

        {/* лента */}
        <div
          ref={containerRef}
          role="tablist"
          onPointerDown={(e) => {
            pointerStartX.current = e.clientX;
            onSwipeStart?.(e);
          }}
          style={{
            position: 'relative',
            overflowX: 'hidden',
            scrollbarWidth: 'none',
            touchAction: 'pan-y',
            maskImage:
              'linear-gradient(to right, transparent, black 20%, black 80%, transparent)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 20%, black 80%, transparent)',
          }}
          className="h-16"
        >
          {items.map((item, index) => (
            <PickerItem
              key={item}
              label={item}
              index={index}
              active={index === activeItem}
              position={position}
              spacing={itemSpacing}
              onSelect={(e) => {
                if (Math.abs(e.clientX - pointerStartX.current) > TAP_SLOP)
                  return;
                setActiveItem(index);
              }}
              itemRef={(el) => {
                itemRefs.current[index] = el;
              }}
            />
          ))}
        </div>
      </div>

      {/* правая стрелка */}
      <div className="hidden sm:block pr-6">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-8 text-white"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m8.25 4.5 7.5 7.5-7.5 7.5"
          />
        </svg>
      </div>
    </div>
  );
}
