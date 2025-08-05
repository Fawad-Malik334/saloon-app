// src/screens/admin/FaceRecognitionScreen.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  Easing,
  Platform,
  Modal,
  Linking, // For opening app settings
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Camera, useCameraDevices, useFrameProcessor } from 'react-native-vision-camera';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const { width, height } = Dimensions.get('window');

const FaceRecognitionScreen = ({ route, navigation }) => {
  const { employee } = route.params;

  const [status, setStatus] = useState('Initializing camera...');
  const [hasCameraPermission, setHasCameraPermission] = useState(null);
  const [isRecognitionActive, setIsRecognitionActive] = useState(false);
  const [capturedFaceUri, setCapturedFaceUri] = useState(null);

  // State for custom alert modal
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertAction, setAlertAction] = useState(null); // Function to execute on OK

  const cameraRef = useRef(null); // Reference to the VisionCamera component
  const progressAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  // Get camera devices
  const devices = useCameraDevices();
  const device = devices.front; // Use the front camera for face recognition

  // Function to show custom alert modal
  const showCustomAlert = (message, action = null) => {
    setAlertMessage(message);
    setAlertAction(() => action); // Store the action function
    setShowAlertModal(true);
  };

  // Function to hide custom alert modal
  const hideCustomAlert = () => {
    setShowAlertModal(false);
    setAlertMessage('');
    if (alertAction) {
      alertAction(); // Execute the stored action if any
      setAlertAction(null); // Clear the action
    }
  };

  useEffect(() => {
    // Request camera permissions when the component mounts
    requestCameraPermission();

    // Reset animation and state
    setStatus('Initializing camera...');
    progressAnim.setValue(0);
    opacityAnim.setValue(0);
    scaleAnim.setValue(0.8);

    Animated.parallel([
      Animated.timing(opacityAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, tension: 40, useNativeDriver: true }),
    ]).start();

    return () => {
      // Any cleanup for ongoing recognition or camera resources
      setIsRecognitionActive(false);
    };
  }, []);

  // Function to request camera permissions
  const requestCameraPermission = useCallback(async () => {
    let permissionStatus;
    if (Platform.OS === 'ios') {
      permissionStatus = await request(PERMISSIONS.IOS.CAMERA);
    } else if (Platform.OS === 'android') {
      permissionStatus = await request(PERMISSIONS.ANDROID.CAMERA);
    } else {
      // For web, VisionCamera is not applicable.
      // This example focuses on native mobile.
      setHasCameraPermission(false); // VisionCamera won't work on web
      setStatus('This feature is not available on web.');
      return;
    }

    if (permissionStatus === RESULTS.GRANTED) {
      setHasCameraPermission(true);
      setStatus('Camera ready. Please align your face.');
      // Start recognition process once permission is granted and device is available
      if (device) {
        setIsRecognitionActive(true);
        startFaceRecognitionProcess();
      }
    } else {
      setHasCameraPermission(false);
      setStatus('Camera permission denied.');
      showCustomAlert(
        'Camera permission is required for face recognition. Please enable it in your app settings.',
        () => {
          // Action to open app settings if permission is denied
          if (Platform.OS === 'ios' || Platform.OS === 'android') {
            Linking.openSettings();
          }
          navigation.goBack(); // Go back after user is prompted to open settings
        }
      );
    }
  }, [device, navigation]); // Add device and navigation to dependencies

  // This function simulates the face recognition process
  // In a real application, this would involve:
  // 1. Using a frame processor (see commented out useFrameProcessor below) to get frames.
  // 2. Sending frames to a face detection/recognition model.
  // 3. Analyzing the frames for a face.
  // 4. If a face is detected and recognized (e.g., matching a known face or registering a new one).
  const startFaceRecognitionProcess = async () => {
    if (!isRecognitionActive) return; // Ensure recognition is meant to be active

    setStatus('Scanning for face...');

    // Simulate progress for 3 seconds
    Animated.timing(progressAnim, {
      toValue: 100,
      duration: 3000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start(async () => {
      const success = Math.random() > 0.1; // 90% chance of success for demonstration

      if (success) {
        setStatus('Face Recognized! Saving data...');
        // In a real scenario, you would capture the image here
        if (cameraRef.current) {
          try {
            // Use takePhoto for react-native-vision-camera
            const photo = await cameraRef.current.takePhoto({
              qualityPrioritization: 'quality',
              flash: 'off',
              skipMetadata: true,
            });
            const uri = `file://${photo.path}`; // VisionCamera returns a path, convert to URI

            setCapturedFaceUri(uri);
            console.log('Captured image URI:', uri);

            navigation.navigate('EmployeeList', {
              newEmployee: {
                ...employee,
                faceRecognized: true,
                faceImageUri: uri,
              },
            });
          } catch (error) {
            console.error('Failed to take photo:', error);
            setStatus('Recognition failed: Could not capture image.');
            showCustomAlert('Failed to capture face image. Please try again.');
          }
        } else {
          // Fallback if cameraRef is not available
          navigation.navigate('EmployeeList', {
            newEmployee: {
              ...employee,
              faceRecognized: true,
              faceImageUri: null,
            },
          });
        }
      } else {
        setStatus('Recognition Failed. Please try again.');
        showCustomAlert('Could not recognize face. Please try again.');
        // Optionally, restart the recognition process after a delay
        // setTimeout(() => startFaceRecognitionProcess(), 2000);
      }
    });
  };

  // --- REAL FACE DETECTION/RECOGNITION INTEGRATION (Conceptual) ---
  // You would typically use a Frame Processor for real-time face detection.
  // You'd need to install a separate library like react-native-vision-camera-plugin-face-detector
  // or use a custom native module/TensorFlow Lite for this.
  //
  // const frameProcessor = useFrameProcessor((frame) => {
  //   'worklet'; // This is required for VisionCamera Frame Processors
  //   // Example: Call a face detection function from a plugin
  //   // const faces = detectFaces(frame);
  //   // if (faces.length > 0 && !isRecognitionActive.value) { // Use .value for shared values
  //   //   // Logic to trigger recognition when a face is detected
  //   //   // You'd need to use React Native Reanimated's SharedValue for state updates from worklets
  //   //   // runOnJS(setIsRecognitionActive)(true);
  //   //   // runOnJS(startFaceRecognitionProcess)();
  //   // }
  // }, []);
  // -----------------------------------------------------------------

  // Render logic based on camera permission status and device availability
  if (hasCameraPermission === null || device === undefined) {
    return (
      <View style={styles.centeredView}>
        <Text style={styles.statusText}>Requesting camera permission or finding camera device...</Text>
      </View>
    );
  }
  if (hasCameraPermission === false) {
    return (
      <View style={styles.centeredView}>
        <Text style={styles.statusText}>No access to camera. Please enable it in settings.</Text>
        <TouchableOpacity style={styles.cancelRecognitionButton} onPress={requestCameraPermission}>
          <Text style={styles.cancelRecognitionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelRecognitionButton} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelRecognitionButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }
  if (device === null) {
    return (
      <View style={styles.centeredView}>
        <Text style={styles.statusText}>No front camera device found.</Text>
        <TouchableOpacity style={styles.cancelRecognitionButton} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelRecognitionButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.centeredView}>
      <Animated.View style={[styles.modalView, { opacity: opacityAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Face Recognition</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
            <Ionicons name="close-circle-outline" size={width * 0.02} color="#A9A9A9" />
          </TouchableOpacity>
        </View>

        <View style={styles.cameraContainer}>
          {/* Render the VisionCamera component here */}
          <Camera
            ref={cameraRef}
            style={StyleSheet.absoluteFillObject}
            device={device} // Assign the front camera device
            isActive={true} // Camera should be active when this screen is focused
            photo={true} // Enable photo capture
            // frameProcessor={frameProcessor} // Uncomment and implement for real-time processing
            // frameProcessorFps={1} // Process 1 frame per second (adjust as needed)
          />
          {/* Overlay for face outline */}
          <View style={styles.faceOutline}>
            <Ionicons
              name="scan-circle-outline"
              size={width * 0.15}
              color="#A98C27"
              style={styles.scanIcon}
            />
          </View>
        </View>

        <Text style={styles.statusText}>{status}</Text>

        <View style={styles.progressBarBackground}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
          <Text style={styles.progressText}>
            {progressAnim.__getValue().toFixed(0)}%
          </Text>
        </View>

        <TouchableOpacity style={styles.cancelRecognitionButton} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelRecognitionButtonText}>Cancel</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Custom Alert Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showAlertModal}
        onRequestClose={hideCustomAlert}
      >
        <View style={styles.alertCenteredView}>
          <View style={styles.alertModalView}>
            <Text style={styles.alertModalText}>{alertMessage}</Text>
            <TouchableOpacity
              style={styles.alertCloseButton}
              onPress={hideCustomAlert}
            >
              <Text style={styles.alertCloseButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  modalView: {
    width: '90%',
    maxWidth: 600,
    backgroundColor: '#1F1F1F',
    borderRadius: 15,
    padding: width * 0.03,
    alignItems: 'center',
    elevation: 15,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: height * 0.02,
  },
  modalTitle: {
    fontSize: width * 0.025,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    padding: width * 0.008,
  },
  cameraContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    borderRadius: 10,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.02,
    position: 'relative',
  },
  faceOutline: {
    position: 'absolute',
    width: '80%',
    height: '80%',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#A98C27',
    justifyContent: 'center',
    alignItems: 'center',
    borderStyle: 'dashed',
  },
  scanIcon: {
    position: 'absolute',
    opacity: 0.7,
  },
  statusText: {
    fontSize: width * 0.018,
    color: '#fff',
    marginBottom: height * 0.015,
    fontWeight: '600',
  },
  progressBarBackground: {
    width: '80%',
    height: height * 0.015,
    backgroundColor: '#2A2D32',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: height * 0.02,
    justifyContent: 'center',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#A98C27',
    borderRadius: 5,
  },
  progressText: {
    position: 'absolute',
    width: '100%',
    textAlign: 'center',
    color: '#fff',
    fontSize: width * 0.012,
    fontWeight: 'bold',
  },
  cancelRecognitionButton: {
    backgroundColor: '#2A2D32',
    borderRadius: 10,
    paddingVertical: height * 0.015,
    paddingHorizontal: width * 0.03,
    width: '80%',
    alignItems: 'center',
    marginTop: height * 0.01,
  },
  cancelRecognitionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: width * 0.018,
  },
  // Styles for custom alert modal
  alertCenteredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  alertModalView: {
    margin: 20,
    backgroundColor: '#1F1F1F',
    borderRadius: 10,
    padding: 35,
    alignItems: 'center',
    elevation: 5,
  },
  alertModalText: {
    marginBottom: 15,
    textAlign: 'center',
    color: '#fff',
    fontSize: width * 0.02,
  },
  alertCloseButton: {
    backgroundColor: '#A98C27',
    borderRadius: 5,
    padding: 10,
    elevation: 2,
  },
  alertCloseButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default FaceRecognitionScreen;
