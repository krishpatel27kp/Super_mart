// src/store/customizerStore.ts
import { create } from 'zustand';

interface CustomizerState {
  color: string;
  texture: 'kraft' | 'smooth';
  logo: string | null;
  text: string;
  setColor: (color: string) => void;
  setTexture: (texture: 'kraft' | 'smooth') => void;
  setLogo: (logo: string | null) => void;
  setText: (text: string) => void;
}

export const useCustomizerStore = create<CustomizerState>((set) => ({
  color: '#f5f0e8',
  texture: 'kraft',
  logo: null,
  text: '',
  setColor: (color) => set({ color }),
  setTexture: (texture) => set({ texture }),
  setLogo: (logo) => set({ logo }),
  setText: (text) => set({ text }),
}));
