// components/SpinningVinyl.tsx
import { COLORS, GRADIENTS } from 'cade/constants/themes'; // Ajuste o caminho conforme seu projeto
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, {
    cancelAnimation,
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming
} from 'react-native-reanimated';

interface SpinningVinylProps {
  source: any;          // O caminho da imagem (require ou uri)
  size: number;         // Tamanho do disco (diâmetro)
  onPress?: () => void; // Função de navegação (opcional)
  rotate?: boolean;     // Se deve girar ou não (útil se quiser pausar)
}

export function SpinningVinyl({ source, size, onPress, rotate = true }: SpinningVinylProps) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (rotate) {
      rotation.value = withRepeat(
        withTiming(360, {
          duration: 20000,
          easing: Easing.linear,
        }),
        -1
      );
    } else {
      cancelAnimation(rotation);
    }
  }, [rotate]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotateZ: `${rotation.value}deg` }],
    };
  });

  // Cálculos de proporção baseados no tamanho recebido
  const paddingSize = size * 0.03; // Borda colorida proporcional
  const innerBlackPadding = size * 0.06; // Borda preta interna proporcional

  return (
    <TouchableOpacity 
      activeOpacity={onPress ? 0.7 : 1} 
      onPress={onPress} 
      disabled={!onPress}
      style={[styles.container, { width: size, height: size }]}
    >
      <Animated.View style={[styles.wrapper, animatedStyle, { width: size, height: size }]}>
        <LinearGradient
          colors={GRADIENTS.story as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradientBorder, 
            { width: size, height: size, borderRadius: size / 2, padding: paddingSize }
          ]}
        >
          <View style={[
            styles.innerBlack, 
            { borderRadius: size / 2, padding: innerBlackPadding }
          ]}>
            <Image
              source={source}
              style={[styles.photo, { borderRadius: size / 2 }]}
              contentFit="cover"
            />
          </View>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    // Sombra movida para o container externo
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 10,
  },
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientBorder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerBlack: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
});

/*
Como fazer uma lista de storys
<ScrollView horizontal>
  <SpinningVinyl 
    source={fotoDoStory} 
    size={80} // Tamanho pequeno
    onPress={() => abrirStory(id)} // Navega para o story
  />
   <SpinningVinyl 
    source={outroStory} 
    size={80} 
    onPress={() => abrirStory(id2)} 
  />
</ScrollView> */