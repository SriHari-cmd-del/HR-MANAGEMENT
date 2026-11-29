import React from 'react';
import {View, Text, ToastAndroid, Platform, Alert} from 'react-native';

export const Toastmessage = message => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert(message);
  }
};

export const IP = 'http://103.143.108.29:5012/api';

export const IPPP = 'http://192.168.0.79:5000/api';


export const IMAGEIP = 'http://10.188.4.183:5000';

export const IPP = 'http://10.188.4.183:5000/api/';

export const IPIMAGE = 'https://testing.scoto.in/';
