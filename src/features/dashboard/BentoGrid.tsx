// ======================================
// =========Code ส่วนของ Import & Props Interface ===============
// ======================================
import React from 'react';
import { WIDGET_REGISTRY } from '../../types/dashboard.types';
import type { WidgetId } from '../../types/dashboard.types';
import { WidgetCard } from '../../components/common/WidgetCard';
import { EnvThermalsWidget } from '../widgets/env-thermals/EnvThermalsWidget';
import { UpsPowerWidget } from '../widgets/ups-power/UpsPowerWidget';
import { SpotifyWidget } from '../widgets/spotify-connect/SpotifyWidget';
import { TclClimateWidget } from '../widgets/tcl-climate/TclClimateWidget';
import { PomodoroWidget } from '../widgets/focus-pomodoro/PomodoroWidget';
import { DeskNotesWidget } from '../widgets/desk-notes/DeskNotesWidget';
import { IotDevicesWidget } from '../widgets/iot-devices/IotDevicesWidget';
import { NetworkNodesWidget } from '../widgets/network-nodes/NetworkNodesWidget';
import { WifiClientsWidget } from '../widgets/wifi-clients/WifiClientsWidget';
import { QuickTerminalWidget } from '../widgets/quick-terminal/QuickTerminalWidget';
import styles from './BentoGrid.module.css';

interface BentoGridProps {
  widgetOrder: WidgetId[];
  hiddenWidgets: WidgetId[];
  isArrangeMode: boolean;
  draggingId: WidgetId | null;
  dragOverId: WidgetId | null;
  onDragStart: (id: WidgetId) => void;
  onDragEnter: (id: WidgetId) => void;
  onDropTarget: (id: WidgetId) => void;
  onDragEnd: () => void;
  onToggleVisibility: (id: WidgetId) => void;
}

// ======================================
// =========Code ส่วนของ Widget Content Renderer (All 10 Modules) ===============
// ======================================
const renderWidgetModule = (widgetId: WidgetId): React.ReactNode => {
  switch (widgetId) {
    case 'env-thermals':
      return <EnvThermalsWidget />;
    case 'ups-power':
      return <UpsPowerWidget />;
    case 'spotify-connect':
      return <SpotifyWidget />;
    case 'tcl-climate':
      return <TclClimateWidget />;
    case 'focus-pomodoro':
      return <PomodoroWidget />;
    case 'desk-notes':
      return <DeskNotesWidget />;
    case 'iot-devices':
      return <IotDevicesWidget />;
    case 'network-nodes':
      return <NetworkNodesWidget />;
    case 'wifi-clients':
      return <WifiClientsWidget />;
    case 'quick-terminal':
      return <QuickTerminalWidget />;
  }
};

// ======================================
// =========Code ส่วนของ Render Bento Grid Component ===============
// ======================================
export const BentoGrid: React.FC<BentoGridProps> = ({
  widgetOrder,
  hiddenWidgets,
  isArrangeMode,
  draggingId,
  dragOverId,
  onDragStart,
  onDragEnter,
  onDropTarget,
  onDragEnd,
  onToggleVisibility,
}) => {
  const visibleIds = isArrangeMode
    ? widgetOrder
    : widgetOrder.filter((id) => !hiddenWidgets.includes(id));

  return (
    <main className={styles.bentoContainer}>
      {/* ====================================== */}
      {/* =========Code ส่วนของ Arrange Mode Helper Banner =============== */}
      {/* ====================================== */}
      {isArrangeMode && (
        <div className={styles.arrangeBanner}>
          โหมดจัดเรียงหน้าจอ: ลากที่ปุ่มจุด 6 จุดหรือตัวการ์ดเพื่อสลับตำแหน่ง และกดไอคอนรูปตาเพื่อซ่อน/แสดง Widget (ซิงก์อัตโนมัติ)
        </div>
      )}

      {/* ====================================== */}
      {/* =========Code ส่วนของ 12-Column Widget Grid =============== */}
      {/* ====================================== */}
      <div className={styles.bentoGrid}>
        {visibleIds.map((widgetId) => {
          const definition = WIDGET_REGISTRY[widgetId];
          const isHidden = hiddenWidgets.includes(widgetId);

          return (
            <WidgetCard
              key={widgetId}
              definition={definition}
              isArrangeMode={isArrangeMode}
              isHidden={isHidden}
              isDragging={draggingId === widgetId}
              isDragOver={dragOverId === widgetId}
              onDragStart={onDragStart}
              onDragEnter={onDragEnter}
              onDropTarget={onDropTarget}
              onDragEnd={onDragEnd}
              onToggleVisibility={onToggleVisibility}
            >
              {renderWidgetModule(widgetId)}
            </WidgetCard>
          );
        })}
      </div>
    </main>
  );
};
