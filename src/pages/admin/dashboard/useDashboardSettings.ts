import { useState, useEffect } from 'react';

export interface StatCardSettings {
  id: string;
  visible: boolean;
  color: 'primary' | 'secondary' | 'accent' | 'default';
}

export interface DashboardSettings {
  title: string;
  description: string;
  editMode: boolean;
  statCards: StatCardSettings[];
}

const DASHBOARD_STORAGE_KEY = 'nexora_dashboard_settings';

const defaultSettings: DashboardSettings = {
  title: 'Resumen de Nexora',
  description: 'Cifras consolidadas',
  editMode: false,
  statCards: [
    { id: 'mrr', visible: true, color: 'primary' },
    { id: 'arr', visible: true, color: 'accent' },
    { id: 'active-subs', visible: true, color: 'secondary' },
    { id: 'overdue', visible: true, color: 'default' },
    { id: 'renewals', visible: true, color: 'default' },
    { id: 'projects', visible: true, color: 'default' },
    { id: 'deliveries', visible: true, color: 'default' },
    { id: 'customers', visible: true, color: 'default' },
  ],
};

export function useDashboardSettings() {
  const [settings, setSettings] = useState<DashboardSettings>(defaultSettings);
  const [loaded, setLoaded] = useState(false);

  // Cargar configuración guardada
  useEffect(() => {
    const saved = localStorage.getItem(DASHBOARD_STORAGE_KEY);
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch {
        setSettings(defaultSettings);
      }
    }
    setLoaded(true);
  }, []);

  // Guardar cambios
  const updateSettings = (newSettings: DashboardSettings) => {
    setSettings(newSettings);
    localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(newSettings));
  };

  const toggleEditMode = () => {
    updateSettings({ ...settings, editMode: !settings.editMode });
  };

  const updateTitle = (title: string) => {
    updateSettings({ ...settings, title });
  };

  const updateDescription = (description: string) => {
    updateSettings({ ...settings, description });
  };

  const toggleStatCardVisibility = (id: string) => {
    updateSettings({
      ...settings,
      statCards: settings.statCards.map(card =>
        card.id === id ? { ...card, visible: !card.visible } : card
      ),
    });
  };

  const updateStatCardColor = (id: string, color: StatCardSettings['color']) => {
    updateSettings({
      ...settings,
      statCards: settings.statCards.map(card =>
        card.id === id ? { ...card, color } : card
      ),
    });
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.removeItem(DASHBOARD_STORAGE_KEY);
  };

  return {
    settings,
    loaded,
    toggleEditMode,
    updateTitle,
    updateDescription,
    toggleStatCardVisibility,
    updateStatCardColor,
    resetSettings,
  };
}
