// ======================================
// =========Code ส่วนของ Import & DeskNotesWidget Component ===============
// ======================================
import React from 'react';
import { Trash2 } from 'lucide-react';
import { useDashboard } from '../../../context/DashboardContext';
import styles from './DeskNotesWidget.module.css';

export const DeskNotesWidget: React.FC = () => {
  const { deskNotes, updateDeskNotes, clearDeskNotes, isNotesCloudSynced } =
    useDashboard();

  return (
    <div className={styles.wrapper}>
      <div className={styles.topActionRow}>
        <span className={styles.hintText}>markdown / quick tasks</span>
        <button
          type="button"
          onClick={clearDeskNotes}
          className={styles.clearBtn}
        >
          <Trash2 size={11} />
          clear
        </button>
      </div>

      <textarea
        value={deskNotes}
        onChange={(e) => updateDeskNotes(e.target.value)}
        placeholder={
          '- setup home assistant container\n- link tcl home integration\n- chill & code...'
        }
        className={styles.notesTextarea}
      />

      <div className={styles.footerBar}>
        <span>
          {isNotesCloudSynced ? 'supabase synced' : 'localStorage synced'}
        </span>
        <span>{deskNotes.length} chars</span>
      </div>
    </div>
  );
};
