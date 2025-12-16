import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  Easing,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import Svg, { Path, Circle, Text as SvgText, G, Polygon } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const STORAGE_KEY = '@randomizer_wheels';

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3',
  '#F38181', '#AA96DA', '#FCBAD3', '#A8D8EA',
  '#FF9F43', '#6C5CE7', '#00CEC9', '#FD79A8'
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const WHEEL_SIZE = Math.min(SCREEN_WIDTH - 40, 300);

export default function RandomizerWheelScreen() {
  const insets = useSafeAreaInsets();
  
  const [question, setQuestion] = useState('What should we do today?');
  const [options, setOptions] = useState([
    'Go for a walk',
    'Watch a movie',
    'Cook something new',
    'Read a book',
    'Play a game',
    'Call a friend'
  ]);
  const [newOption, setNewOption] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [isEditingQuestion, setIsEditingQuestion] = useState(false);
  const [questionEdit, setQuestionEdit] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  
  // Save/Load state
  const [savedWheels, setSavedWheels] = useState<any[]>([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [currentWheelId, setCurrentWheelId] = useState<string | null>(null);

  const spinValue = useRef(new Animated.Value(0)).current;
  const currentRotation = useRef(0);
  const resultScale = useRef(new Animated.Value(0)).current;
  const buttonBounce = useRef(new Animated.Value(1)).current;

  // Confetti animations
  const confettiAnims = useRef(
    [...Array(30)].map(() => ({
      translateY: new Animated.Value(-20),
      translateX: new Animated.Value(0),
      opacity: new Animated.Value(1),
      rotate: new Animated.Value(0),
    }))
  ).current;

  // Button bounce animation
  useEffect(() => {
    if (!isSpinning && !result) {
      const bounce = Animated.loop(
        Animated.sequence([
          Animated.timing(buttonBounce, {
            toValue: 1.05,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(buttonBounce, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      );
      bounce.start();
      return () => bounce.stop();
    }
  }, [isSpinning, result]);

  // Load saved wheels on app start
  useEffect(() => {
    loadSavedWheels();
  }, []);

  const loadSavedWheels = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSavedWheels(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load wheels:', error);
    }
  };

  const saveCurrentWheel = async () => {
    if (!saveName.trim()) {
      Alert.alert('Error', 'Please enter a name for your wheel');
      return;
    }

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const newWheel = {
      id: currentWheelId || Date.now().toString(),
      name: saveName.trim(),
      question,
      options,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      let updatedWheels;
      if (currentWheelId) {
        // Update existing wheel
        updatedWheels = savedWheels.map(w => 
          w.id === currentWheelId ? newWheel : w
        );
      } else {
        // Add new wheel
        updatedWheels = [...savedWheels, newWheel];
      }

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedWheels));
      setSavedWheels(updatedWheels);
      setCurrentWheelId(newWheel.id);
      setShowSaveModal(false);
      setSaveName('');
      
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Saved!', `"${newWheel.name}" has been saved.`);
    } catch (error) {
      console.error('Failed to save wheel:', error);
      Alert.alert('Error', 'Failed to save wheel');
    }
  };

  const loadWheel = async (wheel: any) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    setQuestion(wheel.question);
    setOptions(wheel.options);
    setCurrentWheelId(wheel.id);
    setResult(null);
    setShowLoadModal(false);
    
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const deleteWheel = async (wheelId: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    Alert.alert(
      'Delete Wheel',
      'Are you sure you want to delete this saved wheel?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedWheels = savedWheels.filter(w => w.id !== wheelId);
              await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedWheels));
              setSavedWheels(updatedWheels);
              
              if (currentWheelId === wheelId) {
                setCurrentWheelId(null);
              }
              
              await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (error) {
              console.error('Failed to delete wheel:', error);
            }
          },
        },
      ]
    );
  };

  const createNewWheel = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    setQuestion('What should we do today?');
    setOptions(['Option 1', 'Option 2', 'Option 3']);
    setCurrentWheelId(null);
    setResult(null);
    setShowLoadModal(false);
  };

  const openSaveModal = () => {
    const existingWheel = savedWheels.find(w => w.id === currentWheelId);
    setSaveName(existingWheel?.name || question.substring(0, 30));
    setShowSaveModal(true);
  };

  const triggerConfetti = async () => {
    setShowConfetti(true);
    
    // Strong haptic on result
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    confettiAnims.forEach((anim, i) => {
      anim.translateY.setValue(-20);
      anim.translateX.setValue(0);
      anim.opacity.setValue(1);
      anim.rotate.setValue(0);

      const delay = Math.random() * 300;
      const xDirection = (Math.random() - 0.5) * 200;

      Animated.parallel([
        Animated.timing(anim.translateY, {
          toValue: 600,
          duration: 2000 + Math.random() * 1000,
          delay,
          useNativeDriver: true,
          easing: Easing.quad,
        }),
        Animated.timing(anim.translateX, {
          toValue: xDirection,
          duration: 2000 + Math.random() * 1000,
          delay,
          useNativeDriver: true,
        }),
        Animated.timing(anim.opacity, {
          toValue: 0,
          duration: 2500,
          delay,
          useNativeDriver: true,
        }),
        Animated.timing(anim.rotate, {
          toValue: 720,
          duration: 2000,
          delay,
          useNativeDriver: true,
        }),
      ]).start();
    });

    setTimeout(() => setShowConfetti(false), 3000);
  };

  const spinWheel = async () => {
    if (isSpinning || options.length < 2) return;

    // Initial spin haptic
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    setIsSpinning(true);
    setResult(null);
    resultScale.setValue(0);

    const spins = 5 + Math.random() * 5;
    const extraDegrees = Math.random() * 360;
    const totalRotation = currentRotation.current + (spins * 360) + extraDegrees;

    spinValue.setValue(currentRotation.current);
    
    // Haptic ticks during spin
    const tickInterval = setInterval(async () => {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 150);

    Animated.timing(spinValue, {
      toValue: totalRotation,
      duration: 4000,
      easing: Easing.bezier(0.17, 0.67, 0.12, 0.99),
      useNativeDriver: true,
    }).start(() => {
      clearInterval(tickInterval);
      currentRotation.current = totalRotation;

      const normalizedRotation = totalRotation % 360;
      const segmentAngle = 360 / options.length;
      const pointerAngle = (360 - normalizedRotation + 90) % 360;
      const selectedIndex = Math.floor(pointerAngle / segmentAngle) % options.length;

      setResult(options[selectedIndex]);
      setIsSpinning(false);
      triggerConfetti();

      Animated.spring(resultScale, {
        toValue: 1,
        friction: 4,
        tension: 100,
        useNativeDriver: true,
      }).start();
    });
  };

  const addOption = async () => {
    if (newOption.trim() && options.length < 12) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setOptions([...options, newOption.trim()]);
      setNewOption('');
    }
  };

  const removeOption = async (index: number) => {
    if (options.length > 2) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditValue(options[index]);
  };

  const saveEdit = () => {
    if (editValue.trim()) {
      const newOptions = [...options];
      newOptions[editingIndex!] = editValue.trim();
      setOptions(newOptions);
    }
    setEditingIndex(null);
    setEditValue('');
  };

  const startEditingQuestion = () => {
    setQuestionEdit(question);
    setIsEditingQuestion(true);
  };

  const saveQuestion = () => {
    if (questionEdit.trim()) {
      setQuestion(questionEdit.trim());
    }
    setIsEditingQuestion(false);
  };

  const getSegmentPath = (index: number, total: number) => {
    const angle = 360 / total;
    const startAngle = index * angle - 90;
    const endAngle = startAngle + angle;
    const radius = WHEEL_SIZE / 2 - 10;
    const centerX = WHEEL_SIZE / 2;
    const centerY = WHEEL_SIZE / 2;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = centerX + radius * Math.cos(startRad);
    const y1 = centerY + radius * Math.sin(startRad);
    const x2 = centerX + radius * Math.cos(endRad);
    const y2 = centerY + radius * Math.sin(endRad);

    const largeArc = angle > 180 ? 1 : 0;

    return `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  const getTextPosition = (index: number, total: number) => {
    const angle = 360 / total;
    const midAngle = index * angle + angle / 2 - 90;
    const radius = WHEEL_SIZE / 2 - 55;
    const centerX = WHEEL_SIZE / 2;
    const centerY = WHEEL_SIZE / 2;

    const rad = (midAngle * Math.PI) / 180;

    return {
      x: centerX + radius * Math.cos(rad),
      y: centerY + radius * Math.sin(rad),
      rotation: midAngle + 90
    };
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 20) }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Confetti */}
          {showConfetti && (
            <View style={styles.confettiContainer} pointerEvents="none">
              {confettiAnims.map((anim, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.confetti,
                    {
                      left: `${(i / 30) * 100}%`,
                      backgroundColor: COLORS[i % COLORS.length],
                      borderRadius: i % 2 === 0 ? 5 : 2,
                      transform: [
                        { translateY: anim.translateY },
                        { translateX: anim.translateX },
                        {
                          rotate: anim.rotate.interpolate({
                            inputRange: [0, 720],
                            outputRange: ['0deg', '720deg'],
                          }),
                        },
                      ],
                      opacity: anim.opacity,
                    },
                  ]}
                />
              ))}
            </View>
          )}

          {/* Header / Question */}
          <View style={styles.header}>
            {isEditingQuestion ? (
              <View style={styles.questionEditContainer}>
                <TextInput
                  value={questionEdit}
                  onChangeText={setQuestionEdit}
                  onSubmitEditing={saveQuestion}
                  style={styles.questionInput}
                  autoFocus
                  placeholderTextColor="rgba(255,255,255,0.5)"
                />
                <TouchableOpacity onPress={saveQuestion} style={styles.checkButton}>
                  <Text style={styles.checkButtonText}>✓</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={startEditingQuestion}>
                <Text style={styles.questionText}>{question}</Text>
              </TouchableOpacity>
            )}
            <Text style={styles.hintText}>Tap question to edit</Text>
          </View>

          {/* Wheel Container */}
          <View style={[styles.wheelContainer, { width: WHEEL_SIZE, height: WHEEL_SIZE }]}>
            {/* Pointer */}
            <View style={styles.pointerContainer}>
              <Svg width={40} height={50} viewBox="0 0 40 50">
                <Polygon
                  points="20,50 0,0 40,0"
                  fill="#FFE66D"
                  stroke="#FF6B6B"
                  strokeWidth="3"
                />
              </Svg>
            </View>

            {/* Wheel */}
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <Svg width={WHEEL_SIZE} height={WHEEL_SIZE} viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}>
                {/* Outer ring */}
                <Circle
                  cx={WHEEL_SIZE / 2}
                  cy={WHEEL_SIZE / 2}
                  r={WHEEL_SIZE / 2 - 2}
                  fill="none"
                  stroke="#FFE66D"
                  strokeWidth="4"
                />

                {/* Segments */}
                {options.map((option, index) => {
                  const textPos = getTextPosition(index, options.length);
                  const truncatedText = option.length > 10 ? option.substring(0, 8) + '..' : option;

                  return (
                    <G key={index}>
                      <Path
                        d={getSegmentPath(index, options.length)}
                        fill={COLORS[index % COLORS.length]}
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="2"
                      />
                      <SvgText
                        x={textPos.x}
                        y={textPos.y}
                        rotation={textPos.rotation}
                        origin={`${textPos.x}, ${textPos.y}`}
                        textAnchor="middle"
                        alignmentBaseline="middle"
                        fill="white"
                        fontSize={options.length > 8 ? 9 : 11}
                        fontWeight="600"
                      >
                        {truncatedText}
                      </SvgText>
                    </G>
                  );
                })}

                {/* Center circle */}
                <Circle cx={WHEEL_SIZE / 2} cy={WHEEL_SIZE / 2} r={20} fill="#1a1a2e" stroke="#FFE66D" strokeWidth="3" />
                <Circle cx={WHEEL_SIZE / 2} cy={WHEEL_SIZE / 2} r={12} fill="#FF6B6B" />
              </Svg>
            </Animated.View>
          </View>

          {/* Spin Button */}
          <Animated.View style={{ transform: [{ scale: buttonBounce }] }}>
            <TouchableOpacity
              onPress={spinWheel}
              disabled={isSpinning || options.length < 2}
              style={[
                styles.spinButton,
                (isSpinning || options.length < 2) && styles.spinButtonDisabled,
              ]}
              activeOpacity={0.8}
            >
              <Text style={styles.spinButtonText}>
                {isSpinning ? '🎰 SPINNING...' : '🎯 SPIN!'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Result Display */}
          {result && (
            <Animated.View
              style={[
                styles.resultContainer,
                { transform: [{ scale: resultScale }] },
              ]}
            >
              <Text style={styles.resultLabel}>🎉 Result 🎉</Text>
              <Text style={styles.resultText}>{result}</Text>
            </Animated.View>
          )}

          {/* Options Editor */}
          <View style={styles.optionsContainer}>
            <Text style={styles.optionsTitle}>⚙️ Options ({options.length}/12)</Text>

            {/* Add new option */}
            <View style={styles.addOptionRow}>
              <TextInput
                value={newOption}
                onChangeText={setNewOption}
                onSubmitEditing={addOption}
                placeholder="Add new option..."
                placeholderTextColor="rgba(255,255,255,0.4)"
                style={styles.addOptionInput}
              />
              <TouchableOpacity
                onPress={addOption}
                disabled={!newOption.trim() || options.length >= 12}
                style={[
                  styles.addButton,
                  (!newOption.trim() || options.length >= 12) && styles.addButtonDisabled,
                ]}
              >
                <Text style={styles.addButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Options list */}
            <View style={styles.optionsList}>
              {options.map((option, index) => (
                <View key={index} style={styles.optionItem}>
                  <View style={[styles.colorDot, { backgroundColor: COLORS[index % COLORS.length] }]} />

                  {editingIndex === index ? (
                    <TextInput
                      value={editValue}
                      onChangeText={setEditValue}
                      onSubmitEditing={saveEdit}
                      onBlur={saveEdit}
                      style={styles.editInput}
                      autoFocus
                    />
                  ) : (
                    <>
                      <TouchableOpacity onPress={() => startEditing(index)} style={styles.optionTextContainer}>
                        <Text style={styles.optionText}>{option}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => removeOption(index)}
                        disabled={options.length <= 2}
                        style={styles.removeButton}
                      >
                        <Text
                          style={[
                            styles.removeButtonText,
                            options.length <= 2 && styles.removeButtonDisabled,
                          ]}
                        >
                          ×
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              ))}
            </View>

            {options.length < 2 && (
              <Text style={styles.warningText}>Add at least 2 options to spin!</Text>
            )}
          </View>

          {/* Footer hint */}
          <Text style={styles.footerHint}>
            Tap any option to edit • Minimum 2, maximum 12 options
          </Text>

          {/* Save/Load Buttons */}
          <View style={styles.saveLoadContainer}>
            <TouchableOpacity
              onPress={() => setShowLoadModal(true)}
              style={styles.secondaryButton}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>📂 My Wheels</Text>
              {savedWheels.length > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{savedWheels.length}</Text>
                </View>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={openSaveModal}
              style={styles.primaryButton}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>
                {currentWheelId ? '💾 Update' : '💾 Save'}
              </Text>
            </TouchableOpacity>
          </View>

          {currentWheelId && (
            <Text style={styles.currentWheelHint}>
              Editing: {savedWheels.find(w => w.id === currentWheelId)?.name || 'Unnamed'}
            </Text>
          )}
        </ScrollView>

        {/* Save Modal */}
        <Modal
          visible={showSaveModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowSaveModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>💾 Save Wheel</Text>
              
              <TextInput
                value={saveName}
                onChangeText={setSaveName}
                placeholder="Enter wheel name..."
                placeholderTextColor="rgba(255,255,255,0.4)"
                style={styles.modalInput}
                autoFocus
                maxLength={50}
              />
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  onPress={() => setShowSaveModal(false)}
                  style={styles.modalCancelButton}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={saveCurrentWheel}
                  style={styles.modalSaveButton}
                >
                  <Text style={styles.modalSaveText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Load Modal */}
        <Modal
          visible={showLoadModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowLoadModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, styles.loadModalContent]}>
              <Text style={styles.modalTitle}>📂 My Wheels</Text>
              
              {savedWheels.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>No saved wheels yet!</Text>
                  <Text style={styles.emptyStateSubtext}>
                    Create a wheel and tap Save to store it here.
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={savedWheels}
                  keyExtractor={(item) => item.id}
                  style={styles.wheelsList}
                  showsVerticalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <View style={[
                      styles.savedWheelItem,
                      currentWheelId === item.id && styles.savedWheelItemActive
                    ]}>
                      <TouchableOpacity
                        onPress={() => loadWheel(item)}
                        style={styles.savedWheelInfo}
                      >
                        <Text style={styles.savedWheelName}>{item.name}</Text>
                        <Text style={styles.savedWheelMeta}>
                          {item.options.length} options • {item.question.substring(0, 25)}...
                        </Text>
                      </TouchableOpacity>
                      
                      <TouchableOpacity
                        onPress={() => deleteWheel(item.id)}
                        style={styles.deleteButton}
                      >
                        <Text style={styles.deleteButtonText}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                />
              )}
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  onPress={createNewWheel}
                  style={styles.newWheelButton}
                >
                  <Text style={styles.newWheelText}>✨ New Wheel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={() => setShowLoadModal(false)}
                  style={styles.modalCancelButton}
                >
                  <Text style={styles.modalCancelText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  confetti: {
    position: 'absolute',
    width: 10,
    height: 10,
    top: -20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  questionEditContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  questionInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: '#4ECDC4',
    borderRadius: 12,
    padding: 12,
    color: 'white',
    fontSize: 18,
    lineHeight: 24,
    minWidth: 200,
    maxWidth: 280,
  },
  checkButton: {
    backgroundColor: '#4ECDC4',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkButtonText: {
    color: 'white',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: 'bold',
  },
  questionText: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: 'bold',
    color: '#FFE66D',
    textAlign: 'center',
    textShadowColor: '#FF6B6B',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  hintText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  wheelContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  pointerContainer: {
    position: 'absolute',
    top: -15,
    zIndex: 10,
  },
  spinButton: {
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 50,
    backgroundColor: '#FF6B6B',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
    marginBottom: 20,
  },
  spinButtonDisabled: {
    backgroundColor: '#666',
    shadowOpacity: 0,
  },
  spinButtonText: {
    color: 'white',
    fontSize: 24,
    lineHeight: 32,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  resultContainer: {
    backgroundColor: 'rgba(78, 205, 196, 0.2)',
    borderWidth: 3,
    borderColor: '#4ECDC4',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
    maxWidth: 320,
  },
  resultLabel: {
    color: '#4ECDC4',
    fontSize: 14,
    lineHeight: 20,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 8,
  },
  resultText: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: 'bold',
    color: '#FFE66D',
    textAlign: 'center',
  },
  optionsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionsTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: 'bold',
    color: '#4ECDC4',
    marginBottom: 15,
    letterSpacing: 1,
  },
  addOptionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 15,
  },
  addOptionInput: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 12,
    color: 'white',
    fontSize: 14,
    lineHeight: 20,
  },
  addButton: {
    backgroundColor: '#4ECDC4',
    borderRadius: 12,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#666',
  },
  addButtonText: {
    color: 'white',
    fontSize: 24,
    lineHeight: 32,
    fontWeight: 'bold',
  },
  optionsList: {
    gap: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionText: {
    color: 'white',
    fontSize: 14,
    lineHeight: 20,
  },
  editInput: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: '#4ECDC4',
    borderRadius: 8,
    padding: 6,
    color: 'white',
    fontSize: 14,
    lineHeight: 20,
  },
  removeButton: {
    padding: 4,
  },
  removeButtonText: {
    color: '#FF6B6B',
    fontSize: 24,
    lineHeight: 32,
    fontWeight: 'bold',
  },
  removeButtonDisabled: {
    color: '#666',
  },
  warningText: {
    color: '#FF6B6B',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 10,
  },
  footerHint: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 20,
  },
  saveLoadContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: 10,
    width: '100%',
    maxWidth: 360,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 8,
  },
  secondaryButtonText: {
    color: 'white',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  },
  primaryButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4ECDC4',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: 'bold',
  },
  badge: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: 'white',
    fontSize: 11,
    lineHeight: 16,
    fontWeight: 'bold',
  },
  currentWheelHint: {
    color: '#4ECDC4',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  loadModalContent: {
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: 'bold',
    color: '#FFE66D',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 14,
    color: 'white',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingVertical: 14,
  },
  modalCancelText: {
    color: 'white',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  },
  modalSaveButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4ECDC4',
    borderRadius: 12,
    paddingVertical: 14,
  },
  modalSaveText: {
    color: 'white',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyStateText: {
    color: 'white',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  wheelsList: {
    maxHeight: 300,
    marginBottom: 16,
  },
  savedWheelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  savedWheelItemActive: {
    borderColor: '#4ECDC4',
    backgroundColor: 'rgba(78, 205, 196, 0.15)',
  },
  savedWheelInfo: {
    flex: 1,
  },
  savedWheelName: {
    color: 'white',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    marginBottom: 4,
  },
  savedWheelMeta: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    lineHeight: 18,
  },
  deleteButton: {
    padding: 8,
  },
  deleteButtonText: {
    fontSize: 18,
    lineHeight: 24,
  },
  newWheelButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    paddingVertical: 14,
  },
  newWheelText: {
    color: 'white',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: 'bold',
  },
});
