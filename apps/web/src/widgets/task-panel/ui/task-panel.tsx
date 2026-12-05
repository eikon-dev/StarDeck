'use client';

import {
  Card,
  CardContent,
  CardHeader,
} from '@/shared/ui/components/glass/card';

import { useEffect, useRef, useState } from 'react';
import Picker from '@/shared/ui/picker';
import TaskCard from '@/features/task-card/ui/task-card';
import {
  animate,
  motion,
  useDragControls,
  useMotionValue,
  type PanInfo,
} from 'framer-motion';

const CATEGORIES = [
  { key: 'DISCIPLINE', label: 'Дисциплина' },
  { key: 'TODAY', label: 'Сегодня' },
  { key: 'LONG_TERM', label: 'Долговременные' },
  { key: 'QUEUE', label: 'Очередь' },
] as const;

/** Пружина докатывания ленты до категории — та же, что была у старой анимации */
const PAGE_SPRING = { type: 'spring', stiffness: 260, damping: 30 } as const;
/** На сколько секунд вперёд «продлеваем» бросок по его скорости, чтобы короткий резкий свайп перелистывал */
const FLICK_PROJECTION = 0.2;

export default function TaskPanel() {
  const [tasks, setTasks] = useState([
    {
      id: 1,
      category: 'DISCIPLINE',
      title: 'Зарядка и растяжка',
      description:
        'No one shall be subjected to arbitrary arrest, detention or exile. Everyone is entitled in full equality to a fair and public hearing by an independent and impartial tribunal, in the determination of his rights and obligations and of any criminal charge against him.',
      done: false,
    },
    {
      id: 2,
      category: 'DISCIPLINE',
      title: 'Прочитать главу',
      description: 'Пятнадцать минут, без телефона',
      done: false,
    },
    {
      id: 6,
      category: 'DISCIPLINE',
      title: 'Прочитать главу 2',
      description: 'Пятнадцать минут, без телефона',
      done: false,
    },
    {
      id: 3,
      category: 'TODAY',
      title: 'Разобрать почту',
      description: 'Проверка длинного названия',
      done: false,
    },
    {
      id: 4,
      category: 'LONG_TERM',
      title: 'Английский',
      description: 'Двадцать новых слов',
      done: false,
    },
    {
      id: 5,
      category: 'QUEUE',
      title: 'Прогулка',
      description: null,
      done: false,
    },
  ]);

  const toggle = (id: number) =>
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const [activeItem, setActiveItem] = useState(0);

  // Источник правды для движения ленты: смещение в пикселях. Палец двигает его напрямую,
  // без перерисовки React; activeItem меняется только когда лента «решила», где остановиться
  const x = useMotionValue(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [pageWidth, setPageWidth] = useState(0);

  // Ширина страницы нужна в пикселях: drag работает в пикселях, а не в процентах
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setPageWidth(entry.contentRect.width),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Докатываемся до активной категории: после свайпа, после клика в Picker, после ресайза
  useEffect(() => {
    if (!pageWidth) return;
    const controls = animate(x, -activeItem * pageWidth, PAGE_SPRING);
    return () => controls.stop();
  }, [activeItem, pageWidth, x]);

  // Дробный индекс для Picker: смещение ленты, переведённое в «категории».
  // Picker читает его и двигает подписи вместе с пальцем
  const position = useMotionValue(0);
  useEffect(() => {
    if (!pageWidth) return;
    const sync = (v: number) => position.set(-v / pageWidth);
    sync(x.get());
    return x.on('change', sync);
  }, [pageWidth, x, position]);

  // Свайп можно начать и с Picker: он передаёт нажатие ленте
  const dragControls = useDragControls();

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (!pageWidth) return;
    const projected = x.get() + info.velocity.x * FLICK_PROJECTION;
    const nearest = Math.round(-projected / pageWidth);
    // Не больше одной категории за свайп, даже при очень сильном броске
    const next = Math.min(
      Math.max(nearest, activeItem - 1, 0),
      activeItem + 1,
      CATEGORIES.length - 1,
    );
    if (next === activeItem) {
      // Категория не сменилась — эффект не сработает, возвращаем ленту сами
      animate(x, -activeItem * pageWidth, PAGE_SPRING);
    } else {
      setActiveItem(next);
    }
  };

  return (
    <Card
      className="max-w-[110vh] w-full h-full rounded-t-4xl rounded-b-none"
      glass={{
        color: 'rgba(67, 67, 67, 0.3)',
        blur: 30,
        transparency: 0.1,
      }}
    >
      <CardHeader>
        <Picker
          activeItem={activeItem}
          setActiveItem={setActiveItem}
          items={CATEGORIES.map((c) => c.label)}
          position={position}
          onSwipeStart={(e) => dragControls.start(e)}
        />
      </CardHeader>
      <CardContent>
        <div ref={viewportRef} className="overflow-hidden w-full">
          <motion.div
            className="flex"
            style={{ x }}
            drag="x"
            dragControls={dragControls}
            dragDirectionLock
            dragMomentum={false}
            dragConstraints={{
              left: -(CATEGORIES.length - 1) * pageWidth,
              right: 0,
            }}
            onDragEnd={handleDragEnd}
          >
            {CATEGORIES.map((c) => {
              const catTasks = tasks.filter((t) => t.category === c.key);
              const allDone =
                catTasks.length > 0 && catTasks.every((t) => t.done);

              return (
                <div key={c.key} className="w-full flex-shrink-0">
                  <div className="flex flex-col gap-4 px-1 pb-28">
                    {catTasks.map((t, i) => (
                      <TaskCard
                        key={t.id}
                        title={t.title}
                        description={t.description}
                        category={c.key}
                        done={t.done}
                        celebrating={allDone}
                        index={i}
                        onToggle={() => toggle(t.id)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </CardContent>
    </Card>
  );
}
