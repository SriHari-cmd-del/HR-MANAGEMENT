import React, { useEffect, useState } from 'react';
import {TextInput,TouchableOpacity,View,Modal,StyleSheet,Text,KeyboardAvoidingView,Platform,Alert,TouchableWithoutFeedback,Keyboard,Image,ImageBackground} from 'react-native';
import { Card } from 'react-native-elements';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import colors from '../colors/colors';
import { IP } from '../Common/Common';
const SuccessAlert = ({ isVisible, onClose,message }) => {
  const navigation = useNavigation();

  const handleClose = () => {
    onClose();
    navigation.navigate('verifyotp');
  };

  return (
    <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={handleClose}>
      <View style={styles.modalBakcground}>
        <View style={styles.modalContainer}>
          <Image source={require('../Image/circle.png')} style={styles.tickImage} />
          <Text style={styles.succesMessage}>{message || 'OTP sent successfully!'}</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Text style={styles.buttonText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const ErrorAlert = ({isVisible,onClose,message}) => (
  <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalBakcground}>
      <View style={styles.modalContainer}>
        <Image source={require('../Image/multiply.png')} style={styles.tickImage}/>
        <Text style={styles.errorMessage}>{message || 'Login failed'}</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.buttonTexts}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);
const MobileLogin = () => {
    const [MobileNumber, setMobileNumber] = useState('');
    const [localipaddress, setLocalIpAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const navigation = useNavigation();
    const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
    const [isErrorModalVisible, setIsErrorModalVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    useEffect(() => {
        const fetchServerDetails = async () => {
            try {
                const serverDetails = await AsyncStorage.getItem('serverDetails');
                if (serverDetails) {
                    const parsedDetails = JSON.parse(serverDetails);
                    setLocalIpAddress(parsedDetails.localipaddress);
                    console.log('Fetched Local IP Address:', parsedDetails.localipaddress);
                } else {
                    console.log('No local IP found in AsyncStorage');
                }
            } catch (error) {
                console.error('Error fetching local IP:', error);
            }
        };
        fetchServerDetails();
    }, []);


    const handleconnect = async () => {
        Keyboard.dismiss();
        if (!IP) {
          Alert.alert('Error', 'Server IP not set. Please configure the server first.');
          return;
        }
        if (MobileNumber.trim().length !== 10) {
          Alert.alert('Error', 'Please enter a valid 10-digit mobile number.');
          return;
        }

        const API_URL = `${IP}/loginhr`;

        try {
          setLoading(true);
          const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mobileNumber: MobileNumber }),
          });

          const data = await response.json();
          if (!response.ok) {throw new Error(data.message || 'Server error.');}

          if (data.message === 'OTP sent successfully!') {
            const generatedOTP = data.otp || Math.floor(100000 + Math.random() * 900000).toString();
            const role = data.role || 'EndUser';

            await AsyncStorage.setItem('mobileNumber', MobileNumber);
            await AsyncStorage.setItem('serverIP', localipaddress);
            await AsyncStorage.setItem('captchaOTP', generatedOTP);
            await AsyncStorage.setItem('role', role);

            setAlertMessage(data.message);
            setIsSuccessModalVisible(true);
          } else {
            setAlertMessage(data.message || 'Login failed.');
            setIsErrorModalVisible(true);
          }
        } catch (error) {
          setAlertMessage(error.message || 'Something went wrong.');
          setIsErrorModalVisible(true);
        } finally {
          setLoading(false);
        }
      };
    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <ImageBackground source={require('../Image/HR-Splash-Screen.png')} style={styles.backgroundImage}>
                <View style={styles.container}>
                    <View style={styles.serverAccess}>
                        <Image source={require('../Image/Otp-Screen.png')} style={styles.serverAccessImage} />
                    </View>
                    <Card containerStyle={styles.card}>
                        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.innerView}>
                            <Text style={styles.title}>Mobile Login</Text>
                            <View style={styles.inputContainer}>
                                <Image style={styles.Icon} source={require('../Image/HR-Mobile-Number.png')} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter Mobile Number"
                                    value={MobileNumber}
                                    onChangeText={setMobileNumber}
                                    keyboardType="numeric"
                                    placeholderTextColor="black"
                                    maxLength={10}
                                    autoCapitalize="none"
                                />
                            </View>
                            <Text style={styles.ipText}>
                                IP: {localipaddress || 'Not Set'}
                            </Text>
                            <TouchableOpacity
                                style={[styles.button, loading && { backgroundColor: '#ccc' }]}
                                onPress={handleconnect}
                                disabled={loading}>
                                <Text style={styles.buttonText}>{loading ? 'Please Wait...' : 'NEXT'}</Text>
                            </TouchableOpacity>
                            <SuccessAlert isVisible={isSuccessModalVisible} onClose={() => setIsSuccessModalVisible(false)}/>
                            <ErrorAlert isVisible={isErrorModalVisible} onClose={() => setIsErrorModalVisible(false)}/>
                        </KeyboardAvoidingView>
                    </Card>
                </View>
            </ImageBackground>
        </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1,justifyContent:'center', alignItems: 'center',backgroundColor:'#f8f0fa' },
    card: { width: '100%',paddingTop:50, borderTopLeftRadius: 40, borderTopRightRadius: 40, elevation: 5, backgroundColor: '#fff', position: 'absolute', bottom: 0, padding: 20 },
    title: { fontSize: 18, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: colors.primary, textTransform: 'uppercase' },
    input: {width: '90%',height: 40,color:'grey'},
    innerView: { width: '100%', alignItems: 'center' },
    ipText: { fontSize: 16, marginVertical: 10, color: '#fff' },
    button: { backgroundColor: colors.primary, padding: 12, borderRadius: 6, width: '100%', alignItems: 'center' },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', textTransform: 'uppercase' },
    inputContainer:{flexDirection:'row',alignItems:'center',borderWidth: 1,borderColor: colors.primary,borderRadius: 14,paddingHorizontal: 10,marginBottom: 10},
    Icon: {width: 20,height:20,marginRight: 10},
    backgroundImage: { flex:1,resizeMode: 'cover'},
    serverAccessImage:{width:300,height:300},
    serverAccess:{marginBottom:240},
     modalBakcground:{flex:1,justifyContent:'center',alignItems:'center' ,backgroundColor: 'rgba(0, 0, 0, 0.5)' },
      modalContainer:{width:300,padding:8,backgroundColor:'white' ,borderRadius:10,alignItems:'center'},
      tickImage:{width:45,height:45,marginBottom:15},
      succesMessage:{fontSize:16,fontWeight:'bold',color:'green',marginBottom:20},
      errorMessage:{fontSize:16,fontWeight:'bold',color:'red',marginBottom:20},
      closeButton:{paddingVertical:10,paddingHorizontal:24,backgroundColor: colors.primary,borderRadius: 8},
      buttonTexts:{color:'white',fontSize:16,fontWeight:'bold'},
});
export default MobileLogin;
