import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

// Importe suas constantes e componentes
import { COLORS, GRADIENTS } from 'cade/constants/themes';
import { FancyAlert } from '../components/FancyAlert'; // <--- IMPORTAR NOVO COMPONENTE
import { SpinningVinyl } from '../components/SpinningVinyl';

export default function SignupScreen() {
  const router = useRouter();

  // Estados do Formulário
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [image, setImage] = useState<string | null>(null);

  // Estados para controlar o Alerta Personalizado
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ title: '', message: '', type: 'info' as 'info' | 'error' | 'success' });
  const [nameAttempts, setNameAttempts] = useState(0); // Contador de tentativas do nome

  // Função auxiliar para mostrar o alerta
  const showAlert = (title: string, message: string, type: 'info' | 'error' | 'success' = 'error') => {
    setAlertConfig({ title, message, type });
    setAlertVisible(true);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      showAlert('Permissão Negada', 'Poxa, preciso acessar a galeria para colocarmos sua foto linda no disco!', 'error');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    // 1. Validação Básica de Campos Vazios
    if (!name || !image || !age) {
      showAlert('Falta Alguma Coisa!', 'Não esqueça da foto, do nome e da idade. Quero o perfil completo!', 'info');
      return;
    }

    // 2. Validação Engraçada da Idade
    const numericAge = parseInt(age);
    if (isNaN(numericAge) || numericAge <= 25) {
      showAlert(
        'Calma aí, Benjamin Button! 👶', 
        'Eu sei que você se cuida e parece ter 18, mas aqui a gente não mente a idade!\n\n(Dica: Tem que ser maior que 25 pra entrar no clube VIP)', 
        'error'
      );
      return;
    }

    // 3. Validação do Nome "Namorada do Leandro" (Case insensitive)
    const targetName = "namorada do leandro";
    const inputName = name.trim().toLowerCase();

    if (inputName !== targetName) {
      setNameAttempts(prev => prev + 1); // Aumenta tentativas

      if (nameAttempts === 0) {
        showAlert('Quem é você?', 'Hmm, esse nome não consta na minha lista de VIPs. Tente usar seu "cargo oficial" no meu coração.', 'error');
      } else if (nameAttempts === 1) {
        showAlert('Quase lá...', 'Dica quente: Começa com "Namorada"... e termina com o nome do cara mais sortudo do mundo.', 'info');
      } else {
        showAlert('Poxa vida! 😂', 'Vou ter que soletrar?\n\nEscreve aí: "Namorada do Leandro"', 'error');
      }
      return;
    }

    // 4. Sucesso!
    try {
      const userProfile = { id: 'user_1', name, age, email, phone, image };
      await AsyncStorage.setItem('@user_profile', JSON.stringify(userProfile));
      
      showAlert('Acesso Liberado! ❤️', 'Agora sim! Seja bem-vinda ao seu presente.', 'success');
      
      // Pequeno delay para ela ler a mensagem antes de navegar (opcional)
      // setTimeout(() => router.replace('/(tabs)/feed'), 2000); 

    } catch (e) {
      showAlert('Erro Técnico', 'Deu ruim no sistema, tenta de novo amor!', 'error');
    }
  };

  const handleAlertClose = () => {
    setAlertVisible(false);

    // SE o alerta que acabou de fechar for do tipo 'success', navegamos!
    if (alertConfig.type === 'success') {
      // Usamos 'replace' para ela não poder voltar para a tela de cadastro com o botão voltar
      router.replace('./(tabs)')
    }
  };

  return (
    <View style={styles.container}>
      {/* O Componente de Alerta fica aqui */}
      <FancyAlert 
        visible={alertVisible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={handleAlertClose}
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <Text style={styles.title}>Criar Identidade</Text>
            <Text style={styles.subtitle}>Como você quer ser lembrado aqui?</Text>
          </View>

          <View style={styles.avatarSection}>
            <Text style={styles.labelPhoto}>TOQUE PARA ADICIONAR FOTO</Text>
            <SpinningVinyl 
              source={image ? { uri: image } : require('cade/assets/imagesLocal/userPlace.png')} 
              size={140}
              onPress={pickImage}
              rotate={false} 
            />
          </View>

          <View style={styles.formContainer}>
            
            {/* Input Nome */}
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color={COLORS.primary} style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Seu Nome ou Apelido"
                placeholderTextColor={COLORS.textDisabled}
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Input Idade */}
            <View style={styles.inputWrapper}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.primary} style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Sua Idade"
                placeholderTextColor={COLORS.textDisabled}
                keyboardType="numeric"
                maxLength={3}
                value={age}
                onChangeText={setAge}
              />
            </View>

            {/* Input Email */}
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color={COLORS.primary} style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="E-mail (Opcional)"
                placeholderTextColor={COLORS.textDisabled}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

             {/* Input Telefone */}
             <View style={styles.inputWrapper}>
              <Ionicons name="call-outline" size={20} color={COLORS.primary} style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Telefone (Opcional)"
                placeholderTextColor={COLORS.textDisabled}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

          </View>

          <TouchableOpacity style={styles.buttonContainer} activeOpacity={0.8} onPress={handleSave}>
            <LinearGradient
              colors={GRADIENTS.primary as any}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.gradientButton}
            >
              <Text style={styles.buttonText}>CRIAR PERFIL</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFF" style={{ marginLeft: 10 }} />
            </LinearGradient>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  labelPhoto: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 15,
    opacity: 0.8,
  },
  formContainer: {
    width: '100%',
    marginBottom: 30,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 16,
  },
  buttonContainer: {
    width: '100%',
  },
  gradientButton: {
    paddingVertical: 18,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
});