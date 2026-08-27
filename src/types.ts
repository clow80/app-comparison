export type LayoutMode = 'split-horizontal' | 'split-vertical' | 'slider-diff' | 'left-only' | 'right-only';

export type DevicePreset = 'fluid' | 'desktop' | 'laptop' | 'tablet' | 'mobile';

export interface DeviceConfig {
  id: DevicePreset;
  name: string;
  width: number | null;
  height: number | null;
  icon: string;
}

export interface AppInstance {
  id: 'old' | 'new';
  title: string;
  tag: string;
  badgeColor: string;
  defaultUrl: string;
  currentUrl: string;
  zoom: number;
  device: DevicePreset;
  isLoading: boolean;
  reloadKey: number;
}

export interface ComparisonNote {
  id: string;
  timestamp: number;
  category: 'visual' | 'performance' | 'feature' | 'bug';
  title: string;
  description: string;
  target: 'old' | 'new' | 'both';
}
