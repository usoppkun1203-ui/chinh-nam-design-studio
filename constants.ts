import { LogoPreset } from './types';

export const GEMINI_MODEL = 'gemini-3-pro-image-preview';

// Using placeholder services that support CORS for the demo.
// In a real production environment, these should be the actual URLs of the Chính Nam logos.
// We serve them via a proxy or ensure the server allows CORS.
export const LOGO_PRESETS: LogoPreset[] = [
  {
    id: 'cn-academy-horz',
    name: 'CN Academy (Horizontal)',
    // Placeholder for: https://i.imgur.com/rN59oQ5.png (derived from user request context visual)
    url: 'https://placehold.co/600x150/0047AB/FFFFFF/png?text=CHINH+NAM+ACADEMY',
    defaultPosition: { left: 50, top: 50, scale: 0.3 }
  },
  {
    id: 'cn-build-square',
    name: 'CN Build (Square)',
    // Placeholder for logo 2
    url: 'https://placehold.co/400x400/0047AB/FFFFFF/png?text=CN',
    defaultPosition: { left: 50, top: 200, scale: 0.2 }
  },
  {
    id: 'cn-build-horz',
    name: 'CN Build (Horizontal)',
    // Placeholder for logo 3
    url: 'https://placehold.co/600x150/0047AB/FFFFFF/png?text=XAY+DUNG+CHINH+NAM',
    defaultPosition: { left: 50, top: 400, scale: 0.3 }
  },
   {
    id: 'cn-academy-square',
    name: 'CN Academy (Square)',
    // Placeholder for logo 4
    url: 'https://placehold.co/400x400/0047AB/FFFFFF/png?text=CN+ACADEMY',
    defaultPosition: { left: 50, top: 600, scale: 0.2 }
  }
];

export const CANVAS_DEFAULTS = {
  width: 1024,
  height: 1024,
  backgroundColor: '#ffffff',
};
