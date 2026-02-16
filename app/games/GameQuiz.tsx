import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Dimensions, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const QUESTIONS_POOL = [
  { id: 1, question: "Quem come mais?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 2, question: "Quem é mais estressado?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 3, question: "Quem demora mais no banho?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 4, question: "Quem é mais chorão?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 5, question: "Quem dorme mais rápido?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 6, question: "Quem sente mais ciúmes?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 7, question: "Quem esquece onde colocou as coisas?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 8, question: "Quem manda mais memes?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 9, question: "Quem é mais dramático?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 10, question: "Quem pede desculpa primeiro?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 11, question: "Quem fala mais alto?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 12, question: "Quem come o último pedaço sem avisar?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 13, question: "Quem escolhe o filme e dorme no meio?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 14, question: "Quem é mais atrasado?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 15, question: "Quem é mais organizado?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 16, question: "Quem canta pior no karaokê?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 17, question: "Quem ri nas horas erradas?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 18, question: "Quem é mais competitivo?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 19, question: "Quem manda mensagem primeiro depois de brigar?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 20, question: "Quem é mais preguiçoso no domingo?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 21, question: "Quem passa mais tempo no celular?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 22, question: "Quem é mais romântico?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 23, question: "Quem é mais teimoso?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 24, question: "Quem começa a rir e não consegue parar?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 25, question: "Quem Tem o pé mais preto?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 26, question: "Quem fica com mais frio?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 27, question: "Quem faz mais drama por fome?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 28, question: "Quem é mais impulsivo?", options: ["Leandro", "Lerigou"], correctOption: 0 },
  { id: 29, question: "Quem é mais provável de chorar vendo filme?", options: ["Leandro", "Lerigou"], correctOption: 1 },
  { id: 30, question: "Quem Peida mais?", options: ["Leandro", "Lerigou"], correctOption: 0 }
];

const { width } = Dimensions.get('window');

export default function GameQuiz() {
  const router = useRouter();
  
  // Estados do Jogo
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  // Inicializar o jogo sorteando 10 perguntas
  useEffect(() => {
    startGame();
  }, []);

  const startGame = () => {
    const shuffled = [...QUESTIONS_POOL]
      .sort(() => Math.random() - 0.5)
      .slice(0, 10);
    setQuestions(shuffled);
    setCurrentIndex(0);
    setScore(0);
    setGameEnded(false);
    setSelectedAnswer(null);
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return; // Evita cliques duplos

    setSelectedAnswer(index);
    
    const isCorrect = index === questions[currentIndex].correctOption;
    if (isCorrect) setScore(prev => prev + 1);

    // Pequeno delay para ver o feedback antes de mudar a pergunta
    setTimeout(() => {
      if (currentIndex < 9) {
        setCurrentIndex(prev => prev + 1);
        setSelectedAnswer(null);
      } else {
        setGameEnded(true);
      }
    }, 800);
  };

  if (questions.length === 0) return null;

  const currentQuestion = questions[currentIndex];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient colors={['#6A11CB', '#2575FC']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea}>
          
          {/* Header & Progresso */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="close" size={24} color="#FFF" />
            </TouchableOpacity>
            <View style={styles.progressContainer}>
               <Text style={styles.progressText}>Pergunta {currentIndex + 1} de 10</Text>
               <View style={styles.progressBarBackground}>
                  <View style={[styles.progressBarFill, { width: `${(currentIndex + 1) * 10}%` }]} />
               </View>
            </View>
            <View style={{ width: 40 }} />
          </View>

          {/* Área da Pergunta */}
          <View style={styles.content}>
            <View style={styles.questionCard}>
              <Text style={styles.questionText}>{currentQuestion.question}</Text>
            </View>

            <View style={styles.optionsContainer}>
              {currentQuestion.options.map((option: string, index: number) => {
                const isSelected = selectedAnswer === index;
                const isCorrect = index === currentQuestion.correctOption;
                
                let buttonStyle = {};
                if (selectedAnswer !== null) {
                   if (isCorrect) buttonStyle = styles.correctOption;
                   else if (isSelected) buttonStyle = styles.wrongOption;
                }

                return (
                  <TouchableOpacity 
                    key={index}
                    activeOpacity={0.8}
                    onPress={() => handleAnswer(index)}
                    style={[styles.optionButton, buttonStyle]}
                  >
                    <Text style={styles.optionText}>{option}</Text>
                    {selectedAnswer !== null && isCorrect && (
                      <Ionicons name="checkmark-circle" size={24} color="#FFF" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Modal de Resultado Final */}
          <Modal visible={gameEnded} transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Ionicons 
                  name={score >= 7 ? "trophy" : "happy-outline"} 
                  size={80} 
                  color={score >= 7 ? "#FFD700" : "#2575FC"} 
                />
                <Text style={styles.modalTitle}>Fim do Jogo!</Text>
                <Text style={styles.scoreText}>Vocês acertaram {score} de 10!</Text>
                
                <Text style={styles.feedbackText}>
                  {score === 10 ? "Sincronia perfeita! ❤️" : 
                   score >= 7 ? "Vocês se conhecem muito bem! ✨" : 
                   "Nada que um café e uma DR não resolvam! 😂"}
                </Text>

                <TouchableOpacity style={styles.restartButton} onPress={startGame}>
                  <Text style={styles.restartButtonText}>JOGAR NOVAMENTE</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.exitButton} onPress={() => router.back()}>
                  <Text style={styles.exitButtonText}>SAIR</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  backButton: { width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  progressContainer: { flex: 1, alignItems: 'center' },
  progressText: { color: '#FFF', fontSize: 12, fontWeight: 'bold', marginBottom: 5 },
  progressBarBackground: { width: '80%', height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3 },
  progressBarFill: { height: '100%', backgroundColor: '#FFF', borderRadius: 3 },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 25 },
  questionCard: { 
    backgroundColor: '#FFF', 
    width: '100%', 
    padding: 30, 
    borderRadius: 30, 
    elevation: 10, 
    marginBottom: 40,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  questionText: { fontSize: 24, fontWeight: 'bold', color: '#333', textAlign: 'center' },
  optionsContainer: { width: '100%', gap: 15 },
  optionButton: { 
    backgroundColor: 'rgba(255,255,255,0.2)', 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20, 
    borderRadius: 20, 
    borderWidth: 2, 
    borderColor: 'rgba(255,255,255,0.4)' 
  },
  optionText: { color: '#FFF', fontSize: 18, fontWeight: '600' },
  correctOption: { backgroundColor: '#4CAF50', borderColor: '#FFF' },
  wrongOption: { backgroundColor: '#F44336', borderColor: '#FFF' },
  // Modal Results
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#FFF', borderRadius: 40, padding: 30, alignItems: 'center' },
  modalTitle: { fontSize: 28, fontWeight: 'bold', color: '#333', marginTop: 20 },
  scoreText: { fontSize: 20, color: '#666', marginVertical: 10 },
  feedbackText: { fontSize: 16, color: '#2575FC', fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  restartButton: { backgroundColor: '#2575FC', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 25, width: '100%', alignItems: 'center' },
  restartButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  exitButton: { marginTop: 15, padding: 10 },
  exitButtonText: { color: '#999', fontWeight: 'bold' }
});