export const COLORS = {
  // Fundo e Estrutura
  background: '#0D0D0D',
  surface: '#1A1A1A',
  surfaceHighlight: '#262626',
  border: '#333333',
  
  // Texto
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1AA',
  textDisabled: '#52525B',

  // Marca e Ações
  primary: '#FF3366', // Rosa Principal
  primaryDark: '#BA265D', // Para variações
  accent: '#7F5AF0', // Roxo
  
  // Feedback
  success: '#2CB67D',
  error: '#EF4565',
  warning: '#FFC46B',
  
  // Elementos Específicos
  like: '#E91E63', // Cor do coração quando curtido
  musicPlayerBar: '#1DB954', // Verde estilo Spotify (opcional) ou use o Primary
};

export const GRADIENTS = {
  // Para usar com <LinearGradient colors={GRADIENTS.primary} />
  primary: ['#FF3366', '#BA265D'], 
  story: ['#F9CE34', '#EE2A7B', '#6228D7'],
  darkOverlay: ['transparent', 'rgba(0,0,0,0.8)'],
};
