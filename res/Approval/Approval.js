/* eslint-disable no-alert */
import React,{useState,useEffect} from 'react';
import { View, Text, StyleSheet, TouchableOpacity,Alert,Modal} from 'react-native';
import { Card, Image } from 'react-native-elements';
import FastImage from 'react-native-fast-image';
import colors from '../colors/colors';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

export default function Approval({ route,navigation }){
  const { leaveData } = route.params;
  const [localipaddress, setLocalIpAddress] = useState('');
  const [isSuccessModalVisible, setSuccessModalVisible] = useState('');
  const [isErrorModalVisible, setErrorModalVisible] = useState('');
  const [successModalMessage, setSuccessModalMessage] = useState('');
  const [errorModalMessage, setErrorModalMessage] = useState('');
  const{
    EmpName:employeeName,
    EmpNo:empId,
    LeaveType:leaveType,
    TotalDays:totalHours,
    Appliedon:date,
    FromDate:fromdate,
    ToDate:todate,
    LeaveDays:leavedays,
    LeaveDesc:description,
  } = leaveData;
  // const navigation = useNavigation();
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

  const submitApproval  = async (status) => {
    if (!IP) {
      Alert.alert('Error', 'Missing server details or user info.');
      return;
    }
    try {
      const response = await fetch(`${IP}:5000/api/approve-leave`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
        empNo: empId,
        fdate:fromdate,
        tdate:todate,
        leaveType: leaveType,
        leaveDays:  leavedays,
        status:status,
        }),
      });

      const data = await response.json();
      if (response.ok) {
            if (status === 1) {
                setSuccessModalMessage('Leave approved successfully!');
                setSuccessModalVisible(true);
                setTimeout(() => {
                    navigation.goBack();
                }, 2000);
            } else if (status === -1) {
                setErrorModalMessage('Leave rejected!');
                setErrorModalVisible(true);
                setTimeout(() => {
                    navigation.goBack();
                }, 2000);
            }
        } else {
            alert('Error', data.message || 'Failed to approve Leave');
            // setTimeout(() => {
            //     navigation.goBack(); // Navigate back after 2 seconds
            // }, 2000);
        }
    } catch (error) {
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
        <Text style={styles.toolbarTitle}>Leave Approval</Text>
      </View>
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
            <Text style={styles.label}>Date</Text>
            <Text style={styles.value}>{date}</Text>
          </View>
          <View style={styles.detailsColumn}>
            <Text style={styles.label}>Leave Type</Text>
            <Text style={styles.value}>{leaveType}</Text>
          </View>
          <View style={styles.detailsColumn}>
            <Text style={styles.label}>Leave Days</Text>
            <Text style={styles.value}>{leavedays}</Text>
          </View>
        </View>
        <View style={styles.horizontalLine} />
        <View style={styles.detailsRow}>
          <View style={styles.detailsColumn}>
            <Text style={styles.label}>Total Days Taken</Text>
            <Text style={styles.value}>{totalHours}</Text>
          </View>
          <View style={styles.detailsColumn}>
            <Text style={styles.label}>From Date</Text>
            <Text style={styles.value}>{fromdate}</Text>
          </View>
          <View style={styles.detailsColumn}>
            <Text style={styles.label}>To Date</Text>
            <Text style={styles.value}>{todate}</Text>
          </View>
        </View>
        <View style={styles.horizontalLine} />
        <View style={styles.descriptionContent}>
          <Text style={styles.label}>Description</Text>
          <Text style={styles.value}>{description}</Text>
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={[styles.button, styles.cancelButton]}onPress={handleReject}>
          <Text style={styles.buttonText}>REJECT</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.approveButton]}onPress={handleApprove}>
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
    container: {flex: 1},
    approvalContainer:{flex: 1,marginTop: 10,paddingHorizontal: 10,paddingBottom: 40},
    image: {width: 60,height: 60,borderRadius: 50},
    card: {borderRadius: 10,elevation: 0,height: 130,alignItems: 'center',backgroundColor: '#f3e1f7'},
    imageContainer: {alignItems: 'center',marginBottom: 5},
    profileContent: {alignItems: 'center'},
    userName: {fontWeight: 'bold',fontSize: 16,color: colors.primary},
    userDetails: {flexDirection: 'row',alignItems: 'center',marginTop: 2},
    label: {color: colors.primary,fontSize: 14,fontWeight: 'bold'},
    empID: {fontSize: 14,fontWeight: 'bold',marginLeft: 4,color:'#2E0C7D'},
    detailsRow: {flexDirection: 'row',justifyContent: 'space-between',marginVertical: 10},
    detailsColumn: {flex: 1,alignItems: 'center'},
    value: {fontWeight: 'bold',fontSize: 14,marginTop: 6,color:'#2E0C7D'},
    horizontalLine: {height: 1,backgroundColor: '#2E0C7D',marginVertical: 10},
    descriptionContent: {paddingVertical: 6},
    buttonContainer: {position: 'absolute',bottom: 6,left: 0,right: 0,flexDirection: 'row',justifyContent: 'space-evenly',paddingHorizontal: 10},
    button: {flex: 1,paddingVertical: 12,borderRadius: 8,alignItems: 'center',justifyContent: 'center',marginHorizontal: 1},
    cancelButton: {backgroundColor: '#FF6347'},
    approveButton: {backgroundColor: '#008080'},
    buttonText: {color: 'white',fontWeight: 'bold',fontSize: 14},
    toolbar:{flexDirection:'row',backgroundColor:colors.primary,height:60,alignItems:'center'},
    toolbarTitle:{color:'white',fontSize:16,fontWeight:'bold'},
    backIcon:{height:18,width:10,marginLeft:10,marginRight:14},
    modalBackground: {flex: 1,justifyContent: 'center',alignItems: 'center',backgroundColor: 'rgba(0, 0, 0, 0.5)'},
    modalContainers: {width: 300,padding: 8,backgroundColor: 'white',borderRadius: 10,alignItems: 'center'},
    tickImage: {width: 45,height: 45,marginBottom: 15},
    successMessage: {fontSize: 16,fontWeight: 'bold',color: 'green',marginBottom: 20},
    errorMessage: {fontSize: 16,fontWeight: 'bold',color: 'red',marginBottom: 20},
    closeButtons: {paddingVertical: 10,paddingHorizontal:24,backgroundColor: colors.primary,borderRadius: 8},
});
