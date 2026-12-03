'use client';

import Synthesis from '@/shared/ui/synthesis';
import DrawerTaskPanel, {
  SNAP_POINTS,
  type Snap,
} from '@/widgets/task-panel/ui/drawer-task-panel';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/shared/lib/utils';

/** Насколько «+» поднят над шевроном, пока панель свёрнута */
const FAB_LIFT = 96;

/** Кривая и длительность vaul (TRANSITIONS в vaul 1.1.2) — кнопка едет в одном ритме с панелью */
const DRAWER_EASE = [0.32, 0.72, 0, 1] as const;
const DRAWER_DURATION = 0.5;

export default function DashboardScene() {
  // Состояние drawer поднято сюда: его читают и панель, и кнопка «+»
  const [snap, setSnap] = useState<Snap>(SNAP_POINTS[0]);
  const isExpanded = snap === SNAP_POINTS[1];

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
      <DrawerTaskPanel snap={snap} setSnap={setSnap} />
      {/* Вне drawer: у него transform, а fixed внутри transform привязывается к нему, а не к экрану */}
      <motion.button
        type="button"
        aria-label={isExpanded ? 'Добавить задачу' : 'Открыть панель задач'}
        onClick={() => {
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
        animate={{ y: isExpanded ? 0 : -FAB_LIFT }}
        whileTap={{ scale: 0.9 }}
        transition={{
          y: { duration: DRAWER_DURATION, ease: DRAWER_EASE },
          scale: { type: 'spring', stiffness: 400, damping: 20 },
        }}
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
