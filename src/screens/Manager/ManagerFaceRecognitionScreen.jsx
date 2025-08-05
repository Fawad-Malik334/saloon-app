import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  Camera,
  useCameraDevices,
  useCameraPermission,
} from 'react-native-vision-camera';
import { useFaceDetector } from 'react-native-vision-camera-face-detector';
import { runOnJS, useSharedValue } from 'react-native-reanimated';
import { useIsFocused } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

const ManagerFaceRecognitionScreen = ({ navigation }) => {
  const { hasPermission, requestPermission } = useCameraPermission();
  const isScreenFocused = useIsFocused();
  const devices = useCameraDevices();
  const cameraRef = useRef(null);

  const [isFrontCamera, setIsFrontCamera] = useState(true);
  const [device, setDevice] = useState(null);
  const [recognitionProgress, setRecognitionProgress] = useState(0);
  const [isRecognized, setIsRecognized] = useState(false);
  const [isFaceCentered, setIsFaceCentered] = useState(false);

  const recognitionCounter = useSharedValue(0);
  const MAX_RECOGNITION_COUNT = 10;

  const handleFaceRecognized = useCallback(() => {
    if (!isRecognized) {
      console.log("SUCCESS: Face recognized! Navigating to ManagerHomeScreen.");
      setIsRecognized(true);
      navigation.navigate('ManagerHomeScreen');
    }
  }, [navigation, isRecognized]);

  // Make sure to wrap this hook call in a conditional check for the worklet!
  const frameProcessor = useFaceDetector((detectedFaces) => {
    'worklet';
    console.log(`[Diagnostic Log] Detected ${detectedFaces.length} faces.`);

    const hasOneFace = detectedFaces.length === 1;

    let isCentered = false;
    if (hasOneFace) {
      const face = detectedFaces[0];
      const faceGrid = {
        width: width * 0.7 * 0.7,
        height: height * 0.5 * 0.7,
        left: width * 0.7 * 0.15,
        top: height * 0.5 * 0.15,
      };

      isCentered =
        face.bounds.x > faceGrid.left &&
        face.bounds.x + face.bounds.width < faceGrid.left + faceGrid.width &&
        face.bounds.y > faceGrid.top &&
        face.bounds.y + face.bounds.height < faceGrid.top + faceGrid.height;
    }
    
    runOnJS(setIsFaceCentered)(hasOneFace);

    if (hasOneFace) {
      recognitionCounter.value += 1;
    } else {
      recognitionCounter.value = 0;
    }

    const currentProgress = Math.min((recognitionCounter.value / MAX_RECOGNITION_COUNT) * 100, 100);
    runOnJS(setRecognitionProgress)(currentProgress);

    if (recognitionCounter.value >= MAX_RECOGNITION_COUNT) {
      runOnJS(handleFaceRecognized)();
    }
  });


  const toggleCamera = () => {
    if (devices.find(d => d.position === 'front') && devices.find(d => d.position === 'back')) {
      setIsFrontCamera(prev => !prev);
    } else {
      Alert.alert('Camera Not Available', 'The other camera is not available on this device.');
    }
  };

  useEffect(() => {
    const setup = async () => {
      if (hasPermission === false) {
        const granted = await requestPermission();
        if (!granted) {
          Alert.alert(
            "Permission Required",
            "Camera access is required. Please enable it in your device settings.",
            [{ text: "Open Settings", onPress: () => Linking.openSettings() }]
          );
          return;
        }
      }

      const selectedDevice = isFrontCamera
        ? devices.find(d => d.position === 'front')
        : devices.find(d => d.position === 'back');

      if (selectedDevice) {
        setDevice(selectedDevice);
      } else {
        setDevice(null);
      }
    };

    if (hasPermission !== null && devices.length > 0) {
      setup();
    } else if (hasPermission !== null && devices.length === 0) {
      setDevice(null);
      Alert.alert('Error', 'No camera devices found on this device.');
    }
  }, [hasPermission, requestPermission, devices, isFrontCamera]);
  
  useEffect(() => {
    if (!isScreenFocused) {
      setRecognitionProgress(0);
      setIsRecognized(false);
      recognitionCounter.value = 0;
    }
  }, [isScreenFocused]);


  const boundingBoxColor = isRecognized ? '#00FF00' : isFaceCentered ? '#DDAD25' : '#FF0000';
  const progressMessage = isRecognized ? "Face Recognized! Navigating..." :
    recognitionProgress > 0 ? `Recognizing... ${Math.floor(recognitionProgress)}%` :
      isFaceCentered ? "Hold still to complete recognition" :
      "Please show your face to the camera.";


  // CORRECTED: This check should be simple and not rely on the frameProcessor
  const isCameraReady = hasPermission && device != null;
  const isActive = isScreenFocused && isCameraReady && !isRecognized;

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient colors={['#1F1F22', '#2D2D31']} style={styles.gradient}>
          <View style={styles.content}>
            <Text style={styles.title}>Camera Permission Required</Text>
            <Text style={styles.subtitle}>Please grant camera permission to use the camera.</Text>
            <TouchableOpacity onPress={requestPermission} activeOpacity={0.8} style={styles.button}>
              <Text style={styles.buttonText}>Grant Permission</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  if (!isCameraReady) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient colors={['#1F1F22', '#2D2D31']} style={styles.gradient}>
          <View style={styles.content}>
            <ActivityIndicator size="large" color="#DDAD25" />
            <Text style={styles.loadingText}>Initializing camera...</Text>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1F1F22', '#2D2D31']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <View style={styles.cameraContainer}>
            {frameProcessor ? (
              <>
                <Camera
                  ref={cameraRef}
                  style={styles.camera}
                  device={device}
                  isActive={isActive}
                  photo={true}
                  frameProcessor={frameProcessor}
                  frameProcessorFps={5}
                />
                <View style={[styles.faceGrid, { borderColor: boundingBoxColor }]} />
              </>
            ) : (
              <View style={styles.cameraPlaceholder}>
                <ActivityIndicator size="large" color="#DDAD25" />
                <Text style={styles.placeholderText}>Camera not ready</Text>
              </View>
            )}
          </View>

          <Text style={styles.progressText}>
            {progressMessage}
          </Text>

          <TouchableOpacity
            onPress={toggleCamera}
            activeOpacity={0.8}
            style={styles.switchCameraButton}
            disabled={isRecognized}
          >
            <Text style={styles.switchButtonText}>
              {isFrontCamera ? 'Switch to Back Camera' : 'Switch to Front Camera'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
            style={styles.cancelButton}
            disabled={isRecognized}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

export default ManagerFaceRecognitionScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1F1F22',
  },
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  content: {
    alignItems: 'center',
    width: '100%',
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#AFAFAF',
    marginBottom: 30,
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#AFAFAF',
    marginTop: 10,
    textAlign: 'center',
  },
  cameraContainer: {
    width: width * 0.7,
    height: height * 0.5,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 30,
    position: 'relative',
    backgroundColor: '#000',
  },
  camera: {
    ...StyleSheet.absoluteFillObject,
  },
  cameraPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#AFAFAF',
    marginTop: 10,
  },
  faceGrid: {
    position: 'absolute',
    top: '15%',
    left: '15%',
    width: '70%',
    height: '70%',
    borderWidth: 2,
    borderColor: '#DDAD25',
    borderRadius: 10,
    zIndex: 1,
  },
  progressText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#C19D3F',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 48,
    marginBottom: 15,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginTop: 20,
  },
  cancelButtonText: {
    color: '#AFAFAF',
    fontSize: 14,
  },
  switchCameraButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginTop: 10,
  },
  switchButtonText: {
    color: '#DDAD25',
    fontSize: 14,
    fontWeight: '600',
  },
});