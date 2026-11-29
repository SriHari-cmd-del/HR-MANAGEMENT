/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable no-shadow */

import React, { useState, useEffect } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  View,
  StyleSheet,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OtpInput } from 'react-native-otp-entry';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import colors from '../colors/colors';
import { IP } from '../Common/Common';

const VerifyOtp = () => {
  const [OTP, setOTP] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [localIpAddress, setLocalIpAddress] = useState('');
  const [captchaOTP, setCaptchaOTP] = useState('');
  const navigation = useNavigation();
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
  const [isErrorModalVisible, setIsErrorModalVisible] = useState(false);
  const [redirectTo, setRedirectTo] = useState('MainScreen');
  const [role, setRole] = useState('');
  const SuccessAlert = ({ isVisible, onClose }) => {
  const navigation = useNavigation();

  const handleClose = () => {
    onClose();
    navigation.replace(redirectTo);
  };

  return (
    <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={handleClose}>
      <View style={styles.modalBakcground}>
        <View style={styles.modalContainer}>
          <Image source={require('../Image/circle.png')} style={styles.tickImage} />
          <Text style={styles.succesMessage}>Login successful!</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Text style={styles.buttonText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
  };


  const ErrorAlert = ({isVisible,onClose}) => (
    <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBakcground}>
        <View style={styles.modalContainer}>
          <Image source={require('../Image/multiply.png')} style={styles.tickImage}/>
          <Text style={styles.errorMessage}>Failed to process response</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.buttonText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  useEffect(() => {
    const fetchData = async () => {
      const number = await AsyncStorage.getItem('mobileNumber');
      const serverIP = await AsyncStorage.getItem('serverIP');
      const storedOTP = await AsyncStorage.getItem('captchaOTP');
      const storedRole = await AsyncStorage.getItem('role');

      setMobileNumber(number || '');
      setLocalIpAddress(serverIP || '');
      setCaptchaOTP(storedOTP || '');
      setRole(storedRole || 'EndUser');
    };
    fetchData();
  }, []);
 
  const verifyOTP = async () => {
    if (!IP) {
      Alert.alert('Error', 'Server IP not found. Please restart the app.');
      return;
    }

    const API_URL = `${IP}/verify-otphr`;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobileNumber: mobileNumber, otp: OTP, role }),
      });

      const responseText = await response.text();
      console.log('🔍 Raw API Response:', responseText);

      try {
        const data = JSON.parse(responseText);


        const userRole = data.role || data.user?.UserRole || 'EndUser';
        const targetScreen = userRole === 'SuperAdmin' ? 'AdminDashboard' : 'MainScreen';
        setRedirectTo(targetScreen);

        const details = {
          EmpNo: data?.EmpNo || data?.user?.EmpNo,
          FirstName: data?.FirstName || data?.user?.FirstName,
          CompCode: data?.CompCode || data?.user?.CompCode,
          LocCode: data?.LocCode || data?.user?.LocCode,
          EmployeeMobile: data?.EmployeeMobile || data?.user?.EmployeeMobile,
          IsActive: data?.IsActive || data?.user?.IsActive,
          MachineID: data?.MachineID || data?.user?.MachineID,
          UserRole: userRole,
          MachineID_Encrypt: data?.MachineID_Encrypt || data?.user?.MachineID_Encrypt,
          Photo_Path: data?.Photo_Path || data?.user?.Photo_Path,
          role: userRole,
        };

        await AsyncStorage.setItem('UserDetails', JSON.stringify(details));
        // console.error('❌  details:', details);

        await AsyncStorage.removeItem('captchaOTP');
        setIsSuccessModalVisible(true);

      } catch (jsonError) {
        console.error('❌ JSON Parsing Error:', jsonError);
        setIsErrorModalVisible(true);
      }
    } catch (error) {
      console.error('❌ Network Error:', error);
      Alert.alert('Error', 'Network error. Please try again.');
    }
  };



  return (
    <SafeAreaView style={styles.safearea}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.behavior}>
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled">
            <View style={styles.container}>
              <Image
                source={require('../Image/Login-Screen.png')}
                style={styles.profileImage}
              />
              <Text style={styles.title}>HR Management</Text>
              <Text style={styles.heading}>Verify Phone Number</Text>
              <Text style={styles.headingtwo}>
                Enter the 6-digit captcha received on your mobile
              </Text>
              <View style={styles.captchaBox}>
                <Text style={styles.captchaText}>{captchaOTP || 'Loading...'}</Text>
              </View>
              <View style={styles.containertwo}>
                <OtpInput
                  numberOfDigits={6}
                  focusColor="green"
                  autoFocus={false}
                  disabled={false}
                  type="numeric"
                  value={OTP}
                  focusStickBlinkingDuration={500}
                  onTextChange={(text) => setOTP(text)}
                  theme={{
                    containerStyle: styles.containertwo,
                    pinCodeContainerStyle: styles.pinCodeContainer,
                    pinCodeTextStyle: styles.pinCodeText,
                    focusStickStyle: styles.focusStick,
                    focusedPinCodeContainerStyle: styles.activePinCodeContainer,
                    placeholderTextStyle: styles.placeholderText,
                    filledPinCodeContainerStyle: styles.filledPinCodeContainer,
                    disabledPinCodeContainerStyle: styles.disabledPinCodeContainer,
                  }}
                />
              </View>
              <View style={styles.bottom}>
                <TouchableOpacity style={styles.verifyButton}  onPress={verifyOTP}>
                  <Text style={styles.verifyText}>Verify</Text>
                </TouchableOpacity>
                <SuccessAlert isVisible={isSuccessModalVisible} onClose={() => setIsSuccessModalVisible(false)} redirectTo={redirectTo}/>
                <ErrorAlert isVisible={isErrorModalVisible} onClose={() => setIsErrorModalVisible(false)}/>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safearea: {flex: 1,backgroundColor:'#f8f0fa'},
  behavior: {flex: 1},
  scrollContainer: {flexGrow: 1,justifyContent: 'center'},container: {flex: 1,alignItems: 'center',justifyContent: 'center',paddingHorizontal: 20},
  profileImage: {width: 240,height: 200,borderRadius: 50,marginBottom: 20},
  title: {fontSize: 22,marginBottom: 30,color: colors.primary,fontWeight: 'bold'},
  heading: {fontSize: 20,fontWeight: 'bold',marginBottom: 5},
  headingtwo: {fontSize: 16,marginBottom: 20,textAlign: 'center',color: '#555'},
  containertwo: {width: '100%',alignItems: 'center',marginTop: 15},
  pinCodeContainer: {borderBottomWidth: 3,borderBottomColor:colors.primary,width: 40,height: 44},
  pinCodeText: {fontSize: 20,fontWeight: 'bold',color: colors.primary},
  focusStick: {backgroundColor: 'green'},
  activePinCodeContainer: {borderBottomColor: 'green'},
  filledPinCodeContainer: {borderBottomColor: '#2fc6d4'},
  disabledPinCodeContainer: {borderBottomColor: '#ccc'},
  placeholderText: {color: colors.primary},
  timerText: {fontSize: 14,color: '#555',marginTop: 10},
  resendButton: {marginTop: 10,padding: 10,borderRadius: 5},
  resendText: {fontSize: 16,fontWeight: 'bold',color: '#2fc6d4'},
  disabledButton: {opacity: 0.5},
  disabledText: {color: '#999'},
  verifyButton: {marginTop: 20,paddingVertical: 12,paddingHorizontal: 40,borderRadius: 5,alignItems: 'center',backgroundColor: colors.primary,justifyContent: 'center'},
  verifyText: {fontSize: 16,fontWeight: 'bold',color: '#fff'},
  captchaBox: {backgroundColor: '#fff',paddingVertical:8,paddingHorizontal: 30,borderRadius: 8,borderColor: colors.secondary,borderWidth: 1,alignSelf: 'center',marginBottom: 6},
  captchaText: {fontSize: 24,fontWeight: 'bold',color: colors.primary,textAlign: 'center',letterSpacing: 3},
   modalBakcground:{flex:1,justifyContent:'center',alignItems:'center' ,backgroundColor: 'rgba(0, 0, 0, 0.5)' },
    modalContainer:{width:300,padding:8,backgroundColor:'white' ,borderRadius:10,alignItems:'center'},
    tickImage:{width:45,height:45,marginBottom:15},
    succesMessage:{fontSize:16,fontWeight:'bold',color:'green',marginBottom:20},
    errorMessage:{fontSize:16,fontWeight:'bold',color:'red',marginBottom:20},
    closeButton:{paddingVertical:10,paddingHorizontal:24,backgroundColor: colors.primary,borderRadius: 8},
    buttonText:{color:'white',fontSize:16,fontWeight:'bold'},
});
export default VerifyOtp;
