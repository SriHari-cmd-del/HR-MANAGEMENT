

import React, { useState,useEffect,useCallback} from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, TextInput, Platform,Alert,PermissionsAndroid,Modal } from 'react-native';
import { Card, Image } from 'react-native-elements';
import DateTimePicker from '@react-native-community/datetimepicker';
import colors from '../colors/colors';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { request } from 'express';
import { IP } from '../Common/Common';

const SuccessAlertWithImage = ({ isVisible, onClose }) => (
  <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalBackground}>
      <View style={styles.modalContainer}>
        <Image source={require('../Image/circle.png')} style={styles.tickImage} />
        <Text style={styles.successMessage}>Balance request submitted successfully!</Text>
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
        <Text style={styles.errorMessage}>Failed to submit request!</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

export default function ReimbursementRequest() {
    const [taskData, setTaskData] = useState({
        projectName: '',
        taskDescription: '',
        startTime: '',
        endTime: '',
        date: '',
        advanceAmount: '',
        balanceAmount: '',
        totalAmount: '',
        billImages: [],
        status: 'In Progress',
    });

    // Add new state for image handling
    const [selectedImages, setSelectedImages] = useState([]);
    const navigation = useNavigation();
    const [localipaddress, setLocalIpAddress] = useState('');
    const [userDetails, setUserDetails] = useState(null);
    const [fromDate,setFromDate] = useState('');
    const [toDate,setToDate] = useState('');
    const [showFromDatePicker, setShowFromDatePicker] = useState(false);
    const [showToDatePicker, setShowToDatePicker] = useState(false);
    const [receipts, setReceipts] = useState([]);
    const [enteredTransNo, setenteredTransNo] = useState('');
    const [refresh, setRefresh] = useState(false);
    const [isSuccessModalVisible, setSuccessModalVisible] = useState(false);
    const [isErrorModalVisible, setErrorModalVisible] = useState(false);

    const handleImagePick = async () => {
        const options = {
            mediaType: 'photo',
            quality: 1,
            selectionLimit: 5,
        };

        try {
            const result = await ImagePicker.launchImageLibrary(options);
            if (result.assets) {
                setSelectedImages(prev => [...prev, ...result.assets]);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to pick image');
        }
    };

    // Update the captureImageFromCamera function
    const captureImageFromCamera = async () => {
        if (!(await requestCameraPermission())) {
            Alert.alert('Error', 'Camera permission is required');
            return;
        }
        const options = {
            mediaType: 'photo',
            quality: 1,
            saveToPhotos: true,
        };

        try {
            const result = await ImagePicker.launchCamera(options);
            if (result.assets) {
                setSelectedImages(prev => [...prev, ...result.assets]);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to capture image');
        }
    };
    const requestCameraPermission = async () => {
        if (Platform.OS === 'android') {
        try {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
        return granted === PermissionsAndroid.RESULTS.GRANTED;
        } catch (err) {
        console.warn('Permission Error:', err);
        return false;
        }
        }
        return true;
    };


    const showImagePickerOptions = () => {
        Alert.alert('Select Image', 'Choose an option', [
        { text: 'Gallery', onPress: handleImagePick},
        { text: 'Camera', onPress: captureImageFromCamera },
        { text: 'Cancel', style: 'cancel' },
        ]);
    };

    useEffect(() => {
        calculateBalance(taskData.totalAmount, taskData.advanceAmount);
    }, [taskData.totalAmount, taskData.advanceAmount]);

    // Add function to calculate balance
    const calculateBalance = (total, advance) => {
        const totalAmt = parseFloat(total) || 0;
        const advanceAmt = parseFloat(advance) || 0;
        const balance = totalAmt - advanceAmt;
        setTaskData(prev => ({ ...prev, balanceAmount: balance.toFixed(2) }));
    };

    const formatDate = (date) => {
        return date ? date.toLocaleDateString('en-GB') : '';
    };
    // Update handleSubmit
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

    const formatToDDMMYYYY = (dateString) => {
        if (!dateString) {return '';}
        const parts = dateString.split('/');
        if (parts.length === 3) {
            const [day, month, year] = parts;
            return `${day.padStart(2, '0')}-${month.padStart(2, '0')}-${year}`;
        }
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            console.warn('Invalid date format:', dateString);
            return '';
        }
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    const fetchRequestDetails = useCallback(async (enteredTransNo) => {
        if (!enteredTransNo) {return;}
        try {
            const empno = String(userDetails.EmpNo);
            const response = await fetch(`${IP}/reimbursement_req_get_list?emp_id=${empno}&transNo=${enteredTransNo}`);
            const data = await response.json();
            console.log('Fetched Data:', data);
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            if (response.ok && data.status && Array.isArray(data.data) && data.data.length > 0) {
                const requestData = data.data[0];
                const advance = requestData?.AdvancePayment ? parseFloat(requestData.AdvancePayment).toFixed(2) : '0.00';
                setTaskData(prev => ({
                    ...prev,
                    projectName: requestData.ClientName || '',
                    taskDescription: requestData.Description || '',
                    advanceAmount: advance,
                    requestId: requestData.TransNo || '',
                    fromDate:formatToDDMMYYYY(requestData.FromDate),
                    toDate:formatToDDMMYYYY(requestData.ToDate) ,
                }));
            } else {
                console.warn('No valid data received, setting defaults.');
            }
        } catch (error) {
            // console.error('Error fetching request details:', error);
        }
    }, [ IP, userDetails]);


    useEffect(() => {
        if ( IP && userDetails && enteredTransNo?.trim()) {
            console.log('Fetching details for TransNo:', enteredTransNo);
            fetchRequestDetails(enteredTransNo);
        }
    }, [ IP, userDetails, enteredTransNo, fetchRequestDetails]);

    const handleTransIdChange = (text) => {
        setenteredTransNo(text);
        fetchRequestDetails(text);
    };

    const handleSubmit = async () => {
        if (!taskData.totalAmount || selectedImages.length === 0) {
            Alert.alert('Error', 'Please enter total amount and attach bills');
            return;
        }
        if (!IP) {
            Alert.alert('Error', 'Server IP not set');
            return;
        }

        const API_URL = `${IP}/apply-reimbursement_request`;
        const formData = new FormData();

        selectedImages.forEach((image, index) => {
            formData.append('files', {
                uri: image.uri,
                type: 'image/jpeg',
                name: `bill_${index}.jpg`,
            });
        });

        formData.append('Ccode', userDetails.CompCode);
        formData.append('Lcode', userDetails.LocCode);
        formData.append('EmpNo', userDetails.EmpNo);
        formData.append('FirstName', userDetails.FirstName);
        formData.append('TransNo', taskData.requestId);
        formData.append('TransDate', taskData.fromDate);
        formData.append('ClientName', taskData.projectName);
        formData.append('AdvancePayment', taskData.advanceAmount);
        formData.append('TotalPayment', taskData.totalAmount);
        formData.append('BalancePayment', taskData.balanceAmount);
        formData.append('UserName', userDetails.UserName);
        formData.append('Status', '0');
        formData.append('ApprovedStatus', '0');

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                body: formData,
            });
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
            console.error(error);
            Alert.alert('Error', 'Failed to submit request');
        }
    };
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButto}>
                     <Image source={require('../Image/HR-Back-(W).png')} style={styles.backButton} />
                </TouchableOpacity>
                <Text style={styles.headerText}>Balance Request</Text>
            </View>
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                <Card containerStyle={styles.formCard}>
                    <View style={styles.cardHeader}>
                        <Image source={require('../Image/request.png')} style={styles.request} />
                        <Text style={styles.cardTitle}>Request Details</Text>
                    </View>
                    <View style={styles.horizontalLine} />
                    <View style={styles.inputContainer}>
                       <View style={styles.inputWrapper}>
                            <Text style={styles.label}>Trans ID</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter Trans ID"
                                placeholderTextColor="black"
                                value={enteredTransNo}
                                onChangeText={handleTransIdChange}
                            />
                        </View>
                        <View style={styles.inputWrapper}>
                            <Text style={styles.label}>Client Name</Text>
                            <Text  style={styles.inputs}>{taskData.projectName || 'Client Name'}</Text>
                        </View>
                        <View style={styles.inputWrapper}>
                            <Text style={styles.label}>Purpose of Visit</Text>
                            <Text  style={styles.inputs}>{taskData.taskDescription || 'Description'}</Text>
                        </View>
                        <View style={styles.dateContainer}>
                            <View style={styles.dateBox}>
                                <Text style={styles.label}>From Date</Text>
                                <View style={styles.datePickerButton}>
                                    <Text style={styles.dateInput}>{taskData.fromDate || 'From Date'}</Text>
                                    <Image source={require('../Image/HR-calender.png')} style={styles.calendar} />
                                </View>
                            </View>
                            <View style={styles.dateBox}>
                                <Text style={styles.label}>To Date</Text>
                                <View style={styles.datePickerButton}>
                                <Text style={styles.dateInput}>{taskData.toDate || 'To Date'}</Text>
                                   <Image source={require('../Image/HR-calender.png')} style={styles.calendar} />
                                </View>
                            </View>
                        </View>
                        <View style={styles.amountSection}>
                            <Text style={styles.sectionTitle}>Amount Details</Text>
                            <View style={styles.amountContainer}>
                                <View style={styles.amountBox}>
                                    <Text style={styles.label}>Advance Received</Text>
                                    <TextInput
                                        style={styles.advanceinputs}
                                        value={taskData.advanceAmount?.toString() || '0'}
                                        onChangeText={(text) => {
                                            setTaskData(prevState => ({
                                                ...prevState,
                                                advanceAmount: text,
                                            }));
                                            calculateBalance(taskData.totalAmount, text);
                                        }}
                                        placeholder="₹0.00"
                                        keyboardType="numeric"
                                    />
                                </View>
                                <View style={styles.amountBox}>
                                    <Text style={styles.label}>Total Amount</Text>
                                    <TextInput
                                        style={styles.amountInput}
                                        value={taskData.totalAmount}
                                        onChangeText={(text) => {
                                            setTaskData({...taskData, totalAmount: text});
                                            calculateBalance(text, taskData.advanceAmount);
                                        }}
                                        placeholder="₹0.00"
                                        placeholderTextColor="black"
                                        keyboardType="numeric"
                                    />
                                </View>
                                <View style={styles.amountBox}>
                                    <Text style={styles.label}>Balance Amount</Text>
                                    <TextInput
                                        style={[styles.amountInput, styles.balanceInput]}
                                        value={`₹${taskData.balanceAmount}`}
                                        editable={false}
                                        placeholder="₹0.00"
                                    />
                                </View>
                            </View>
                        </View>
                        <View style={styles.attachmentSection}>
                            <Text style={styles.sectionTitle}>Attachments</Text>
                            <TouchableOpacity style={styles.uploadButton} onPress={showImagePickerOptions}>
                                <Image source={require('../Image/upload.png')} style={styles.request} />
                                <Text style={styles.uploadText}>Upload Bills</Text>
                            </TouchableOpacity>
                            {selectedImages.length > 0 && (
                                <ScrollView
                                    horizontal
                                    style={styles.imageScrollView}
                                    showsHorizontalScrollIndicator={false}>
                                    {selectedImages.map((image, index) => (
                                        <View key={index} style={styles.imagePreview}>
                                            <Image source={{ uri: image.uri }} style={styles.previewImage} />
                                            <TouchableOpacity
                                                style={styles.removeImage}
                                                onPress={() => setSelectedImages(prev =>
                                                    prev.filter((_, i) => i !== index)
                                                )}
                                            >
                                                <Image source={require('../Image/delete.png')} style={styles.request} />
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                </ScrollView>
                            )}
                        </View>
                    </View>
                </Card>
            </ScrollView>
            <View style={styles.bottom}>
                <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                    <Text style={styles.submitButtonText}>Submit Request</Text>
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
    cardTitle:{color:colors.primary,fontSize:14,fontWeight:'bold'},
    horizontalLine: {height: 2,backgroundColor: colors.primary,marginVertical: 10,width: '100%',alignSelf: 'center'},
    bottom:{position:'absolute',bottom:3,left:0,right:0,paddingHorizontal:3},
    timeicon:{height:20,width:24},
    calendar: {width: 24,height: 20,marginRight: 6},
    button: {backgroundColor:colors.primary,padding: 12,borderRadius: 8,alignItems: 'center',width: '100%'},
    header: {flexDirection: 'row',height:60,alignItems: 'center',backgroundColor:colors.primary},
    buttonText:{color:'white',fontSize:16,fontWeight:'bold'},
    headerText: {marginLeft: 10,fontSize: 18,color: '#FFF'},
    backButton: {width: 10,height: 18,marginLeft: 13,marginRight: 10},
    cardHeader: {flexDirection: 'row',alignItems: 'center',marginBottom: 10,gap: 10},
    formCard: {width: '95%',borderRadius: 15,elevation: 4,padding: 20,marginVertical: 10,alignSelf: 'center',marginBottom:60},
    inputWrapper: {marginBottom: 10},
    inputs:{marginTop:10,color:'black',paddingLeft:4},
    input:{marginTop:10,color:'black',paddingLeft:4,borderWidth:1,borderColor:colors.primary,borderRadius:10},
    dateContainer: {flexDirection: 'row',justifyContent: 'space-between',gap: 15,marginBottom: 20},
    dateBox: {flex: 1},
    datePickerButton: {flexDirection: 'row',alignItems: 'center',borderWidth: 1,borderColor: '#ddd',borderRadius: 8,paddingHorizontal: 12,paddingVertical: 8,marginTop:10},
    dateInput: {flex: 1,fontSize: 14},
    amountSection: {marginVertical: 5},
    sectionTitle: {fontSize: 16,fontWeight: 'bold',color: colors.primary,marginBottom: 15},
    amountContainer: {gap: 15},
    amountBox: {backgroundColor: '#f8f9fa',padding: 15,borderRadius: 10},
    amountInput: {fontSize: 16,color: '#333',paddingVertical: 8,borderBottomWidth: 1,borderBottomColor: '#ddd'},
    advanceinputs:{fontSize: 16,color: '#333',paddingVertical: 8,borderBottomWidth: 1,borderBottomColor: '#ddd',backgroundColor: '#e9ecef',fontWeight: 'bold'},
    balanceInput: {backgroundColor: '#e9ecef',color: colors.primary,fontWeight: 'bold'},
    attachmentSection: {marginTop: 20},
    uploadButton: {flexDirection: 'row',alignItems: 'center',backgroundColor: '#f8f9fa',padding: 15,borderRadius: 10,borderWidth: 1,borderStyle: 'dashed',borderColor: colors.primary,justifyContent: 'center',gap: 10},
    uploadText: {color: colors.primary,fontSize: 16},
    imageScrollView: {marginTop: 15},
    imagePreview: {width: 120,height: 120,marginRight: 10,borderRadius: 10,overflow: 'hidden'},
    previewImage: {width: '100%',height: '100%'},
    removeImage: {position: 'absolute',top: 5,right: 5,borderRadius: 15,padding: 5},
    submitButton: {backgroundColor: colors.primary,flexDirection: 'row',alignItems: 'center',justifyContent: 'center',padding: 12,borderRadius: 10,gap: 10},
    submitButtonText: {color: 'white',fontSize: 16,fontWeight: 'bold'},
    label:{color:'#2E0C7D',fontWeight: 'bold'},
    request:{height:20,width:20},
    modalBackground: {flex: 1,justifyContent: 'center',alignItems: 'center',backgroundColor: 'rgba(0, 0, 0, 0.5)'},
    modalContainer: {width: 300,padding: 8,backgroundColor: 'white',borderRadius: 10,alignItems: 'center'},
    tickImage: {width: 45,height: 45,marginBottom: 15},
    successMessage: {fontSize: 16,fontWeight: 'bold',color: 'green',marginBottom: 20},
    errorMessage: {fontSize: 16,fontWeight: 'bold',color: 'red',marginBottom: 20},
    closeButton: {paddingVertical: 10,paddingHorizontal:24,backgroundColor: colors.primary,borderRadius: 8},
});
