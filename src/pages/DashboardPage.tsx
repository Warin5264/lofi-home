// ======================================
// =========Code ส่วนของ Import Dependencies (ไฟล์: src/pages/DashboardPage.tsx) ===============
// ======================================
import React from 'react';
import type { SceneMode } from '../types/dashboard.types';
import { TopBar } from '../components/layout/TopBar';
import { ToastContainer } from '../components/common/ToastContainer';
import { SettingsModal } from '../components/common/SettingsModal';
import { BentoGrid } from '../features/dashboard/BentoGrid';
import { useWidgetDragDrop } from '../hooks/useWidgetDragDrop';
import { useDashboard } from '../context/DashboardContext';

// ======================================
// =========Code ส่วนของ DashboardPage Component ===============
// ======================================
export const DashboardPage: React.FC = () => {
  const {
    widgetOrder,
    hiddenWidgets,
    activeScene,
    isArrangeMode,
    draggingId,
    dragOverId,
    isCloudSynced,
    setIsArrangeMode,
    changeScene,
    toggleWidgetVisibility,
    resetLayout,
    handleDragStart,
    handleDragEnter,
    handleDropOnTarget,
    handleDragEnd,
  } = useWidgetDragDrop();

  const { applySceneDevices, showToast, setIsSettingsOpen } = useDashboard();

  const handleSelectScene = (scene: SceneMode) => {
    changeScene(scene);
    applySceneDevices(scene);
  };

  const handleResetAll = () => {
    resetLayout();
    showToast('Layout reset to default');
  };

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <div>
      <TopBar
        activeScene={activeScene}
        isArrangeMode={isArrangeMode}
        isCloudSynced={isCloudSynced}
        onSelectScene={handleSelectScene}
        onToggleArrange={() => setIsArrangeMode((prev) => !prev)}
        onResetLayout={handleResetAll}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <BentoGrid
        widgetOrder={widgetOrder}
        hiddenWidgets={hiddenWidgets}
        isArrangeMode={isArrangeMode}
        draggingId={draggingId}
        dragOverId={dragOverId}
        onDragStart={handleDragStart}
        onDragEnter={handleDragEnter}
        onDropTarget={handleDropOnTarget}
        onDragEnd={handleDragEnd}
        onToggleVisibility={toggleWidgetVisibility}
      />

      <SettingsModal />
      <ToastContainer />
    </div>
  );
};
