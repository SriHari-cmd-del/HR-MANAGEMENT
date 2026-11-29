import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert,ImageBackground,ToastAndroid,Modal} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import NetInfo from '@react-native-community/netinfo';
import { Card } from 'react-native-elements';
import { Image } from 'react-native-elements';
import colors from '../colors/colors';


const SuccessAlert = ({ isVisible, onClose }) => {
  const navigation = useNavigation();

  const handleClose = () => {
    onClose();
    navigation.navigate('MobileLogin');
  };

  return (
    <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={handleClose}>
      <View style={styles.modalBakcground}>
        <View style={styles.modalContainer}>
          <Image source={require('../Image/circle.png')} style={styles.tickImage} />
          <Text style={styles.succesMessage}>Database update successful</Text>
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
        <Text style={styles.errorMessage}>Failed to connect to the database</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const ServerAccessScreen = () => {
  const navigation = useNavigation();
  const [localipaddress,setLocalIpAddress] = useState('');
  const [servername, SetServerName] = useState('');
  const [serverusername, setServerUserName] = useState('');
  const [serverpassword, setServerPassword] = useState('');
  const [serveripaddress, setServerIpAdress] = useState('');
  const [serverdatabasename, setServerDatabaseName] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
  const [isErrorModalVisible, setIsErrorModalVisible] = useState(false);
  useEffect(() => {
    NetInfo.fetch().then(state => {
      if (state.details && state.details.ipAddress) {
        setLocalIpAddress(state.details.ipAddress);
      }
    });
  }, []);

  const showToast = (message) => {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  };

  const handleconnect = async () => {
    if (!localipaddress){
      Alert.alert('Error', 'Server IP not set. Please configure the server first.');
      return false;
    }else if (!servername){
      showToast('Server name is required');
      return false;
    }else if (!serverusername){
      showToast('Server username is required');
      return false;
    }else if (!serverpassword){
      showToast('Server password is required');
      return false;
    }else if (!serverdatabasename){
      showToast('Server database name is required');
      return false;
    }else if (!serveripaddress){
      showToast('Server IP address is required');
      return false;
    }else {
      try {
        setLoading(true);
        const serverDetails = {localipaddress,servername, serverusername, serverpassword, serveripaddress, serverdatabasename };
        await AsyncStorage.setItem('serverDetails', JSON.stringify(serverDetails));
        // Alert.alert('Success', 'Server details saved successfully!');
        const response = await fetch(`http://${localipaddress}:5000/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json'},
        body: JSON.stringify(serverDetails),
      });

      if (!response.ok) {
        setIsErrorModalVisible(true);
        return;
      }
      const responseData = await response.json();
      setIsSuccessModalVisible(true);

    } catch (error) {
      setIsErrorModalVisible(true);
      console.error(error);
    } finally {
      setLoading(false);
    }
      return true;
    }
  };

  return (
    <ImageBackground style={styles.background} source={require('../Image/HR-Login.png')}>
      <View style={styles.container}>
        <View style={styles.serverAccess}>
          <Image source={require('../Image/Server-Access-Screen.png')} style={styles.serverAccessImage} />
        </View>
        <Card containerStyle={styles.Card}>
          <Text style={styles.Title}>Server Access</Text>
          <View style={styles.inputContainer}>
            <Image source={require('../Image/HR-Ip-address.png')} style={styles.Icon} />
            <TextInput
              style={styles.input}
              placeholderTextColor="black"
              placeholder="Enter Local Ip Address" value={localipaddress} onChangeText={setLocalIpAddress} autoCapitalize="none"
            />
          </View>
          <View style={styles.inputContainer}>
            <Image source={require('../Image/HR-Server-Name.png')} style={styles.Icon} />
            <TextInput
              style={styles.input}
              placeholderTextColor="black"
              placeholder="Enter Server Name" value={servername} onChangeText={SetServerName} autoCapitalize="none"  />
          </View>
          <View style={styles.inputContainer}>
            <Image style={styles.Icon} source={require('../Image/HR-Server-UserName.png')} />
            <TextInput
              style={styles.input}
              placeholderTextColor="black"
              placeholder="Enter Server User Name" value={serverusername} onChangeText={setServerUserName} autoCapitalize="none" />
          </View>
          <View style={styles.inputContainer}>
            <Image style={styles.Icon} source={require('../Image/HR-Server-Password.png')} />
            <TextInput
              style={styles.input}
              placeholderTextColor="black"
              placeholder="Enter Server Password" value={serverpassword} onChangeText={setServerPassword} autoCapitalize="none" />
          </View>
            <View style={styles.inputContainer}>
              <Image style={styles.Icon} source={require('../Image/HR-Database-Name.png')} />
              <TextInput
                style={styles.input}
                placeholderTextColor="black"
                placeholder="Enter Database Name" value={serverdatabasename} onChangeText={setServerDatabaseName} autoCapitalize="none" />
            </View>
            <View style={styles.inputContainer}>
              <Image style={styles.Icon} source={require('../Image/HR-Server-Ip-address.png')} />
              <TextInput
                style={styles.input}
                placeholderTextColor="black"
                placeholder="Enter Server IP Address" value={serveripaddress} onChangeText={setServerIpAdress} autoCapitalize="none" />
            </View>
            <View style={styles.bottom}>
               <TouchableOpacity style={styles.button} onPress={handleconnect} disabled={loading}>
                <Text style={styles.buttontxt}>{loading ? 'Connecting...' : 'Update Database'}</Text>
              </TouchableOpacity>
              <SuccessAlert isVisible={isSuccessModalVisible} onClose={() => setIsSuccessModalVisible(false)}/>
              <ErrorAlert isVisible={isErrorModalVisible} onClose={() => setIsErrorModalVisible(false)}/>
            </View>
        </Card>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1,alignItems: 'center',justifyContent: 'flex-end',backgroundColor:'#f8f0fa'},
  input: {width: '80%',height: 40,paddingLeft:6,color:'black'},
  inputContainer:{flexDirection:'row',alignItems:'center',borderWidth: 1,borderColor: colors.secondary,borderRadius: 14,paddingHorizontal: 10,marginBottom: 10},
  Icon: {width: 24,height:24,marginRight: 10,opacity: 1},
  Card: {width: '100%',borderTopLeftRadius:40,borderTopRightRadius:40,padding: 15,elevation: 5,shadowColor: '#000',shadowOffset: { width: 0, height: 2 },shadowOpacity: 0.2,shadowRadius: 5},
  serverAccessImage:{width:260,height:200},
  background: {flex: 1,resizeMode: 'cover',backgroundColor: '#DCDCDC'},
  buttontxt: {color: '#fff',fontSize: 16,textAlign: 'center',fontWeight: 'bold'},
  button: {height: 44,width: '100%',paddingHorizontal: 24,paddingVertical: 12,borderRadius: 6,backgroundColor: colors.primary},
  Title: {fontSize: 18,fontWeight: 'bold',marginBottom: 10,color: colors.primary,textAlign: 'center'},
  modalBakcground:{flex:1,justifyContent:'center',alignItems:'center' ,backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  modalContainer:{width:300,padding:8,backgroundColor:'white' ,borderRadius:10,alignItems:'center'},
  tickImage:{width:45,height:45,marginBottom:15},
  succesMessage:{fontSize:16,fontWeight:'bold',color:'green',marginBottom:20},
  errorMessage:{fontSize:16,fontWeight:'bold',color:'red',marginBottom:20},
  closeButton:{paddingVertical:10,paddingHorizontal:24,backgroundColor: colors.primary,borderRadius: 8},
  buttonText:{color:'white',fontSize:16,fontWeight:'bold'},
});
export default ServerAccessScreen;
