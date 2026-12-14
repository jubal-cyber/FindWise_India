/** Palette taken from the supplied UI templates (:root variables). */
module.exports = {
  content: ['./App.js', './src/**/*.{js,jsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        paper: '#EEF5F0',
        ink: '#17323A',
        teal: '#1F7A6D',
        tint: '#D6EBE2',
        sun: '#F2A900',
        danger: '#C9382F',
        dangertint: '#FBE4E1',
        card: '#FFFFFF',
        mute: '#5B7178',
      },
    },
  },
  plugins: [],
};
