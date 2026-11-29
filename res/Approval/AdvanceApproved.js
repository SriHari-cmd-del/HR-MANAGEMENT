/* eslint-disable no-alert */
import React, { useState,useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity,Alert,Modal} from 'react-native';
import { Card, Image } from 'react-native-elements';
import colors from '../colors/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import { ScrollView } from 'react-native-gesture-handler';
import { IP } from '../Common/Common';

const images = {
    profile: require('../Image/hr-resigned-employee.png'),
};
const SuccessAlertWithImage = ({ isVisible, onClose, message }) => (
  <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalBackground}>
      <View style={styles.modalContainers}>
        <Image source={require('../Image/circle.png')} style={styles.tickImage} />
        <Text style={styles.successMessage}>{message}</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButtons}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const ErrorAlertWithImage = ({ isVisible, onClose,message }) => (
  <Modal transparent={true} visible={isVisible} animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalBackground}>
      <View style={styles.modalContainers}>
        <Image source={require('../Image/multiply.png')} style={styles.tickImage} />
        <Text style={styles.errorMessage}>{message}</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButtons}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

export default function AdvanceApproved({ route,navigation }){
    const { leaveData } = route.params;
    const [localipaddress, setLocalIpAddress] = useState('');
     const [isSuccessModalVisible, setSuccessModalVisible] = useState('');
        const [isErrorModalVisible, setErrorModalVisible] = useState('');
        const [successModalMessage, setSuccessModalMessage] = useState('');
        const [errorModalMessage, setErrorModalMessage] = useState('');
    const {
        FirstName: employeeName,
        EmpNo: empId,
        ClientName: leaveType,
        TransNo: totalHours,
        Description: date,
        FromDate: fromTime,
        ToDate: toTime,
        AdvancePayment: advancepayment,
    } = leaveData;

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

    const handleApprove = async () => {
        const status = 1;
        await submitApproval(status);
      };

    const handleReject = async () => {
        const status = -1;
        await submitApproval(status);
    };

    const submitApproval = async (approvedStatus) => {

        if (!IP) {
            Alert.alert('Error', 'Missing server details or user info.');
            return;
        }
        try {
          const response = await fetch(`${IP}:5000/api/approve-reimbursement`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              empNo: empId,
              transNo: totalHours,
              approvedStatus: approvedStatus,
            }),
          });

          const data = await response.json();
            if (response.ok) {
                if (approvedStatus === 1) {
                    setSuccessModalMessage('Reimbursement Advance approved successfully!');
                    setSuccessModalVisible(true);
                    setTimeout(() => {
                        navigation.goBack();
                    }, 2000);
                } else if (approvedStatus === -1) {
                    setErrorModalMessage('Reimbursement Advance rejected!');
                    setErrorModalVisible(true);
                    setTimeout(() => {
                        navigation.goBack();
                    }, 2000);
                }
            }else {
                alert('Error',data.message || 'Failed to approve reimbursement Advance');
            }
        }catch (error) {
            console.error('Approval error:', error);
            alert('Error','Something went wrong. Please try again.');
        }
    };
  const getImageUri = (photoPath) => {
        if (!photoPath) {return null;}
        const fileName = photoPath.split(/[\\/]/).pop();
        return `${IP}:5000/images/${fileName}`;
      };
    return (
        <View style={styles.container}>
            <View style={styles.toolbar}>
                <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
                    <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
                </TouchableOpacity>
                <Text style={styles.toolbarTitle}>Advance Approval</Text>
            </View>
            <ScrollView contentContainerStyle={styles.contentContainer}>
                <View style={styles.approvalContainer}>
                    <Card containerStyle={styles.card}>
                        <View style={styles.imageContainer}>
                                <Image
                                            source={
                                                                                            leaveData.Photo_Path && leaveData.Photo_Path !== ''
                                                                                             ? { uri: getImageUri(leaveData.Photo_Path) }
                                                                                             : leaveData.Gender === 'Female'
                                                                                             ? require('../Image/women.png')
                                                                                             : require('../Image/men.png')}
                                                                                             style={styles.image}
                                                                                             resizeMode="cover"
                                                                                             />
                        </View>
                        <View style={styles.profileContent}>
                            <Text style={styles.userName}>{employeeName}</Text>
                            <View style={styles.userDetails}>
                                <Text style={styles.label}>EMP ID :</Text>
                                <Text style={styles.empID}>{empId}</Text>
                            </View>
                        </View>
                    </Card>
                    <View style={styles.detailsRow}>
                        <View style={styles.detailsColumn}>
                            <Text style={styles.label}>Client Name</Text>
                            <Text style={styles.value}>{leaveType}</Text>
                        </View>
                        <View style={styles.detailsColumn}>
                            <Text style={styles.label}>Request ID</Text>
                            <Text style={styles.value}>{totalHours}</Text>
                        </View>
                    </View>
                    <View style={styles.horizontalLine} />
                    <View style={styles.detailsRow}>
                        <View style={styles.equalColumn}>
                            <Text style={styles.label}>Purpose of visit</Text>
                            <Text style={styles.value}>{date}</Text>
                        </View>
                        <View style={styles.equalColumn}>
                            <Text style={styles.label}>From Date</Text>
                            <Text style={styles.value}>{fromTime}</Text>
                        </View>
                        <View style={styles.equalColumn}>
                            <Text style={styles.label}>To Date</Text>
                            <Text style={styles.value}>{toTime}</Text>
                        </View>
                    </View>
                    <View style={styles.horizontalLine} />
                    <View style={styles.amountSection}>
                        <Text style={styles.sectionTitle}>Amount Details</Text>
                        <View style={styles.amountContainer}>
                            <View style={styles.amountBox}>
                                <Text style={styles.label}>Advance Received</Text>
                                <Text  style={styles.inputs}
                                    value={taskData.advanceAmount}
                                    onChangeText={(text) => {
                                        setTaskData({...taskData, advanceAmount: text});
                                    }}
                                >{advancepayment}</Text>
                            </View>
                        </View>
                    </View>
                </View>
            </ScrollView>
            <View style={styles.buttonContainer}>
                <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={handleReject}>
                    <Text style={styles.buttonText}>REJECT</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.approveButton]} onPress={handleApprove}>
                    <Text style={styles.buttonText}>APPROVE</Text>
                </TouchableOpacity>
                 <SuccessAlertWithImage
                    message={successModalMessage}
                    isVisible={isSuccessModalVisible}
                    onClose={() => setSuccessModalVisible(false)}
                />
                <ErrorAlertWithImage
                    message={errorModalMessage}
                    isVisible={isErrorModalVisible}
                    onClose={() => setErrorModalVisible(false)}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1,backgroundColor:'#ffff'},
    approvalContainer:{flex: 1,marginTop: 10,paddingHorizontal: 10,paddingBottom: 40},
    image: {width: 60,height: 60,borderRadius: 50},
    card: {borderRadius: 10,elevation: 0,height: 130,alignItems: 'center'},
    imageContainer: {alignItems: 'center',marginBottom: 5},
    profileContent: {alignItems: 'center'},
    userName: {fontWeight: 'bold',fontSize: 16,color:colors.primary},
    userDetails: {flexDirection: 'row',alignItems: 'center',marginTop: 2},
    label: {color: colors.primary,fontSize: 14,fontWeight: 'bold'},
    empID: {fontSize: 14,fontWeight: 'bold',marginLeft: 4,color:'#2E0C7D'},
    detailsRow: {flexDirection: 'row',justifyContent: 'space-between',marginVertical: 16,alignItems: 'center'},
    equalColumn: {flex: 1,alignItems: 'center',justifyContent: 'center'},
    detailsColumn: {flex: 1,alignItems: 'center'},
    value: {fontWeight: 'bold',fontSize: 14,marginTop: 6,color:'#2E0C7D'},
    horizontalLine: {height: 1,backgroundColor: colors.primary,marginVertical: 14},
    descriptionContent: {paddingVertical: 6},
    buttonContainer: {position: 'absolute',bottom: 6,left: 0,right: 0,flexDirection: 'row',justifyContent: 'space-evenly',paddingHorizontal: 10},
    button: {flex: 1,paddingVertical: 12,borderRadius: 8,alignItems: 'center',justifyContent: 'center',marginHorizontal: 1},
    cancelButton: {backgroundColor: '#FF6347'},
    approveButton: {backgroundColor: '#008080'},
    buttonText: {color: 'white',fontWeight: 'bold',fontSize: 14},
    toolbar:{flexDirection:'row',backgroundColor:colors.primary,height:50,alignItems:'center'},
    toolbarTitle:{color:'white',fontSize:16,fontWeight:'bold',marginLeft:10},
    backIcon:{height:18,width:20,marginLeft:10},
    amountSection:{marginVertical:5},
    sectionTitle:{fontSize:16,fontWeight:'bold',color:colors.primary,marginBottom:15},
    amountContainer:{gap:15},
    amountBox:{backgroundColor: '#f8f9fa',padding:15,borderRadius:10},
    inputs:{marginTop:10,marginLeft:8},
    modalBackground: {flex: 1,justifyContent: 'center',alignItems: 'center',backgroundColor: 'rgba(0, 0, 0, 0.5)'},
    modalContainers: {width: 300,padding: 8,backgroundColor: 'white',borderRadius: 10,alignItems: 'center'},
    tickImage: {width: 45,height: 45,marginBottom: 15},
    successMessage: {fontSize: 16,fontWeight: 'bold',color: 'green',marginBottom: 20},
    errorMessage: {fontSize: 16,fontWeight: 'bold',color: 'red',marginBottom: 20},
    closeButtons: {paddingVertical: 10,paddingHorizontal:24,backgroundColor: colors.primary,borderRadius: 8},
});
