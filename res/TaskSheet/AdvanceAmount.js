import React, { useState,useEffect} from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView,Modal, TextInput, Platform,Alert} from 'react-native';
import { Card, Image } from 'react-native-elements';
import DateTimePicker from '@react-native-community/datetimepicker';
import colors from '../colors/colors';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IP } from '../Common/Common';


const SuccessAlertWithImage = ({ isVisible, onClose }) => (
  <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalBackground}>
      <View style={styles.modalContainer}>
        <Image source={require('../Image/circle.png')} style={styles.tickImage} />
        <Text style={styles.successMessage}>Advance submitted successfully!</Text>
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
        <Text style={styles.errorMessage}>Failed to submit Advance!</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

export default function AdvanceAmount() {
    const navigation = useNavigation();
    const [localipaddress, setLocalIpAddress] = useState('');
    const [userDetails, setUserDetails] = useState(null);
    const [fromDate,setFromDate] = useState('');
    const [toDate,setToDate] = useState('');
    const [showFromDatePicker, setShowFromDatePicker] = useState(false);
    const [showToDatePicker, setShowToDatePicker] = useState(false);
    const [isSuccessModalVisible, setSuccessModalVisible] = useState(false);
    const [isErrorModalVisible, setErrorModalVisible] = useState(false);

    const [taskData, setTaskData] = useState({
        projectName: '',
        taskDescription: '',
        startTime: '',
        endTime: '',
        date: '',
        amount: '',
        expenseType: '',
        attachments: [],
        status: 'In Progress',
    });

    const formatDate = (date) => {
        return date ? date.toLocaleDateString('en-GB') : '';
    };

    const formatDates = (date) => {
    if (!date) {return '';}
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const handleDateChange = (event, selectedDate, setter, hidePicker) => {
        hidePicker(false);
        if (selectedDate) {setter(selectedDate);}
    };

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
                console.log('Raw UserDetails from AsyncStorage:', storedUserDetails);
                if (storedUserDetails) {
                    const parsedDetails = JSON.parse(storedUserDetails);
                    setUserDetails(parsedDetails);
                    console.log('Parsed UserDetails:', parsedDetails);
                } else {
                    console.log('No user details found in AsyncStorage');
                }
            } catch (error) {
                console.error('Error fetching user details:', error);
            }
        };
        fetchUserDetails();
    }, []);

    const handleSubmit = async () => {
        if (!IP) {
            Alert.alert('Error', 'Server IP not set. Please configure the server first.');
            return;
        }
        const API_URL = `${IP}/apply-reimbursement`;

        const payload = {
            Ccode: userDetails?.CompCode,
            Lcode: userDetails?.LocCode,
            EmpNo: String(userDetails?.EmpNo),
            Name: userDetails?.FirstName,
            ClientName: taskData.projectName,
            Description: taskData.taskDescription,
            FromDate: formatDates(fromDate),
            ToDate: formatDates(toDate),
            AdvancePayment: parseFloat(taskData.Amount),
            UserName: userDetails?.FirstName || 'Unknown',
            ApprovedOn:null,
            ApprovedStatus: '0',
        };
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = { message: 'Success' };

            if (response.ok) {
            setSuccessModalVisible(true);
            setTimeout(() => {
                setSuccessModalVisible(false);
                navigation.goBack();
            }, 2000);
            } else {
            setErrorModalVisible(true);
            }
        } catch (error) {
            Alert.alert('Error', 'An error occurred. Please try again.');
            console.error(error);
        }
    };
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButto}>
                    <Image source={require('../Image/HR-Back-(W).png')} style={styles.backButton} />
                </TouchableOpacity>
                <Text style={styles.headerText}>Reimbursement </Text>
            </View>
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                <Card containerStyle={styles.formCard}>
                    <Text style={styles.cardTitle}>Details</Text>
                    <View style={styles.horizontalLine} />
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Client Name</Text>
                        <TextInput
                            style={styles.input}
                            value={taskData.projectName}
                            onChangeText={(text) => setTaskData({...taskData, projectName: text})}
                            placeholder="Enter client name"
                            placeholderTextColor="black"
                        />
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={taskData.taskDescription}
                            onChangeText={(text) => setTaskData({...taskData, taskDescription: text})}
                            placeholder="Describe your visit details"
                            placeholderTextColor="black"
                            multiline
                            numberOfLines={4}
                        />
                    </View>
                    <View style={styles.boxes}>
                        <View style={[styles.box, { flex: 1 }]}>
                            <Text style={styles.dateText}>From Date</Text>
                            <TouchableOpacity style={styles.inputContain} onPress={() => setShowFromDatePicker(true)}>
                                <TextInput style={styles.dob} placeholder="Select date" placeholderTextColor="black" value={formatDate(fromDate)} editable={false} />
                                <Image source={require('../Image/HR-calender.png')} style={styles.calendar} />
                            </TouchableOpacity>
                            {showFromDatePicker && (
                                <DateTimePicker value={fromDate || new Date()} mode="date" display="default" onChange={(e, d) => handleDateChange(e, d, setFromDate, setShowFromDatePicker)} />
                            )}
                        </View>
                        <View style={[styles.box, { flex: 1 }]}>
                            <Text style={styles.dateText}>To Date</Text>
                            <TouchableOpacity style={styles.inputContain} onPress={() => setShowToDatePicker(true)}>
                                <TextInput style={styles.dob} placeholder="Select date" placeholderTextColor="black" value={formatDate(toDate)} editable={false} />
                                <Image source={require('../Image/HR-calender.png')} style={styles.calendar} />
                            </TouchableOpacity>
                            {showToDatePicker && (
                                <DateTimePicker value={toDate || new Date()} mode="date" display="default" onChange={(e, d) => handleDateChange(e, d, setToDate, setShowToDatePicker)} />
                            )}
                        </View>
                    </View>
                    <View style={styles.inputContainer}>
                        <Text style={styles.labels}>Advance Payment</Text>
                        <TextInput
                            style={styles.input}
                            value={taskData.Amount}
                            onChangeText={(text) => setTaskData({...taskData, Amount: text})}
                            placeholder="Enter Payment Amount"
                            placeholderTextColor="black"
                            keyboardType="numeric"
                            autoCapitalize="none"
                        />
                    </View>
                </Card>
            </ScrollView>
            <View style={styles.bottom}>
                <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                    <Text style={styles.buttonText}>SUBMIT</Text>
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
        </View>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1},
    scroll:{flexGrow:1},
    backgroundImage: {flex: 1,width: '100%'},
    label:{color:'#2E0C7D',  fontWeight: 'bold',fontSize: 14,marginBottom: 5},
    bottom:{position:'absolute',bottom:3,left:0,right:0,paddingHorizontal:3},
    timeicon:{height:20,width:24},
    button: {backgroundColor:colors.primary,padding: 12,borderRadius: 8,alignItems: 'center',width: '100%'},
    header: {flexDirection: 'row',height:60,alignItems: 'center',backgroundColor:colors.primary},
    buttonText:{color:'white',fontSize:16,fontWeight:'bold'},
    headerText: {marginLeft: 10,fontSize: 16,fontWeight: 'bold',color: '#FFF'},
    backButton: {width: 10,height: 18,marginLeft: 13,marginRight: 10},
    formCard: {width: '90%',borderRadius: 10,elevation: 5,padding: 15,marginBottom:60},
    cardTitle: {fontSize: 18,color: colors.primary,marginBottom: 5,fontWeight: 'bold'},
    horizontalLine: {height: 2,backgroundColor: colors.primary,marginVertical: 8},
    inputContainer: {gap: 10},
    labels:{fontSize: 14,marginBottom: 5,marginTop: 10,color:'#2E0C7D',fontWeight: 'bold'},
    input: {borderWidth: 1,borderColor: colors.primary,borderRadius: 5,flexDirection:'row',justifyContent:'space-between',padding: 10,fontSize: 14},
    textArea: {height: 100,textAlignVertical: 'top'},
    timeContainer: {flexDirection: 'row',justifyContent: 'space-between',gap: 10},
    timeInput: {flex: 1},
    inputContain: {flexDirection: 'row',borderWidth: 1,borderColor: colors.primary,borderRadius: 5,width: '100%',justifyContent: 'space-between',marginTop: 10},
    calendar: {width: 24,height: 20,marginRight: 6,marginTop: 10},
    dob: {marginLeft: 6},
    boxes: {flexDirection: 'row'},
    boxess:{flexDirection: 'row',marginTop: 10},
    box: {marginRight: 10},
    dateText:{marginTop: 10,color:'#2E0C7D',  fontWeight: 'bold'},
    pickerContainer: {flexDirection: 'row',flexWrap: 'wrap',marginBottom: 15,gap: 10},
    expenseTypeButton: {paddingHorizontal: 15,paddingVertical: 8,borderRadius: 20,backgroundColor: '#f0f0f0',marginRight: 8,marginBottom: 8},
    selectedExpenseType: {backgroundColor: colors.primary},
    expenseTypeText: {color: '#333'},
    selectedExpenseTypeText: {color: '#fff'},
    submitButton: {backgroundColor: colors.primary,padding: 15,borderRadius: 8,alignItems: 'center',marginTop: 20},
    submitButtonText: {color: '#fff',fontSize: 16,fontWeight: 'bold'},
    modalBackground: {flex: 1,justifyContent: 'center',alignItems: 'center',backgroundColor: 'rgba(0, 0, 0, 0.5)'},
    modalContainer: {width: 300,padding: 8,backgroundColor: 'white',borderRadius: 10,alignItems: 'center'},
    tickImage: {width: 45,height: 45,marginBottom: 15},
    successMessage: {fontSize: 16,fontWeight: 'bold',color: 'green',marginBottom: 20},
    errorMessage: {fontSize: 16,fontWeight: 'bold',color: 'red',marginBottom: 20},
    closeButton: {paddingVertical: 10,paddingHorizontal:24,backgroundColor: colors.primary,borderRadius: 8},
});
