'use client';

import { Drawer } from 'vaul';
import TaskPanel from '@/widgets/task-panel/ui/task-panel';
import { motion } from 'framer-motion';
import type { Ref } from 'react';

export const SNAP_POINTS = [0.05, 0.8];

export type Snap = number | string | null;

interface DrawerTaskPanelProps {
  snap: Snap;
  setSnap: (snap: Snap) => void;
  /** Ссылка на контейнер drawer — по ней снаружи читают его положение */
  contentRef?: Ref<HTMLDivElement>;
}

export default function DrawerTaskPanel({
  snap,
  setSnap,
  contentRef,
}: DrawerTaskPanelProps) {
  const isCollapsed = snap === SNAP_POINTS[0];

  return (
    <Drawer.Root
      open={true}
      modal={false}
      dismissible={false}
      snapPoints={SNAP_POINTS}
      activeSnapPoint={snap}
      setActiveSnapPoint={setSnap}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content
          ref={contentRef}
          className="h-[100svh] fixed bottom-0 right-0 left-0 flex justify-center items-end outline-none"
        >
          <Drawer.Title className="sr-only">Task Panel</Drawer.Title>
          <div className="flex flex-col items-center w-full h-full">
            <motion.div
              className="pb-2 pointer-events-none "
              animate={{
                rotate: isCollapsed ? 180 : 0,
                y: isCollapsed ? -4 : 0,
                opacity: isCollapsed ? 0.9 : 0.15,
              }}
              transition={{
                type: 'spring',
                stiffness: 260,
                damping: 20,
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="
                  size-10
                  text-white
                  drop-shadow-[0_0_16px_rgba(34,211,238,0.45)]
                "
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m19.5 8.25-7.5 7.5-7.5-7.5"
                />
              </svg>
            </motion.div>

            <div
              data-vaul-no-drag
              className="flex flex-col items-center w-full h-full"
            >
              <TaskPanel />
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
