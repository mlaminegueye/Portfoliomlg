import type { LayoutPreset } from '../types/database';

export interface LayoutPresetClasses {
  gridSpan: string;
  aspect: string;
  labelFr: string;
}

/**
 * Static Tailwind CSS v4 class dictionary for dynamic DB layout presets.
 * Prevents Tailwind v4 tree-shaking from purging classes stored in PostgreSQL.
 */
export const LAYOUT_PRESET_CLASSES: Record<LayoutPreset, LayoutPresetClasses> = {
  featured_wide: {
    gridSpan: 'md:col-span-4',
    aspect: 'aspect-[16/9]',
    labelFr: 'Grand format panoramique (4 cols · 16:9)',
  },
  portrait: {
    gridSpan: 'md:col-span-2',
    aspect: 'aspect-[3/4]',
    labelFr: 'Portrait vertical (2 cols · 3:4)',
  },
  landscape: {
    gridSpan: 'md:col-span-3',
    aspect: 'aspect-[3/2]',
    labelFr: 'Paysage cinéma (3 cols · 3:2)',
  },
  standard: {
    gridSpan: 'md:col-span-2',
    aspect: 'aspect-[16/10]',
    labelFr: 'Standard (2 cols · 16:10)',
  },
};

export function getLayoutPresetClasses(preset: LayoutPreset | string | null | undefined): LayoutPresetClasses {
  if (preset && preset in LAYOUT_PRESET_CLASSES) {
    return LAYOUT_PRESET_CLASSES[preset as LayoutPreset];
  }
  return LAYOUT_PRESET_CLASSES.standard;
}
