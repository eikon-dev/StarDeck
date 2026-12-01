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
          'fixed inset-x-0 z-50 mx-auto grid size-16 place-items-center rounded-full border bottom-[calc(1.5rem+env(safe-area-inset-bottom))]',
          isExpanded && 'backdrop-blur-md',
        )}
        animate={{
          backgroundColor: isExpanded
            ? 'rgba(255, 255, 255, 0.10)'
            : 'rgba(255, 255, 255, 0)',
          borderColor: isExpanded
            ? 'rgba(255, 255, 255, 0.25)'
            : 'rgba(255, 255, 255, 0)',
        }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <Plus className="size-8 text-white" strokeWidth={1.5} />
      </motion.button>
    </motion.div>
  );
}
