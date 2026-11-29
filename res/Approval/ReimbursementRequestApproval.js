/* eslint-disable no-alert */
/* eslint-disable no-undef */

/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState,useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity,TextInput} from 'react-native';
import { Card, Image } from 'react-native-elements';
import FastImage from 'react-native-fast-image';
import colors from '../colors/colors';
import { useNavigation } from '@react-navigation/native';
import { ScrollView } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Modal, Image as RNImage } from 'react-native';
import { useCallback } from 'react';
import { IP } from '../Common/Common';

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

const images = {
    profile: require('../Image/hr-resigned-employee.png'),
};

export default function ReimbursementRequestApproval({ route,navigation }){
    const { leaveData } = route.params;
    const [localipaddress, setLocalIpAddress] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
    const [isModalVisible, setModalVisible] = useState(false);
    const [imageList, setImageList] = useState([]);
        const [isSuccessModalVisible, setSuccessModalVisible] = useState('');
        const [isErrorModalVisible, setErrorModalVisible] = useState('');
        const [successModalMessage, setSuccessModalMessage] = useState('');
        const [errorModalMessage, setErrorModalMessage] = useState('');
    const{
    FirstName:employeeName,
    EmpNo:empId,
    ClientName: leaveType,
    TransNo: totalHours,
    Description:description,
    FromDate: fromdate,
    ToDate: todate,
    AdvancePayment: advancepayment,
    BalancePayment:balancepayment,
    TotalPayment:totalpayment,
    ImagePath:imagepath } = leaveData;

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

    // useEffect(() => {
    //   const clearBadServerDetails = async () => {
    //     await AsyncStorage.removeItem('serverDetails');
    //     console.log('Cleared corrupted serverDetails from AsyncStorage');
    //   };
    //   clearBadServerDetails();
    // }, []);
    const handleApprove = async () => {
        const status = 1;
        await submitApproval(status);
    };
    const handleReject = async () => {
        const status = -1;
        await submitApproval(status);
    };

    useEffect(() => {
        const fetchServerDetails = async () => {
        try {
            const serverDetails = await AsyncStorage.getItem('serverDetails');
            if (serverDetails) {
            const parsedDetails = JSON.parse(serverDetails);
            setLocalIpAddress(parsedDetails.localipaddress);
            const ip = parsedDetails.localipaddress;

            //   if (leaveData?.ImagePath) {
            //     const fullPath = leaveData.ImagePath;
            //     const filePaths = fullPath.split(',');
            //     const imageUrls = filePaths.map((path) => {
            //     // const fileName = path.split(/[/\\]/).pop();
            //     const fileName = path.trim().split(/[/\\]/).pop();
            //     return `http://${ip}:5000/hrimages/${fileName}`;
            //     });
            //     console.log(imageUrls);
            //     setImageList([imageUrls]);
            //   }
            if (leaveData?.ImagePath) {
                const paths = leaveData.ImagePath.split(',').map(p => p.trim()).filter(Boolean);
                const urls = paths.map(path => {
                const fileName = path.split(/[/\\]/).pop();
                return `${ip}:5000/hrimages/${fileName}`;
                });
                console.log('Final image URLs:', urls);
                setImageList(urls);
            }
            }
        } catch (error) {
            console.error('Error fetching local IP:', error);
        }
        };
        fetchServerDetails();
    }, []);

    const submitApproval = async (approvedStatus) => {
        if (!IP) {
            Alert.alert('Error', 'Missing server details or user info.');
            return;
        }
        try {
          const response = await fetch(`${IP}:5000/api/approve-reimbursement_request`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              empNo: empId,
              requestno: leaveData.RequestNo,
              requestdate: leaveData.RequestDate,
              clientname:leaveType,
              approvedStatus:approvedStatus,
            }),
          });

        const data = await response.json();
        if (response.ok) {
            if (approvedStatus === 1) {
                setSuccessModalMessage('Reimbursement approved successfully!');
                setSuccessModalVisible(true);
                setTimeout(() => {
                    navigation.goBack();
                }, 2000);
            } else if (approvedStatus === -1) {
                setErrorModalMessage('Reimbursement Rejected!');
                setErrorModalVisible(true);
                setTimeout(() => {
                    navigation.goBack();
                }, 2000);
            }
        } else {
            alert('Error', data.message || 'Failed to approve reimbursement');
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
                <Text style={styles.toolbarTitle}>Balance Approval</Text>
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
                            <Text style={styles.value}>{description}</Text>
                        </View>
                        <View style={styles.equalColumn}>
                            <Text style={styles.label}>From Date</Text>
                            <Text style={styles.value}>{fromdate}</Text>
                        </View>
                        <View style={styles.equalColumn}>
                            <Text style={styles.label}>To Date</Text>
                            <Text style={styles.value}>{todate}</Text>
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
                            <View style={styles.amountBox}>
                                <Text style={styles.label}>Balance Amount</Text>
                                <Text  style={styles.inputs}
                                    value={taskData.advanceAmount}
                                    onChangeText={(text) => {
                                        setTaskData({...taskData, advanceAmount: text});
                                    }}
                                >{balancepayment}</Text>
                            </View>
                            <View style={styles.amountBox}>
                                <Text style={styles.label}>Total Amount</Text>
                                <Text  style={styles.inputs}
                                    value={taskData.advanceAmount}
                                    onChangeText={(text) => {
                                        setTaskData({...taskData, advanceAmount: text});
                                    }}
                                >{totalpayment}</Text>
                            </View>
                        </View>
                    </View>
                    <View style={styles.imageSection}>
                        <Text style={styles.sectionTitle}>Bill Image</Text>
                        <View style={styles.imageContents}>
                            <ScrollView
                                horizontal
                                style={styles.imageScrollView}
                                showsHorizontalScrollIndicator={false}>
                                {imageList.map((image, index) => (
                                typeof image === 'string' && image.startsWith('http') ? (
                                    <TouchableOpacity key={index} onPress={() => {
                                        setSelectedImage(image);
                                        setModalVisible(true);
                                    }}>
                                        <FastImage
                                            source={{ uri: image }}
                                            style={styles.billImage}
                                            resizeMode={FastImage.resizeMode.cover}
                                        />
                                    </TouchableOpacity>
                                ) : null
                                ))}
                            </ScrollView>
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

           {isModalVisible && selectedImage && (
            <Modal visible={isModalVisible} transparent={true}>
                <View style={styles.modalContainer}>
                    <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
                        <Image source={require('../Image/cancelicon.png')} style={styles.backIcon} />
                    </TouchableOpacity>
                    <FastImage
                        source={{ uri: selectedImage }}
                        style={styles.fullscreenImage}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                </View>
            </Modal>
        )}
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
    horizontalLine: {height: 1,backgroundColor: '#2E0C7D',marginVertical: 14},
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
    imageSection: {marginTop: 20},
    imageContents:{marginTop: 1,flexDirection:'row'},
    billImage: {width: 100,height: 100,borderRadius: 8,flexDirection:'row',margin: 10},
    modalContainer: {flex: 1,backgroundColor: 'rgba(0, 0, 0, 0.95)',justifyContent: 'center',alignItems: 'center',flexDirection:'row',position: 'relative'},
    fullscreenImage: {width: '100%',height: '100%',flexDirection:'row'},
    closeButton: {position: 'absolute',top: 30,right: 20,zIndex: 1},
    modalBackground: {flex: 1,justifyContent: 'center',alignItems: 'center',backgroundColor: 'rgba(0, 0, 0, 0.5)'},
    modalContainers: {width: 300,padding: 8,backgroundColor: 'white',borderRadius: 10,alignItems: 'center'},
    tickImage: {width: 45,height: 45,marginBottom: 15},
    successMessage: {fontSize: 16,fontWeight: 'bold',color: 'green',marginBottom: 20},
    errorMessage: {fontSize: 16,fontWeight: 'bold',color: 'red',marginBottom: 20},
    closeButtons: {paddingVertical: 10,paddingHorizontal:24,backgroundColor: colors.primary,borderRadius: 8},
});
