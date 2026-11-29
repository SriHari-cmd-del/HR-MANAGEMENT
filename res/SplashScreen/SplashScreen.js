/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Image } from 'react-native-elements';
import { View, Text, ImageBackground, StyleSheet, SafeAreaView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';

const SplashScreen = () => {
  const navigation = useNavigation();
  const [localipaddress, setLocalIpAddress] = useState('');

  useEffect(() => {
    const fetchServerDetails = async () => {
      try {
        const serverDetails = await AsyncStorage.getItem('serverDetails');
        console.log('All keys:', await AsyncStorage.getAllKeys());
        if (serverDetails) {
          const parsedDetails = JSON.parse(serverDetails);
          setLocalIpAddress(parsedDetails.localipaddress);
          console.log('Fetched Local IP Address:', parsedDetails.localipaddress);
        } else {
          console.log('No local IP found in AsyncStorage');
          navigation.replace('ServerAccess');
        }
      } catch (error) {
        console.error('Error fetching local IP:', error);
      }
    };
    fetchServerDetails();
  }, []);

  useEffect(() => {
    const checkFirstOpen = async () => {
      const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');
      const emp_id = await AsyncStorage.getItem('emp_id');

      setTimeout(async () => {
        if (!localipaddress) {
          Alert.alert('Error', 'Server IP not set. Please configure the server first.');
          navigation.replace('ServerAccess'); 
          return;
        }

        if (isLoggedIn === 'true' && emp_id) {
          try {
            const response = await axios.post(`http://${localipaddress}:5000/api/active-users-check`, {
              emp_id: emp_id,
            });

            if (response.data.status) {
              const lockDate = response.data.lock_date;

              if (lockDate === 'Yes') {
                navigation.replace('MobileLogin');
              } else {
                navigation.replace('MainScreen');
              }
            } else {
              Alert.alert('Error', 'Employee not found');
              navigation.replace('MobileLogin');
            }
          } catch (error) {
            console.error('API Error:', error);
            Alert.alert('Error', 'Server error');
            navigation.replace('MobileLogin');
          }
        } else {
          navigation.replace('MobileLogin');
        }
      }, 2000); 
    };

    if (localipaddress) {
      checkFirstOpen(); 
    }
  }, [localipaddress]);



  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require('../Image/HR-Splash-Screen.png')}
        style={styles.image}
        resizeMode="cover">
        <View style={styles.footer}>
          <Text style={styles.footerText}>Developed by Scoto Systec</Text>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  image: {flex: 1,justifyContent: 'flex-end'},
  footer: {padding: 20},
  footerText: {color: 'white',textAlign: 'center',fontSize: 16},
});

export default SplashScreen;