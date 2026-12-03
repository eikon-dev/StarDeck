'use client';

import Synthesis from '@/shared/ui/synthesis';
import DrawerTaskPanel, {
  SNAP_POINTS,
  type Snap,
} from '@/widgets/task-panel/ui/drawer-task-panel';
import { motion, useMotionValue } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { useFollowDrawer } from '../lib/use-follow-drawer';

/** Насколько «+» поднят над шевроном, пока панель свёрнута */
const FAB_LIFT = 96;

export default function DashboardScene() {
  // Состояние drawer поднято сюда: его читают и панель, и кнопка «+»
  const [snap, setSnap] = useState<Snap>(SNAP_POINTS[0]);
  const isExpanded = snap === SNAP_POINTS[1];

  // Смещение кнопки считается из реального положения панели, а не анимируется отдельно
  // Элемент через состояние, а не useRef: drawer рендерится в портал уже после первого эффекта,
  // и хук должен перезапуститься, когда элемент появится
  const [drawerEl, setDrawerEl] = useState<HTMLDivElement | null>(null);
  const fabY = useMotionValue(-FAB_LIFT);
  useFollowDrawer(drawerEl, fabY, {
    collapsed: SNAP_POINTS[0],
    expanded: SNAP_POINTS[1],
    lift: FAB_LIFT,
    trigger: snap,
  });

  return (
    <motion.div
      className="sm:px-4 sm:pt-4 pb-0 w-full min-h-[100svh] flex justify-center items-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
    >
      <Synthesis
        speed={0.2}
        color1="#0a0e1a"
        color2="#2d1b4e"
        color3="#280bbc"
        scale={1.2}
        complexity={10}
        distortion={0.6}
        glowIntensity={0.5}
        flowFrequency={6.5}
        contrast={1.2}
      />
      <DrawerTaskPanel snap={snap} setSnap={setSnap} contentRef={setDrawerEl} />
      {/* Вне drawer: у него transform, а fixed внутри transform привязывается к нему, а не к экрану */}
      <motion.button
        type="button"
        aria-label={isExpanded ? 'Добавить задачу' : 'Открыть панель задач'}
        // onTap вместо onClick: на телефоне после перетаскивания панели первый click
        // до кнопки не доходил, хотя нажатие (whileTap) срабатывало. onTap слушает
        // те же pointer-события, что и whileTap, и Enter с клавиатуры тоже ловит
        onTap={() => {
          if (!isExpanded) setSnap(SNAP_POINTS[1]);
        }}
        className={cn(
          'group fixed inset-x-0 z-50 mx-auto grid size-16 place-items-center rounded-full border bottom-[calc(1.5rem+env(safe-area-inset-bottom))]',
          'transition-[background-color,border-color] duration-300',
          isExpanded
            ? 'border-white/25 bg-white/10 backdrop-blur-md'
            : // В покое — приглушённая. hover: в Tailwind v4 срабатывает только на устройствах с курсором
              'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/10 hover:backdrop-blur-md',
        )}
        style={{ y: fabY }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      >
        <Plus
          className={cn(
            'size-8 text-white transition-opacity duration-300',
            isExpanded ? 'opacity-100' : 'opacity-50 group-hover:opacity-100',
          )}
          strokeWidth={1.5}
        />
      </motion.button>
    </motion.div>
  );
}
