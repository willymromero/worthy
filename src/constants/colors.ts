export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    ratingUnrated: '#C4C7CE',
    ratingWorth: '#43A047',
    ratingNotWorth: '#E53935',
    linkPrimary: '#3c87f7',
    destructive: '#E53935',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    ratingUnrated: '#4A4D52',
    ratingWorth: '#66BB6A',
    ratingNotWorth: '#EF5350',
    linkPrimary: '#6BA3FF',
    destructive: '#EF5350',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
