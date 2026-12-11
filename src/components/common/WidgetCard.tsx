// ======================================
// =========Code ส่วนของ Import & Props Interface ===============
// ======================================
import React, { useState } from 'react';
import { GripHorizontal, Eye, EyeOff } from 'lucide-react';
import type { WidgetDefinition, WidgetId } from '../../types/dashboard.types';
import styles from './WidgetCard.module.css';

interface WidgetCardProps {
  definition: WidgetDefinition;
  isArrangeMode: boolean;
  isHidden: boolean;
  isDragging: boolean;
  isDragOver: boolean;
  onDragStart: (id: WidgetId) => void;
  onDragEnter: (id: WidgetId) => void;
  onDropTarget: (id: WidgetId) => void;
  onDragEnd: () => void;
  onToggleVisibility: (id: WidgetId) => void;
  children: React.ReactNode;
}

// ======================================
// =========Code ส่วนของ Helper Mapping & State ===============
// ======================================
const SPAN_CLASS_MAP: Record<number, string> = {
  3: styles.colSpan3,
  4: styles.colSpan4,
  5: styles.colSpan5,
  6: styles.colSpan6,
  7: styles.colSpan7,
  8: styles.colSpan8,
  12: styles.colSpan12,
};

const TONE_CLASS_MAP: Record<WidgetDefinition['accentTone'], string> = {
  sage: styles.toneSage,
  amber: styles.toneAmber,
  rose: styles.toneRose,
  lavender: styles.toneLavender,
};

export const WidgetCard: React.FC<WidgetCardProps> = ({
  definition,
  isArrangeMode,
  isHidden,
  isDragging,
  isDragOver,
  onDragStart,
  onDragEnter,
  onDropTarget,
  onDragEnd,
  onToggleVisibility,
  children,
}) => {
  const [canDragFromHandle, setCanDragFromHandle] = useState<boolean>(false);

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  const cardClasses = [
    styles.widgetCard,
    SPAN_CLASS_MAP[definition.colSpan] || styles.colSpan4,
    isArrangeMode ? styles.isJiggling : '',
    isDragging ? styles.isDragging : '',
    isDragOver ? styles.isDragOver : '',
    isHidden ? styles.isHiddenCard : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      className={cardClasses}
      draggable={isArrangeMode || canDragFromHandle}
      onDragStart={() => onDragStart(definition.id)}
      onDragOver={(e) => e.preventDefault()}
      onDragEnter={() => onDragEnter(definition.id)}
      onDrop={() => onDropTarget(definition.id)}
      onDragEnd={() => {
        setCanDragFromHandle(false);
        onDragEnd();
      }}
    >
      {/* ====================================== */}
      {/* =========Code ส่วนของ Card Header & Controls =============== */}
      {/* ====================================== */}
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <span
            className={`${styles.accentDot} ${
              TONE_CLASS_MAP[definition.accentTone]
            }`}
          />
          <span className={styles.entityName}>{definition.entityName}</span>
        </div>

        <div className={styles.headerActions}>
          {isArrangeMode && (
            <button
              type="button"
              onClick={() => onToggleVisibility(definition.id)}
              className={styles.visibilityBtn}
              title={isHidden ? 'แสดง Widget นี้' : 'ซ่อน Widget นี้'}
            >
              {isHidden ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          )}

          <button
            type="button"
            className={styles.dragHandle}
            onMouseDown={() => setCanDragFromHandle(true)}
            onMouseUp={() => setCanDragFromHandle(false)}
            title="ลากเพื่อสลับตำแหน่ง"
          >
            <GripHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* ====================================== */}
      {/* =========Code ส่วนของ Widget Content Body =============== */}
      {/* ====================================== */}
      <div className={styles.cardBody}>{children}</div>
    </section>
  );
};
