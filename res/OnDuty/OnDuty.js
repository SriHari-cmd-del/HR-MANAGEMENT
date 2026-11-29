import React, { useState, useEffect, useCallback } from 'react';
import {StyleSheet, View, Text, TouchableOpacity, ScrollView, TextInput, ToastAndroid, Alert,Image,Modal} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import colors from '../colors/colors';
import { color } from 'react-native-elements/dist/helpers';
import { useNavigation } from '@react-navigation/native';
import { IP } from '../Common/Common';

const SuccessAlertWithImage = ({ isVisible, onClose }) => (
  <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalBackground}>
      <View style={styles.modalContainer}>
        <Image source={require('../Image/circle.png')} style={styles.tickImage} />
        <Text style={styles.successMessage}>On Duty applied successfully!</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const ErrorAlertWithImage = ({ isVisible, onClose }) => (
  <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalBackground}>
      <View style={styles.modalContainer}>
        <Image source={require('../Image/multiply.png')} style={styles.tickImage} />
        <Text style={styles.errorMessage}>Failed to apply Onduty!</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

export default function OnDuty() {
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
    const [fromTime, setFromTime] = useState(null);
    const [toTime, setToTime] = useState(null);
    const [description, setDescription] = useState('');
    const [showFromDatePicker, setShowFromDatePicker] = useState(false);
    const [showToDatePicker, setShowToDatePicker] = useState(false);
    const [showFromTimePicker, setShowFromTimePicker] = useState(false);
    const [showToTimePicker, setShowToTimePicker] = useState(false);
    const [localIpAddress, setLocalIpAddress] = useState('');
    const [userDetails, setUserDetails] = useState(null);
    const navigation = useNavigation();
    const [isSuccessModalVisible, setSuccessModalVisible] = useState(false);
    const [isErrorModalVisible, setErrorModalVisible] = useState(false);
    useEffect(() => {
        const fetchServerDetails = async () => {
            try {
                const serverDetails = await AsyncStorage.getItem('serverDetails');
                if (serverDetails) {
                    const parsedDetails = JSON.parse(serverDetails);
                    setLocalIpAddress(parsedDetails.localipaddress);
                }
            } catch (error) {
                console.error('Error fetching local IP:', error);
            }
        };
        fetchServerDetails();
    }, []);

    useEffect(() => {
        const fetchUserDetails = async () => {
            try {
                const storedUserDetails = await AsyncStorage.getItem('UserDetails');
                if (storedUserDetails) {
                    const parsedDetails = JSON.parse(storedUserDetails);
                    setUserDetails(parsedDetails);
                }
            } catch (error) {
                console.error('Error fetching user details:', error);
            }
        };
        fetchUserDetails();
    }, []);

    const showToast = (message) => {
        ToastAndroid.show(message, ToastAndroid.SHORT);
    };

    const formatDate = (date) => date ? date.toLocaleDateString('en-GB') : '';

    const formatTime = (time) => time ? time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }) : '';

    const handleDateChange = (event, selectedDate, setter, hidePicker) => {
        hidePicker(false);
        if (selectedDate) {setter(selectedDate);}
    };

    const handleSubmit = async () => {
        if (!IP) {
            Alert.alert('Error', 'Server IP not set. Please configure the server first.');
            return;
        }
        if (!fromDate || !toDate || !fromTime || !toTime) {
            Alert.alert('Error', 'Please select all dates and times.');
            return;
        }

        try {
            const fromDateTime = new Date(fromDate);
            fromDateTime.setHours(fromTime.getHours(), fromTime.getMinutes(), fromTime.getSeconds());

            const toDateTime = new Date(toDate);
            toDateTime.setHours(toTime.getHours(), toTime.getMinutes(), toTime.getSeconds());

            const totalDays = Math.ceil((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
            let totalHours = (toDateTime - fromDateTime) / (1000 * 60 * 60);
            if (totalHours < 0) {totalHours += 24;}
            totalHours = totalHours.toFixed(2);

            const API_URL = `${IP}/apply-ondutyhr`;

            const OnDutyData = {
                Ccode: userDetails?.CompCode,
                Lcode: userDetails?.LocCode,
                EmpNo: String(userDetails?.EmpNo),
                Name: userDetails?.FirstName,
                TotalHrs: totalHours.toString(),
                Days: String(totalDays),
                Status: '0',
                Reason: description.trim(),
                FromDate: formatDate(fromDate),
                ToDate: formatDate(toDate),
                FTime: formatTime(fromTime),
                TTime: formatTime(toTime),
            };

            console.log('Sending Data:', JSON.stringify(OnDutyData, null, 2));

            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(OnDutyData),
            });

            const data = await response.json();
            if (response.ok) {
                setSuccessModalVisible(true);
                setTimeout(() => {
                setSuccessModalVisible(false);
                navigation.goBack();
                }, 2000);
            } else {
                if (data.message === 'On Duty record already exists for the given dates') {
                    showToast('On Duty already applied for selected dates');
                } else {
                    setErrorModalVisible(true);
                }
            }
        } catch (error) {
            Alert.alert('Error', 'An error occurred. Please try again.');
            console.error('Submission Error:', error);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.toolbar}>
                <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
                    <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
                </TouchableOpacity>
                <Text style={styles.toolbarTitle}>Apply OnDuty</Text>
            </View>
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <View style={styles.boxes}>
                    <View style={[styles.box, { flex: 1 }]}>
                        <Text style={styles.text}>From Date</Text>
                        <TouchableOpacity style={styles.inputContain}  onPress={() => setShowFromDatePicker(true)}>
                            <TextInput style={styles.dob} placeholder="Select From Date" placeholderTextColor="black" value={formatDate(fromDate)} editable={false} />
                            <Image source={require('../Image/HR-calender.png')} style={styles.calendar} />
                        </TouchableOpacity>
                        {showFromDatePicker && (
                            <DateTimePicker value={fromDate || new Date()} mode="date" display="default" onChange={(e, d) => handleDateChange(e, d, setFromDate, setShowFromDatePicker)} />
                        )}
                    </View>

                    <View style={[styles.box, { flex: 1 }]}>
                        <Text style={styles.text}>To Date</Text>
                        <TouchableOpacity style={styles.inputContain}  onPress={() => setShowToDatePicker(true)}>
                            <TextInput style={styles.dob} placeholder="Select To Date" placeholderTextColor="black" value={formatDate(toDate)} editable={false} />
                            <Image source={require('../Image/HR-calender.png')} style={styles.calendar} />
                        </TouchableOpacity>
                        {showToDatePicker && (
                            <DateTimePicker value={toDate || new Date()} mode="date" display="default" onChange={(e, d) => handleDateChange(e, d, setToDate, setShowToDatePicker)} />
                        )}
                    </View>
                </View>

                <View style={styles.boxes}>
                    <View style={[styles.box, { flex: 1 }]}>
                        <Text style={styles.text}>From Time</Text>
                        <TouchableOpacity onPress={() => setShowFromTimePicker(true)}style={styles.inputContain}>
                            <TextInput style={styles.input} placeholder="Select From Time" placeholderTextColor="black" value={formatTime(fromTime)} editable={false} />
                            <Image source={require('../Image/HR-Clock-3.png')} style={styles.clockImage} />
                        </TouchableOpacity>
                        {showFromTimePicker && (
                            <DateTimePicker value={fromTime || new Date()} mode="time" display="default" onChange={(e, d) => handleDateChange(e, d, setFromTime, setShowFromTimePicker)} />
                        )}
                    </View>

                    <View style={[styles.box, { flex: 1 }]}>
                        <Text style={styles.text}>To Time</Text>
                        <TouchableOpacity onPress={() => setShowToTimePicker(true)} style={styles.inputContain}>
                            <TextInput style={styles.input} placeholder="Select To Time" placeholderTextColor="black" value={formatTime(toTime)} editable={false} />
                            <Image source={require('../Image/HR-Clock-3.png')} style={styles.clockImage} />
                        </TouchableOpacity>
                        {showToTimePicker && (
                            <DateTimePicker value={toTime || new Date()} mode="time" display="default" onChange={(e, d) => handleDateChange(e, d, setToTime, setShowToTimePicker)} />
                        )}
                    </View>
                </View>
                <View style={styles.descriptionContent}>
                    <Text style={styles.descriptionText}>Description</Text>
                    <TextInput
                        style={styles.descriptionInput}
                        value={description}
                        onChangeText={(text) => setDescription(text)}
                        multiline
                    />
                </View>
                <View style={styles.bottom}>
                    <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                        <Text style={styles.buttonText}>Submit</Text>
                    </TouchableOpacity>
                    <SuccessAlertWithImage
                        isVisible={isSuccessModalVisible}
                        onClose={() => setSuccessModalVisible(false)}
                    />
                    <ErrorAlertWithImage
                        isVisible={isErrorModalVisible}
                        onClose={() => setErrorModalVisible(false)}
                    />
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor:'#ffff'},
    scrollContainer: { flex: 1, padding: 10 },
    boxes: { flexDirection: 'row' },
    boxess:{flexDirection: 'row',marginTop: 10},
    box: { marginRight: 10 },
    text:{marginTop:10,color:colors.primary},
    backIcon: { width: 10, height: 18, marginLeft: 13,marginRight:14},
    clockImage: { width: 24, height: 20, marginRight: 6, marginTop: 10 },
    toolbar: { flexDirection: 'row', backgroundColor: colors.primary, height: 60, alignItems: 'center' },
    toolbarTitle: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    inputContain: { flexDirection: 'row', borderWidth: 1, borderColor: '#2E0C7D', borderRadius: 5, width: '100%', justifyContent: 'space-between', marginTop: 10 },
    calendar: { width: 24, height: 20, marginRight: 6, marginTop: 10 },
    dob: { marginLeft: 6,color:'black'},
    input:{color:'black'},
    descriptionContent:{marginTop:10,color:colors.primary},
    descriptionText:{color:colors.primary},
    descriptionInput: { borderWidth: 1, borderColor: '#2E0C7D', borderRadius: 5,marginTop:10,height:100},
    bottom:{position:'absolute',bottom:3,right:0,left:0,paddingHorizontal:4},
    buttonText:{fontWeight:'bold',color:'white',fontSize:16},
    button: {backgroundColor: colors.primary,padding: 12,borderRadius: 8,alignItems: 'center',width: '100%'},
    modalBackground: {flex: 1,justifyContent: 'center',alignItems: 'center',backgroundColor: 'rgba(0, 0, 0, 0.5)'},
    modalContainer: {width: 300,padding: 8,backgroundColor: 'white',borderRadius: 10,alignItems: 'center'},
    tickImage: {width: 45,height: 45,marginBottom: 15},
    successMessage: {fontSize: 16,fontWeight: 'bold',color: 'green',marginBottom: 20},
    errorMessage: {fontSize: 16,fontWeight: 'bold',color: 'red',marginBottom: 20},
    closeButton: {paddingVertical: 10,paddingHorizontal:24,backgroundColor: colors.primary,borderRadius: 8},
});
