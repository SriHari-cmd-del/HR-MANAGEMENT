import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert,ImageBackground } from 'react-native';

const RegisterScreen = () =>{
    const[companyname,setCompanyName] = useState('');
    const[companyaddress,setcompanyaddress] = useState('');
    const[companymobilenumber,setCompanyMobileNuber] = useState('');
    const[companygstno,setCompanyGstNumber] = useState('');
    const[contactname,setContactName] = useState('');
    const[contactnumber,setContactNumber] = useState('');
const handleLogin = () => {
    Alert.alert('Login Successful!', 'Welcome back!');
};

    return(
        <View style={styles.container}>
            <Text style={styles.title}>Register</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter Your Company Name"
                value={companyname}
                onChangeText={setCompanyName}
                keyboardType="email-address"
                autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Enter Your Company Address"
              value={companyaddress}
              onChangeText={setcompanyaddress}
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Enter Your Company Gst Number"
              value={companygstno}
              onChangeText={setCompanyGstNumber}
              autoCapitalize="none"/>
            <TextInput
              style={styles.input}
              placeholder="Enter Mobile Number"
              value={companymobilenumber}
              onChangeText={setCompanyMobileNuber}
              autoCapitalize="none"/>
            <TextInput
              style={styles.input}
              placeholder="Enter Contact Name"
              value={contactname}
              onChangeText={setContactName}
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Enter Contact Number"
              onChangeText={setContactNumber}
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.button} onPress={handleLogin}>
                <Text style={styles.buttonText}>Login</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {flex: 1,justifyContent: 'center',alignItems: 'center',padding: 20},
    title: {fontSize: 32,fontWeight: 'bold',marginBottom: 20},
    input: {width: '100%',padding: 10,marginBottom: 15,borderWidth: 1,borderColor: '#ccc',borderRadius: 5,backgroundColor: '#fff'},
    button:{backgroundColor:'#677585',padding: 15,borderRadius: 5,width: '100%',alignItems: 'center'},
    buttonText: {color: '#334e6b',fontSize: 18,fontWeight: 'bold'},
});
export default RegisterScreen;
