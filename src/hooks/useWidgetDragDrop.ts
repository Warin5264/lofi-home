// ======================================
// =========Code ส่วนของ Import & Constants ===============
// ======================================
import { useState, useEffect, useCallback } from 'react';
import { DEFAULT_WIDGET_ORDER } from '../types/dashboard.types';
import type { SceneMode, WidgetId } from '../types/dashboard.types';
import {
  supabase,
  PROFILE_KEY,
  isSupabaseConfigured,
} from '../services/supabaseClient';

const STORAGE_ORDER_KEY = 'lofi_home_widget_order';
const STORAGE_HIDDEN_KEY = 'lofi_home_hidden_widgets';
const STORAGE_SCENE_KEY = 'lofi_home_active_scene';

// ======================================
// =========Code ส่วนของ Hook State & Initialization ===============
// ======================================
export const useWidgetDragDrop = () => {
  const [widgetOrder, setWidgetOrder] = useState<WidgetId[]>(() => {
    const saved = localStorage.getItem(STORAGE_ORDER_KEY);
    if (!saved) return DEFAULT_WIDGET_ORDER;
    try {
      const parsed = JSON.parse(saved) as WidgetId[];
      return parsed.length === DEFAULT_WIDGET_ORDER.length
        ? parsed
        : DEFAULT_WIDGET_ORDER;
    } catch {
      return DEFAULT_WIDGET_ORDER;
    }
  });

  const [hiddenWidgets, setHiddenWidgets] = useState<WidgetId[]>(() => {
    const saved = localStorage.getItem(STORAGE_HIDDEN_KEY);
    if (!saved) return [];
    try {
      return JSON.parse(saved) as WidgetId[];
    } catch {
      return [];
    }
  });

  const [activeScene, setActiveScene] = useState<SceneMode>(() => {
    const saved = localStorage.getItem(STORAGE_SCENE_KEY) as SceneMode | null;
    return saved || 'focus';
  });

  const [isArrangeMode, setIsArrangeMode] = useState<boolean>(false);
  const [draggingId, setDraggingId] = useState<WidgetId | null>(null);
  const [dragOverId, setDragOverId] = useState<WidgetId | null>(null);
  const [isCloudSynced, setIsCloudSynced] = useState<boolean>(false);

  // ======================================
  // =========Code ส่วนของ Supabase Fetch & Realtime Sync ===============
  // ======================================
  const persistLayout = useCallback(
    async (
      nextOrder: WidgetId[],
      nextHidden: WidgetId[],
      nextScene: SceneMode
    ) => {
      localStorage.setItem(STORAGE_ORDER_KEY, JSON.stringify(nextOrder));
      localStorage.setItem(STORAGE_HIDDEN_KEY, JSON.stringify(nextHidden));
      localStorage.setItem(STORAGE_SCENE_KEY, nextScene);

      const client = supabase;
      if (!client) return;

      await client.from('widget_layouts').upsert({
        profile_key: PROFILE_KEY,
        widget_order: nextOrder,
        hidden_widgets: nextHidden,
        active_scene: nextScene,
        updated_at: new Date().toISOString(),
      });
    },
    []
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-scene', activeScene);
  }, [activeScene]);

  useEffect(() => {
    const client = supabase;
    if (!client || !isSupabaseConfigured) return;

    const loadInitial = async () => {
      const { data, error } = await client
        .from('widget_layouts')
        .select('*')
        .eq('profile_key', PROFILE_KEY)
        .single();

      if (!error && data) {
        if (Array.isArray(data.widget_order)) {
          setWidgetOrder(data.widget_order as WidgetId[]);
        }
        if (Array.isArray(data.hidden_widgets)) {
          setHiddenWidgets(data.hidden_widgets as WidgetId[]);
        }
        if (data.active_scene) {
          setActiveScene(data.active_scene as SceneMode);
        }
        setIsCloudSynced(true);
      }
    };

    loadInitial();

    const channel = client
      .channel('layout-sync-channel')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'widget_layouts',
          filter: `profile_key=eq.${PROFILE_KEY}`,
        },
        (payload) => {
          const next = payload.new as {
            widget_order?: WidgetId[];
            hidden_widgets?: WidgetId[];
            active_scene?: SceneMode;
          };
          if (next.widget_order) setWidgetOrder(next.widget_order);
          if (next.hidden_widgets) setHiddenWidgets(next.hidden_widgets);
          if (next.active_scene) setActiveScene(next.active_scene);
        }
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, []);

  // ======================================
  // =========Code ส่วนของ Drag, Visibility & Scene Handlers ===============
  // ======================================
  const handleDragStart = (id: WidgetId) => {
    setDraggingId(id);
  };

  const handleDragEnter = (targetId: WidgetId) => {
    if (!draggingId || draggingId === targetId) return;
    setDragOverId(targetId);
  };

  const handleDropOnTarget = (targetId: WidgetId) => {
    if (!draggingId || draggingId === targetId) {
      setDraggingId(null);
      setDragOverId(null);
      return;
    }

    const updated = [...widgetOrder];
    const fromIndex = updated.indexOf(draggingId);
    const toIndex = updated.indexOf(targetId);

    if (fromIndex !== -1 && toIndex !== -1) {
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      setWidgetOrder(updated);
      persistLayout(updated, hiddenWidgets, activeScene);
    }

    setDraggingId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverId(null);
  };

  const toggleWidgetVisibility = (id: WidgetId) => {
    const nextHidden = hiddenWidgets.includes(id)
      ? hiddenWidgets.filter((item) => item !== id)
      : [...hiddenWidgets, id];

    setHiddenWidgets(nextHidden);
    persistLayout(widgetOrder, nextHidden, activeScene);
  };

  const changeScene = (scene: SceneMode) => {
    setActiveScene(scene);
    persistLayout(widgetOrder, hiddenWidgets, scene);
  };

  const resetLayout = () => {
    setWidgetOrder(DEFAULT_WIDGET_ORDER);
    setHiddenWidgets([]);
    setActiveScene('focus');
    persistLayout(DEFAULT_WIDGET_ORDER, [], 'focus');
  };

  return {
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
  };
};
