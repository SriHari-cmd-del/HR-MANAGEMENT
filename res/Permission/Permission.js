/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState,useEffect } from 'react';
import { StyleSheet,View,Text,TextInput,TouchableOpacity, ScrollView,ToastAndroid,  Alert,Modal} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Image } from 'react-native-elements';
import { useNavigation } from '@react-navigation/native';
import colors from '../colors/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IP } from '../Common/Common';
const SuccessAlertWithImage = ({ isVisible, onClose }) => (
  <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalBackground}>
      <View style={styles.modalContainer}>
        <Image source={require('../Image/circle.png')} style={styles.tickImage} />
        <Text style={styles.successMessage}>Permission applied successfully!!</Text>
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
        <Text style={styles.errorMessage}>Failed to apply Permission!</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

export default function Permission(){
    const [fromDate, setFromDate] = useState('');
    const [perMin, setPerMin] = useState('');
    const [perAdd, setPerAdd] = useState('');
    const [fromTime, setFromTime] = useState('');
    const [toTime, setToTime] = useState('');
    const navigation = useNavigation();
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showFromTimePicker, setShowFromTimePicker] = useState(false);
    const [showToTimePicker, setShowToTimePicker] = useState(false);
    const [description,setDescription] = useState('');
    const [localipaddress, setLocalIpAddress] = useState('');
    const [userDetails, setUserDetails] = useState(null);
    const [PermissionDays, setPermissionDays] = useState({total_permissions: 0,taken_permissions: 0,available: 0});
  const [isSuccessModalVisible, setSuccessModalVisible] = useState(false);
    const [isErrorModalVisible, setErrorModalVisible] = useState(false);

    const formatDate = (date) => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };
const formatTime = (time) => {
 const date = new Date(time);
 const hours = String(date.getHours()).padStart(2, '0');
 const minutes = String(date.getMinutes()).padStart(2, '0');
 return `${hours}:${minutes}`;
 };

 useEffect(() => {
 if (fromTime && toTime) {

 const parseTime = (t) => {
 const [hours, minutes] = t.split(':').map(Number);
 return { hours, minutes };
 };
 const getMinutesDiff = () => {
 const from = parseTime(fromTime);
 const to = parseTime(toTime);
 return ((to.hours * 60 + to.minutes) - (from.hours * 60 + from.minutes));
 };

 const minutes = getMinutesDiff();
 const hours = (minutes / 60).toFixed(2);

 setPerMin(hours);
 setPerAdd(hours);
 } else {
 setPerMin(0);
 setPerAdd(0);
 }
}, [fromTime, toTime]);
    const showToast = (message) => {
       ToastAndroid.show(message, ToastAndroid.SHORT);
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
        if (IP && userDetails) {
            console.log('Fetching leave types with IP:', IP, 'and user:', userDetails.EmpNo);
            fetchedPermission();
        } else {
            console.log('Skipping fetchLeaveTypes - Missing IP or UserDetails');
        }
    }, [IP, userDetails]);

    const fetchedPermission = async () => {
        try {
            if (!IP || !userDetails?.EmpNo) {
                Alert.alert('Error', 'Missing server details or user info.');
                return;
            }

            const emp_id = String(userDetails.EmpNo);
            console.log('Employee ID:', userDetails?.EmpNo);


            const permissionDaysRequest  = await fetch(`${IP}/permission_Dayshr`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ emp_id: emp_id}),
            });


                const permissionResponsetxt = await permissionDaysRequest.text();
                console.log('Response body:', permissionResponsetxt);

                const permissionData = JSON.parse(permissionResponsetxt);
                console.log('Full API Response:', permissionData);

            if (!permissionData.data || permissionData.data.length === 0) {
                console.error('No permission data received.');
                return;
            }
            const permissionRecords = permissionData.data;
            console.log('Parsed Leave Records:', permissionRecords);

            setPermissionDays(permissionRecords[0]);

        } catch (error) {
        console.error('Error fetching leave data:', error);

        if (error instanceof TypeError) {
            console.error('TypeError encountered:', error.message);
        } else {
            console.error('Unknown error:', error);
        }
        }
    };

    useEffect(() => {
    if (fromTime && toTime) {
        const parseTime = (t) => {
            const [time, modifier] = t.split(' ');
            let [hours, minutes] = time.split(':').map(Number);
            if (modifier === 'PM' && hours !== 12) {hours += 12;}
            if (modifier === 'AM' && hours === 12) {hours = 0;}
            return { hours, minutes };
        };

        const getMinutesDiff = () => {
            const from = parseTime(fromTime);
            const to = parseTime(toTime);
            return ((to.hours * 60 + to.minutes) - (from.hours * 60 + from.minutes));
        };

        const minutes = getMinutesDiff();
        const hours = (minutes / 60).toFixed(2);

        setPerMin(minutes);
        setPerAdd(hours);
    } else {
        setPerMin(0);
        setPerAdd(0);
    }
    }, [fromTime, toTime]);

    // const parseTime = (t) => {
    //     const [time, modifier] = t.split(' ');
    //     let [hours, minutes] = time.split(':').map(Number);
    //     if (modifier === 'PM' && hours !== 12) hours += 12;
    //     if (modifier === 'AM' && hours === 12) hours = 0;
    //     return { hours, minutes };
    // };

    // const getMinutesDiff = () => {
    //     const from = parseTime(fromTime);
    //     const to = parseTime(toTime);
    //     return ((to.hours * 60 + to.minutes) - (from.hours * 60 + from.minutes));
    // };

    // const perMin = getMinutesDiff();
    // const perAdd = (perMin / 60).toFixed(2);

    const handleSubmit = async () => {
    if (!fromDate) {
        showToast('Please select a date');
        return false;
    } else if (!fromTime) {
        showToast('Please select a from time');
        return false;
    } else if (!toTime) {
        showToast('Please select a to time');
        return false;
    } else if (!description) {
        showToast('Please enter a description');
        return;
    }

    if (!userDetails || !IP) {
        showToast('Missing user or server details');
        return;
    }
    try {
        const payload = {
            Ccode: userDetails.CompCode,
            Lcode: userDetails.LocCode,
            EmpNo: String(userDetails.EmpNo),
            Name: userDetails.FirstName,
            Month: fromDate,
            Year: fromDate,
            PerAdd: '0',
            PerMin: perAdd,
            FromDate: fromTime,
            ToDate: toTime,
            Status: '0',
            FDate: fromDate,
            TDate: fromDate,
            Perm_Reason: description,
        };

        console.log('Sending payload:', payload);
        const response = await fetch(`${IP}/apply-permissionhr`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const result = await response.json();
        if (response.ok) {
            setSuccessModalVisible(true);
            setFromDate('');
            setFromTime('');
            setToTime('');
            setDescription('');
            setTimeout(() => {
                setSuccessModalVisible(false);
                navigation.goBack();
            }, 2000);
        } else {
            if (result.message === 'Permission already applied for selected dates') {
                showToast('Permission already applied for selected dates');
            } else {
                setErrorModalVisible(true);
            }
        }
    } catch (error) {
        console.error('Fetch error:', error);
        showToast('Something went wrong');
    }
    };
    return(
        <View style ={styles.container}>
            <View style={styles.toolbar}>
                <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
                    <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
                </TouchableOpacity>
                <Text style={styles.toolbarTitle}>Apply Permission</Text>
            </View>
            <ScrollView contentContainerStyle={styles.scrollcontainer}>
                <View style = {styles.inputcontainer}>
                    <Text style= {styles.title}>Available :</Text>
                    <Text style= {styles.textview} >{PermissionDays?.total_permissions?.toString() || '0'}</Text>
                    <Text style= {styles.title}>Taken :</Text>
                    <Text style= {styles.textview}>{PermissionDays?.taken_permissions?.toString() || '0'}</Text>
                    <Text style= {styles.title}>Balance :</Text>
                    <Text style= {styles.textview}>{PermissionDays?.available?.toString() || '0'}</Text>
                </View>
                <View style={styles.boxes}>
                    <View style={[styles.box, { flex: 1 }]}>
                        <Text style={styles.label}>Date</Text>
                        <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.inputContain}>
                            <TextInput
                                style={styles.input}
                                placeholder="Select Date"
                                placeholderTextColor="black"
                                value={fromDate}
                                editable={false}
                            />
                            <Image source={require('../Image/HR-calender.png')} style={styles.icon} />
                        </TouchableOpacity>
                        {showDatePicker && (
                            <DateTimePicker
                                value={new Date()}
                                mode="date"
                                display="default"
                                onChange={(event, selectedDate) => {
                                setShowDatePicker(false);
                                    if (selectedDate) {
                                        setFromDate(formatDate(selectedDate));
                                    }
                                }}
                         />
                        )}
                    </View>
                    <View style={[styles.box, { flex: 1 }]}>
                        <Text style={styles.label}>From Time</Text>
                        <TouchableOpacity onPress={() => setShowFromTimePicker(true)} style={styles.inputContain}>
                            <TextInput
                                style={styles.input}
                                placeholder="From Time"
                                placeholderTextColor="black"
                                value={fromTime}
                                editable={false}
                            />
                             <Image source={require('../Image/HR-Clock-3.png')} style={styles.icon} />
                        </TouchableOpacity>
                        {showFromTimePicker && (
                            <DateTimePicker
                                value={new Date()}
                                mode="time"
                                display="default"
                                onChange={(event, selectedTime) => {
                                    setShowFromTimePicker(false);
                                    if (selectedTime) {
                                        setFromTime(formatTime(selectedTime));
                                    }
                                }}
                            />
                        )}
                    </View>
                    <View style={[styles.box, { flex: 1 }]}>
                        <Text style={styles.label}>To Time</Text>
                        <TouchableOpacity onPress={() => setShowToTimePicker(true)} style={styles.inputContain}>
                            <TextInput
                                style={styles.input}
                                placeholder="To Time"
                                placeholderTextColor="black"
                                value={toTime}
                                editable={false}
                            />
                            <Image source={require('../Image/HR-Clock-3.png')} style={styles.icon} />
                        </TouchableOpacity>
                        {showToTimePicker && (
                            <DateTimePicker
                                value={new Date()}
                                mode="time"
                                display="default"
                                onChange={(event, selectedTime) => {
                                    setShowToTimePicker(false);
                                    if (selectedTime) {
                                        setToTime(formatTime(selectedTime));
                                    }
                                }}
                            />
                        )}
                    </View>
                </View>
                <View style={styles.hours}>
                    <Text style={styles.totalhrs}>Total hours Taken :</Text>
                    <Text style={styles.hrs}>{perAdd} hrs</Text>
                </View>
                <Text style={styles.description}>Description</Text>
                <TextInput
                    style={styles.desinputs}
                    value={description || ''}
                    onChangeText={(text) => setDescription(text)}
                    multiline
                />
            </ScrollView>
            <View style={styles.bottom}>
                <TouchableOpacity style={styles.button} onPress={handleSubmit}>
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
    container:{flex:1, backgroundColor:'#ffff'},
    toolbar:{flexDirection:'row',backgroundColor:colors.primary,height:60,alignItems:'center'},
    toolbarTitle:{color:'white',fontSize:16,fontWeight:'bold'},
    icon:{height:20,width:24},
    backIcon:{height:18,width:10,marginLeft:10,marginRight:14},
    scrollcontainer:{paddingBottom:60},
    buttonText:{color:'white',fontSize:16,fontWeight:'bold'},
    desinputs:{borderWidth:1,borderRadius: 8,height:100,padding: 10,borderColor:'#2E0C7D',marginLeft:10,marginRight:10},
    bottom:{position:'absolute',bottom:3,left:0,right:0,paddingHorizontal:4},
    description:{fontSize:14,color:colors.primary,padding:10},
    button: {backgroundColor:colors.primary,padding: 12,borderRadius: 8,alignItems: 'center',width: '100%'},
    title:{fontSize:14,color:colors.primary,marginTop:20},
    hrs:{width:'40%',fontSize:16,fontWeight:'bold',color:'#2E0C7D',marginLeft:10},
    hours:{padding:10,flexDirection:'row'},
    totalhrs:{fontSize:14,color:colors.primary},
    label:{color:colors.primary},
    boxes:{flexDirection:'row'},
    box:{padding:10},
    input:{fontSize:12,alignItems:'center',color:'black'},
    inputContain: {flexDirection: 'row',borderWidth: 1,borderRadius: 5,width:'100',height: 38,alignItems: 'center',borderColor:'#2E0C7D',marginTop: 10,paddingHorizontal: 4,justifyContent: 'space-between'},
    headings:{fontSize:16,paddingRight:70},
    textview:{ marginTop:19,width:'12%',fontSize:16,marginLeft:10,color:'#2E0C7D',fontWeight:'bold',alignItems:'center'},
    inputcontainer:{flexDirection:'row',padding:10},
    modalBackground: {flex: 1,justifyContent: 'center',alignItems: 'center',backgroundColor: 'rgba(0, 0, 0, 0.5)'},
    modalContainer: {width: 300,padding: 8,backgroundColor: 'white',borderRadius: 10,alignItems: 'center'},
    tickImage: {width: 45,height: 45,marginBottom: 15},
    successMessage: {fontSize: 16,fontWeight: 'bold',color: 'green',marginBottom: 20},
    errorMessage: {fontSize: 16,fontWeight: 'bold',color: 'red',marginBottom: 20},
    closeButton: {paddingVertical: 10,paddingHorizontal:24,backgroundColor: colors.primary,borderRadius: 8},
});

