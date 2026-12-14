import { Platform } from 'react-native';

export const colors = {
  paper: '#EEF5F0', ink: '#17323A', teal: '#1F7A6D', tint: '#D6EBE2', sun: '#F2A900',
  danger: '#C9382F', dangertint: '#FBE4E1', card: '#FFFFFF', mute: '#5B7178',
};

// Templates use Georgia for the wordmark/headings and a sans for body.
export const serif = { fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' }) };

export const LANGUAGES = ['English'];
export const COUNTRIES = ['Germany'];
export const ALLERGENS = ["Cow's milk", 'Eggs', 'Peanuts', 'Tree nuts', 'Shellfish'];
