import { DeviceConfig } from './types';

export const OLD_APP_URL = 'https://tester-hi.vercel.app/';
export const NEW_APP_URL = 'https://tester-pro-seven.vercel.app';

export const DEVICE_PRESETS: DeviceConfig[] = [
  { id: 'fluid', name: 'Responsive (Fluid)', width: null, height: null, icon: 'Maximize2' },
  { id: 'desktop', name: 'Desktop (1440px)', width: 1440, height: 900, icon: 'Monitor' },
  { id: 'laptop', name: 'Laptop (1024px)', width: 1024, height: 768, icon: 'Laptop' },
  { id: 'tablet', name: 'Tablet (768px)', width: 768, height: 1024, icon: 'Tablet' },
  { id: 'mobile', name: 'Mobile (375px)', width: 375, height: 667, icon: 'Smartphone' },
];

export const ZOOM_LEVELS = [0.5, 0.67, 0.75, 0.8, 0.9, 1.0, 1.1, 1.25];
