export const getBackground = (condition: string): readonly [string, string] => {
  switch (condition) {
    case 'Clear':
      return ['#FFD200', '#FF8400'] as const;
    case 'Clouds':
      return ['#757F9A', '#D7DDE8'] as const;
    case 'Rain':
      return ['#00C6FB', '#005BEA'] as const;
    case 'Snow':
      return ['#E0EAFC', '#CFDEF3'] as const;
    case 'Thunderstorm':
      return ['#1F1C2C', '#928DAB'] as const;
    case 'Mist':
      return ['#D3CCE3', '#E9E4F0'] as const;
    default:
      return ['#83a4d4', '#b6fbff'] as const;
  }
};
export default {}