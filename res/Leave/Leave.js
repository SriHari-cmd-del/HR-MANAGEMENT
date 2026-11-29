/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert,Image,ToastAndroid,Modal } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import colors from '../colors/colors';
import { useNavigation } from '@react-navigation/native';
import { IP } from '../Common/Common';

const SuccessAlertWithImage = ({ isVisible, onClose }) => (
  <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalBackground}>
      <View style={styles.modalContainer}>
        <Image source={require('../Image/circle.png')} style={styles.tickImage} />
        <Text style={styles.successMessage}>Leave applied successfully!</Text>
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
        <Text style={styles.errorMessage}>Failed to apply Leave!</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

export default function LeaveApply() {
    const [value, setValue] = useState('');
    const [days, setDays] = useState('');
    const [showFromDatePicker, setShowFromDatePicker] = useState(false);
    const [showToDatePicker, setShowToDatePicker] = useState(false);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [leaveBalance, setLeaveBalance] = useState(null);
    const [localIpAddress, setLocalIpAddress] = useState('');
    const [description, setDescription] = useState('');
    const navigation = useNavigation();
    const [userDetails, setUserDetails] = useState(null);
    const [isSuccessModalVisible, setSuccessModalVisible] = useState(false);
    const [isErrorModalVisible, setErrorModalVisible] = useState(false);
    const data = [
    { label: 'Compensation Holiday', value: 'Compensation Holiday' },
    { label: 'Earned Leave', value: 'Earned Leave' },
    { label: 'Loss of Pay', value: 'Loss of Pay' },
    ];

    const dayOptions = [
        { label: 'Full Day', value: 'Full Day' },
        { label: 'First Half', value: 'First Half' },
        { label: 'Second Half', value: 'Second Half' },
    ];

    const getLOPType = (leaveType) => {
    switch (leaveType.toLowerCase()) {
        case 'casual leave':
        return 'Casual Leave';
        case 'earned leave':
        return 'Earned Leave';
        case 'Compensation Holiday':
        return 'Compensation Holiday';
        default:
        return 'Loss Of Pay';
    }
    };
   

        const calculateTotalDays = (startDate, endDate, dayType = 'Full Day') => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const oneDay = 24 * 60 * 60 * 1000;
        const diffDays = Math.round(Math.abs((end - start) / oneDay)) + 1;

        const normalizedType = dayType.trim().toLowerCase();
        if (normalizedType === 'first half' || normalizedType === 'second half') {
            return 0.5;
        }
        console.log('Normalized:', normalizedType);
        return diffDays;
        };

    // const totalDays = calculateTotalDays(fromDate, toDate);

    const formatDate = (date) => date ? date.toLocaleDateString('en-GB') : '';

        // const formatDate = (date) => {
        //     const day = String(date.getDate()).padStart(2, '0');
        //     const month = String(date.getMonth() + 1).padStart(2, '0');
        //     const year = date.getFullYear();
        //     return `${day}/${month}/${year}`;
        // };

    function formatDateToDDMMYYYY(date) {
        const day = String(date.getDate()).padStart(2, '0'); // Ensure 2-digit day
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Ensure 2-digit month (month starts from 0)
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    // const formatServerDateTimeWithTime = (date) => {
    //   const pad = (n) => (n < 10 ? '0' + n : n);
    //   const yyyy = date.getFullYear();
    //   const mm = pad(date.getMonth() + 1);
    //   const dd = pad(date.getDate());
    //   return `${yyyy}-${mm}-${dd} 00:00:00.000`;
    // };

    const formatServerDateTimeWithTime = (date) => {
        const d = new Date(date);
        const pad = (n) => (n < 10 ? '0' + n : n);
        const yyyy = d.getFullYear();
        const mm = pad(d.getMonth() + 1);
        const dd = pad(d.getDate());
        const hh = pad(d.getHours());
        const min = pad(d.getMinutes());
        const ss = pad(d.getSeconds());
        const ms = String(d.getMilliseconds()).padStart(3, '0');
        return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}.${ms}`;
    };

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

        const fetchLeaveBalance = async () => {
            try {
                const balance = await AsyncStorage.getItem('leaveBalance');
                if (balance) {
                    setLeaveBalance(balance);
                }
            } catch (error) {
                console.error('Error fetching leave balance:', error);
            }
        };

        fetchServerDetails();
        fetchLeaveBalance();
    }, []);

    const showToast = (message) => {
        ToastAndroid.show(message, ToastAndroid.SHORT);
    };

    useEffect(() => {
        if (!IP && !userDetails) {
            fetchLeaveBalance();
        } else {
            console.log('Skipping fetchLeaveTypes - Missing IP or UserDetails');
        }
    }, [IP, userDetails]);



    const fetchLeaveBalance = async (leaveType) => {
        try {

            if (!IP || !userDetails) {
                // Alert.alert('Error', 'Server IP not set. Please configure the server first.');
                return;
            }
            const payload = {
                CompCode: userDetails.CompCode,
                LocCode: userDetails.LocCode,
                EmpNo: String(userDetails.EmpNo),
                LeaveType : leaveType,
                Year: new Date().getFullYear().toString(),
            };

            const response = await fetch(`${IP}/leave_balance`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const responseText = await response.text();
            const responseData = JSON.parse(responseText);

            // if (!responseData.data || responseData.data.length === 0) {
            //     console.error("No leave data received.");
            //     return;
            // }
            setLeaveBalance(responseData.data[0]);
            // if (response.ok) {
            //     Alert.alert('Success', responseData.message || 'Leave applied successfully');
            // } else {
            //     console.warn('No balance data received', responseData);
            //     setLeaveBalance(null);
            // }
        } catch (error) {
            // console.error('Error fetching leave balance:', error);
        }
    };


    const handleApplyLeave = async () => {
        if (!IP) {
            // Alert.alert('Error', 'Server IP not set. Please configure the server first.');
            return false;
        }else if(!value){
            showToast('please select leave type');
            return false;
       }else if (!days){
            showToast('Please select  day type');
            return false;
       }else if (!fromDate){
            showToast('Please select  from date');
            return false;
       }else if (!toDate){
            showToast('Please select  to date');
            return false;
       }else if (!description) {
            showToast('Please enter description');
            return false;
       }else{
        try {
            const leaveType = value;
            const isLOP = leaveType.toLowerCase() === 'loss of pay';

            if (!isLOP && parseFloat(leaveBalance?.balance_leave || 0) <= 0) {
                return Alert.alert('Not Allowed', 'Insufficient leave balance');
              }

            // const formattedFromDate = new Date(fromDate.split('/').reverse().join('-'));
            // const formattedToDate = new Date(toDate.split('/').reverse().join('-'));

            const formattedFromDate = new Date(fromDate.split('/').reverse().join('-'));
            const formattedToDate = new Date(toDate.split('/').reverse().join('-'));

            const From_Date_Dt = formatServerDateTimeWithTime(formattedFromDate);
            const To_Date_Dt = formatServerDateTimeWithTime(formattedToDate);

            const totalDays = calculateTotalDays(formattedFromDate, formattedToDate,days);

            const formattedFromDateStr = formatDate(formattedFromDate);
            const formattedToDateStr = formatDate(formattedToDate);
            const appliedOn = new Date();
            const formattedAppliedOn = formatDateToDDMMYYYY(appliedOn);


            const payload = isLOP ? {
              leave_type: 'Loss Of Pay',
              CompCode: userDetails?.CompCode,
              LocCode: userDetails?.LocCode,
              EmpNo: String(userDetails?.EmpNo),
              ExistingCode: String(userDetails?.EmpNo),
              Machine_No: String(userDetails?.EmpNo),
              Machine_Encrypt: '',
              EmpName: userDetails?.FirstName,
              TotalDays: totalDays,
              LeaveType: getLOPType(leaveType),
              LeaveStatus: '0',
              LeaveDesc: description,
              From_Date_Dt: formatServerDateTimeWithTime(formattedFromDate),
              To_Date_Dt: formatServerDateTimeWithTime(formattedToDate),
              FromDate: formattedFromDateStr,
              ToDate: formattedToDateStr,
              Appliedon: formattedAppliedOn,
              LOP: 1,
              Reason: description,
              LeaveDays: days,
            } : {
              leave_type: leaveType,
              CompCode: userDetails?.CompCode,
              LocCode: userDetails?.LocCode,
              EmpNo: String(userDetails?.EmpNo),
              EL_Year: new Date().getFullYear().toString(),
              Trans_Type: days,
              Trans_Date: formattedFromDate,
              Trans_Date_Str: formattedFromDateStr,
              Add_Days: leaveType.toLowerCase() === 'Compensation Holiday' ? totalDays : 0,
              Minus_Days: leaveType.toLowerCase() !== 'Compensation Holiday' ? totalDays : 0,
              UserId: String(userDetails?.EmpNo),
              UserName: String(userDetails?.FirstName),
              Remarks:description,
              EmpName: userDetails?.FirstName,
              TotalDays: totalDays,
              LeaveStatus: '0',
              LeaveDesc: description,
              From_Date_Dt: formatServerDateTimeWithTime(From_Date_Dt),
              To_Date_Dt: formatServerDateTimeWithTime(To_Date_Dt),
              FromDate: formattedFromDateStr,
              ToDate: formattedToDateStr,
              Appliedon: formatDate(new Date()),
              Reason: description,
              LeaveDays: days,
            };

            const response = await fetch(`${IP}/leave-applyhr`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });

            const result = await response.json();
           console.log("API Response:", result);
            if (response.ok) {
                setSuccessModalVisible(true);
                setTimeout(() => {
                setSuccessModalVisible(false);
                navigation.goBack();
            }, 2000);
            } else {
                if (result.message === 'Leave already applied in the selected date range.') {
                    showToast('Leave already applied for selected date');
                } else if (result.message) {
                    showToast(result.message);
                } else {
                    setErrorModalVisible(true);
                }
            }
          } catch (error) {
            console.error('Error applying leave:', error);
            Alert.alert('Error', 'Something went wrong while applying leave');
          }
       }
    };

    return (
        <View style={styles.container}>
            <View style={styles.toolbar}>
               <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
                    <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
                </TouchableOpacity>
                <Text style={styles.toolbarTitle}>Apply Leave</Text>
            </View>
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <Text style={styles.title}>Leave Type</Text>
                <Dropdown
                    style={styles.input}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    data={data}
                    maxHeight={300}
                    labelField="label"
                    valueField="value"
                    placeholder="Select leave type"
                    value={value}
                    onChange={(item) => {
                    setValue(item.value);
                    if (item.value !== 'Loss of Pay') {
                    fetchLeaveBalance(item.value);
                    }else {
                        setLeaveBalance(null);
                    }
                    }}
                />
                <Text style={styles.days}>Days</Text>
                <Dropdown
                    style={styles.input}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    data={dayOptions}
                    maxHeight={300}
                    labelField="label"
                    valueField="value"
                    placeholder="Select day type"
                    value={days}
                    onChange={(item) => setDays(item.value)}/>
                    {value && value !== 'Loss of Pay' && (
                    <View style={styles.details}>
                        <Text style={styles.available}>Available :</Text>
                        {/* <Text style={styles.inputs}>{leaveBalance?. yearly_leaves ?? '-'} </Text> */}
                         <Text style={styles.inputs}>
                        {value === 'Compensation Holiday'
                            ? leaveBalance?.available ?? '-'
                            : leaveBalance?.yearly_leaves ?? '-'}
                        </Text>
                        <Text style={styles.available}>Taken :</Text>
                        <Text style={styles.inputs}>{leaveBalance?.taken_yearly_leaves ?? '-'}</Text>
                        <Text style={styles.available}>Balance :</Text>
                        <Text style={styles.inputs}>{leaveBalance?.balance_leave ?? '-'}</Text>
                    </View>
                    )}
                <View style={styles.boxes}>
                    <View style={[styles.box, { flex: 1 }]}>
                        <Text style={styles.fromdate}>From Date</Text>
                        <TouchableOpacity onPress={() => setShowFromDatePicker(true)} style={styles.inputContain}>
                            <TextInput
                                style={styles.dob}
                                placeholder="Select from date"
                                placeholderTextColor="black"
                                value={fromDate}
                                editable={false}
                            />
                            <Image source={require('../Image/HR-calender.png')} style={styles.icon} />
                        </TouchableOpacity>
                        {showFromDatePicker && (
                            <DateTimePicker
                                testID="fromDatePicker"
                                value={new Date()}
                                mode="date"
                                display="default"
                                onChange={(event, selectedDate) => {
                                    setShowFromDatePicker(false);
                                    if (selectedDate) {
                                        setFromDate(formatDate(selectedDate));
                                    }
                                }}
                            />
                        )}
                    </View>
                    <View style={[styles.box, { flex: 1 }]}>
                        <Text style={styles.fromdate}>To Date</Text>
                        <TouchableOpacity onPress={() => setShowToDatePicker(true)} style={styles.inputContainer}>
                            <TextInput
                                style={styles.dob}
                                placeholder="Select to date"
                                placeholderTextColor="black"
                                value={toDate}
                                editable={false}
                            />
                            <Image source={require('../Image/HR-calender.png')} style={styles.icon} />
                        </TouchableOpacity>
                        {showToDatePicker && (
                            <DateTimePicker
                                testID="toDatePicker"
                                value={new Date()}
                                mode="date"
                                display="default"
                                onChange={(event, selectedDate) => {
                                    setShowToDatePicker(false);
                                    if (selectedDate) {
                                        setToDate(formatDate(selectedDate));
                                    }
                                }}
                            />
                        )}
                    </View>
                </View>
                <Text style={styles.description} >Description</Text>
                <TextInput style={styles.descriptionInput} value={description}
                onChangeText={setDescription}  />
            </ScrollView>
            <View style={styles.bottom}>
                <TouchableOpacity style={styles.button} onPress={handleApplyLeave}>
                    <Text style={styles.buttonText}>APPLY</Text>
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
    container: {
        flex: 1,
        backgroundColor:'#ffff',
    },
    scrollContainer: {
        paddingBottom: 60,
        paddingHorizontal: 10,
    },
    toolbar: {
        height: 60,
        width: '100%',
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems:'center',
    },
    toolbarTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    dob:{
        color:'black',
    },
    button: {
        backgroundColor: colors.primary,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        width: '100%',
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    bottom: {
        position: 'absolute',
        bottom: 3,
        left: 0,
        right: 0,
        paddingHorizontal: 4,
    },
    description: {
        marginTop: 10,
        marginBottom: 10,
        color: colors.primary,
        fontSize: 16,
    },
    descriptionInput: {
        height: 100,
        borderWidth: 1,
        borderColor: '#2E0C7D',
        borderRadius: 8,
        padding: 10,
    },
    inputs: {
        width: '10%',
        marginTop: 21,
        marginLeft: 10,
        fontWeight:'bold',
        color:'#2E0C7D',
        fontSize:16,
    },
    fromdate: {
        color: colors.primary,
        fontSize: 16,
    },
    icon: {
        width: 24,
        height: 20,
        marginLeft: 10,
    },
    backIcon:{
      width: 10,
    height: 18,
    marginRight:14,
    marginLeft:13,
    },
    inputContain: {
        flexDirection: 'row',
        borderColor: '#2E0C7D',
        borderWidth: 1,
        borderRadius: 5,
        height: 38,
        alignItems: 'center',
        marginTop: 10,
        paddingHorizontal: 8,
        justifyContent: 'space-between',
        marginRight: 10,
    },
    inputContainer: {
        flexDirection: 'row',
        borderColor: '#2E0C7D',
        borderWidth: 1,
        borderRadius: 5,
        height: 38,
        alignItems: 'center',
        marginTop: 10,
        paddingHorizontal: 8,
        justifyContent: 'space-between',
    },
    boxes: {
        flexDirection: 'row',
    },
    box: {
        marginTop: 20,
    },
    input: {
        width: '100%',
        height: 38,
        borderColor: '#2E0C7D',
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 10,
        marginTop: 10,
    },
    available: {
        fontSize: 16,
       color: colors.primary,
        marginTop: 20,
    },
    details: {
        flexDirection: 'row',
    },
    days: {
        fontSize: 14,
        marginTop: 10,
        marginBottom: 2,
        color: colors.primary,
    },
    title: {
        fontSize: 14,
        marginBottom: 2,
        color: colors.primary,
        marginTop: 10,
    },
    placeholderStyle: {
        fontSize: 14,
        color: 'black',
    },
    selectedTextStyle: {
        fontSize: 14,
    },
     modalBackground: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
        },
        modalContainer: {
            width: 300,
            padding: 8,
            backgroundColor: 'white',
            borderRadius: 10,
            alignItems: 'center',
        },
        tickImage: {
            width: 45,
            height: 45,
            marginBottom: 15,
        },
        successMessage: {
            fontSize: 16,
            fontWeight: 'bold',
            color: 'green',
            marginBottom: 20,
        },
        errorMessage: {
            fontSize: 16,
            fontWeight: 'bold',
            color: 'red',
            marginBottom: 20,
        },
        closeButton: {
            paddingVertical: 10,
            paddingHorizontal:24,
            backgroundColor: colors.primary,
            borderRadius: 8,
        },
});
