import React, {useState, useEffect, useRef} from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  Footprints,
  Zap,
  Wallet,
  Coins,
  Play,
  Square,
  TrendingUp,
  User,
  Activity,
} from 'lucide-react-native';
import {accelerometer, setUpdateIntervalForType, SensorTypes} from 'react-native-sensors';
import {Colors, Spacing, Typography} from './src/theme';

const {width} = Dimensions.get('window');

// Pedometer-like sensitivity threshold
const MOVEMENT_THRESHOLD = 3.5; 

const App = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [steps, setSteps] = useState(0);
  const [tokens, setTokens] = useState(0);
  const [distance, setDistance] = useState(0);
  const [calories, setCalories] = useState(0);
  const [restMagnitude, setRestMagnitude] = useState(0);
  const [currentMagnitude, setCurrentMagnitude] = useState(0);
  const [isCalibrated, setIsCalibrated] = useState(false);

  const lastMagnitudeRef = useRef(0);
  const lastStepTimeRef = useRef(0);
  const calibrationSamples = useRef<number[]>([]);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const subscriptionRef = useRef<any>(null);

  const [currentDelta, setCurrentDelta] = useState(0);

  useEffect(() => {
    setUpdateIntervalForType(SensorTypes.accelerometer, 100); // 10Hz

    if (isRunning) {
      subscriptionRef.current = accelerometer.subscribe(({x, y, z}) => {
        const magnitude = Math.sqrt(x * x + y * y + z * z);
        setCurrentMagnitude(magnitude);
        
        // Initialize on first reading
        if (lastMagnitudeRef.current === 0) {
          lastMagnitudeRef.current = magnitude;
          setRestMagnitude(magnitude);
          return;
        }

        const delta = Math.abs(magnitude - lastMagnitudeRef.current);
        setCurrentDelta(delta);
        const now = Date.now();
        
        // Threshold: 4.5 (Safe for rest, sensitive for motion)
        // Debounce: 400ms (Max 2.5 steps per second)
        if (delta > 4.5 && (now - lastStepTimeRef.current) > 400) {
          setSteps(prev => prev + 1);
          setTokens(prev => prev + 0.000125);
          setDistance(prev => prev + 0.00075);
          setCalories(prev => prev + 0.045);
          lastStepTimeRef.current = now;

          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.2,
              duration: 100,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 100,
              useNativeDriver: true,
            }),
          ]).start();
        }
        lastMagnitudeRef.current = magnitude;
      });
    } else {
      lastMagnitudeRef.current = 0;
      setCurrentDelta(0);
    }

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
    };
  }, [isRunning, pulseAnim]);

  const toggleRunning = () => {
    setIsRunning(!isRunning);
  };

  const formatTokens = (val: number) => val.toFixed(6);
  const formatDistance = (val: number) => val.toFixed(2);
  const formatCalories = (val: number) => Math.floor(val);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <LinearGradient
        colors={[Colors.background, '#1E1B4B']}
        style={styles.gradientBackground}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.userInfo}>
              <View style={styles.avatarContainer}>
                <User color={Colors.white} size={20} />
              </View>
              <View>
                <Text style={styles.welcomeText}>V2 CALIBRATED • {isCalibrated ? 'ACTIVE' : 'CALIBRATING...'}</Text>
                <Text style={styles.userName}>CryptoRunner</Text>
              </View>
            </View>
            <View style={styles.debugInfo}>
              <Text style={styles.debugText}>Sensor: {currentMagnitude.toFixed(2)}</Text>
              <Text style={styles.debugText}>Delta: {currentDelta.toFixed(2)} / 4.5</Text>
            </View>
          </View>

          {/* Wallet Card */}
          <LinearGradient
            colors={[Colors.solanaPurple, '#4C1D95']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.walletCard}
          >
            <View style={styles.walletHeader}>
              <Text style={styles.cardTitle}>SOLANA BALANCE</Text>
              <Coins color={Colors.solanaGreen} size={24} />
            </View>
            <Text style={styles.balanceText}>{formatTokens(tokens)} SOL</Text>
            <View style={styles.walletFooter}>
              <Text style={styles.addressText}>4xR7...9v2k (Simulation)</Text>
              <View style={styles.networkBadge}>
                <View style={styles.dot} />
                <Text style={styles.networkText}>Devnet</Text>
              </View>
            </View>
          </LinearGradient>

          {/* Main Counter Display */}
          <View style={styles.counterSection}>
            <Animated.View style={[styles.outerCircle, {transform: [{scale: pulseAnim}]}]}>
              <LinearGradient
                colors={[isRunning ? Colors.solanaGreen : Colors.border, Colors.primary]}
                style={styles.innerCircle}
              >
                <Footprints color={Colors.white} size={48} style={styles.counterIcon} />
                <Text style={styles.stepCount}>{steps}</Text>
                <Text style={styles.stepLabel}>STEPS</Text>
              </LinearGradient>
            </Animated.View>
          </View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <TrendingUp color={Colors.secondary} size={24} />
              <Text style={styles.statValue}>{formatDistance(distance)}</Text>
              <Text style={styles.statLabel}>Distance (km)</Text>
            </View>
            <View style={styles.statCard}>
              <Zap color={Colors.accent} size={24} />
              <Text style={styles.statValue}>{formatCalories(calories)}</Text>
              <Text style={styles.statLabel}>Calories</Text>
            </View>
          </View>

          {/* Action Button */}
          <View style={styles.actionArea}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={toggleRunning}
              style={[
                styles.mainButton,
                {backgroundColor: isRunning ? Colors.accent : Colors.solanaGreen},
              ]}
            >
              <LinearGradient
                colors={isRunning ? [Colors.accent, '#991B1B'] : [Colors.solanaGreen, '#065F46']}
                style={styles.buttonGradient}
              >
                {isRunning ? (
                  <>
                    <Square color={Colors.white} size={28} fill={Colors.white} />
                    <Text style={styles.buttonText}>STOP RUNNING</Text>
                  </>
                ) : (
                  <>
                    <Play color={Colors.white} size={28} fill={Colors.white} />
                    <Text style={styles.buttonText}>START RUNNING</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <Text style={styles.simulationDisclaimer}>
            * This is a UI demo simulating Solana rewards based on physical activity.
          </Text>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  gradientBackground: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  welcomeText: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  userName: {
    ...Typography.body,
    fontWeight: 'bold',
    color: Colors.text,
  },
  debugInfo: {
    alignItems: 'flex-end',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 8,
    borderRadius: 12,
  },
  debugText: {
    color: Colors.solanaGreen,
    fontSize: 10,
    fontFamily: 'monospace',
  },
  walletButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 241, 149, 0.1)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(20, 241, 149, 0.2)',
  },
  walletText: {
    color: Colors.solanaGreen,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  walletCard: {
    borderRadius: 24,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    elevation: 8,
    shadowColor: Colors.solanaPurple,
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  cardTitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  balanceText: {
    color: Colors.white,
    fontSize: 36,
    fontWeight: 'bold',
    marginVertical: Spacing.xs,
  },
  walletFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  addressText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
  networkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.solanaGreen,
    marginRight: 6,
  },
  networkText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  counterSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.xl,
  },
  outerCircle: {
    width: width * 0.65,
    height: width * 0.65,
    borderRadius: width * 0.325,
    padding: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: '100%',
    height: '100%',
    borderRadius: width * 0.3,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 20,
    shadowColor: Colors.primary,
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  counterIcon: {
    marginBottom: Spacing.xs,
  },
  stepCount: {
    color: Colors.white,
    fontSize: 56,
    fontWeight: 'bold',
  },
  stepLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  statCard: {
    width: (width - Spacing.lg * 3) / 2,
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: Spacing.sm,
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 14,
    marginTop: 2,
  },
  actionArea: {
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  mainButton: {
    width: '100%',
    height: 70,
    borderRadius: 35,
    overflow: 'hidden',
    elevation: 10,
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  buttonGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: Spacing.md,
    letterSpacing: 1,
  },
  simulationDisclaimer: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: Spacing.xl,
  },
});

export default App;
