import React, { useState, useMemo,useEffect } from 'react';
import { StyleSheet, View, Text, ImageBackground, TouchableOpacity, ScrollView,Alert,Dimensions, TextInput } from 'react-native';
import { Card, Image } from 'react-native-elements';
import colors from '../colors/colors';
import { LineChart, PieChart } from 'react-native-chart-kit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { color } from 'react-native-elements/dist/helpers';
import { useNavigation } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import {PermissionsAndroid, Platform} from 'react-native';
import { IP } from '../Common/Common';

const images = {
    back: require('../Image/back.png'),
    edit: require('../Image/edit.png'),
    user: require('../Image/hr-resigned-employee.png'),
    plus: require('../Image/switch-camera.png'),
    background: require('../Image/newbg.jpg'),
};

const InfoCard = ({ title, children, onEdit }) => (
    <Card containerStyle={styles.generalCard}>
        <View style={styles.generalInfoHeader}>
            <Text style={styles.Info}>{title}</Text>
            {onEdit && (
                <TouchableOpacity style={styles.edit} onPress={onEdit}>
                    <Image source={images.edit} style={styles.editIcon} />
                    <Text style={styles.Info}>Edit</Text>
                </TouchableOpacity>
            )}
        </View>
        <View style={styles.horizontalLine} />
        {children}
    </Card>
);

const screenWidth = Dimensions.get('window').width;
const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo:'#ffffff',
    color: (opacity = 1) => `rgba(0, 128, 128, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
};
export default function EmployeeProfile({ route,navigation }) {
    const { employeeDetails } = route.params;
    const [selectedTab, setSelectedTab] = useState('Profile');
    const [localIpAddress, setLocalIpAddress] = useState('');
    const [userDetails, setUserDetails] = useState('');
    const [empDetails, setEmpDetails] = useState(null);
    // const navigation = useNavigation();
    const [insider, setInsider] = useState(true);
    const[outsider, setOutsider] = useState(false);
    const[active,setActive] = useState(true);
    const [inActive,setInActive] = useState(false);
    const [checked, setChecked] = useState(false);
    const [profileImage, setProfileImage] = useState(images.user);
    const [imageData, setImageData] = useState(null);
    const [empNo, setEmpNo] = useState(employeeDetails?.EmpNo || '');
    const [firstName, setFirstName] = useState(employeeDetails?.FirstName || '');
    const [lastName, setLastName] = useState(employeeDetails?.LastName || '');
    const [gender, setGender] = useState(employeeDetails?.Gender || '');
    const [nationality, setNationality] = useState(employeeDetails?.Nationality || '');
    const [birthDate, setBirthDate] = useState(employeeDetails?.BirthDate || '');
    const [bloodGroup, setBloodGroup] = useState(employeeDetails?.BloodGroup || '');
    const [email, setEmail] = useState(employeeDetails?.mailid || '');
    const [mobile, setMobile] = useState(employeeDetails?.EmployeeMobile || '');
    const [address1, setAddress1] = useState(employeeDetails?.Address1 || '');
    const [address2, setAddress2] = useState(employeeDetails?.Address2 || '');
    const [deptname, setDeptName] = useState(employeeDetails?.DeptName || '');
    const [designame, setDesigName] = useState(employeeDetails?.DesignName || '');
    const [workingUnit, setWorkingUnit] = useState(employeeDetails?.workingUnit || '');
    const [doj, setDOJ] = useState(employeeDetails?.DOJ || '');




    const requestCameraPermission = async () => {
      try {
        if (Platform.OS === 'android') {
          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.CAMERA,
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          ]);

          return (
            granted['android.permission.CAMERA'] === PermissionsAndroid.RESULTS.GRANTED &&
            granted['android.permission.READ_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED
          );
        }
        return true;
      } catch (err) {
        console.warn(err);
        return false;
      }
    };
    const handleCameraLaunch = async () => {
        const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        Alert.alert('Permission Denied', 'Camera access is required.');
        return;
      }

      const options = {
        mediaType: 'photo',
        saveToPhotos: true,
      };

      launchCamera(options, (response) => {
        if (response.didCancel) {
            console.log('User cancelled image picker');
          } else if (response.errorCode) {
            console.log('ImagePicker Error: ', response.errorMessage);
          } else if (response.assets && response.assets.length > 0) {
            const selectedImage = response.assets[0];
            console.log('Image URI:', selectedImage.uri);
            // You can now set it to state
            setProfileImage({ uri: selectedImage.uri });
          }
        });
    };

    const handleGalleryLaunch = () => {
            const options = {
            mediaType: 'photo',
            };

            launchImageLibrary(options, (response) => {
                if (response.didCancel) {
                    console.log('User cancelled image picker');
                  } else if (response.errorCode) {
                    console.log('ImagePicker Error: ', response.errorMessage);
                  } else if (response.assets && response.assets.length > 0) {
                    const selectedImage = response.assets[0];
                    setProfileImage({ uri: selectedImage.uri });
                  }
                });
    };

    useEffect(() => {
        const fetchServerDetails = async () => {
        try {
        const serverDetails = await AsyncStorage.getItem('serverDetails');
            if (serverDetails) {
              const parsedDetails = JSON.parse(serverDetails);
              setLocalIpAddress(parsedDetails.localipaddress);
            }
        }catch (error) {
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
                    setEmpDetails(parsedDetails);
                    setUserDetails(parsedDetails);
                    console.log('Parsed UserDetails:', parsedDetails);
                }else {
                    console.log('No user details found in AsyncStorage');
                }
            } catch (error) {
                console.error('Error fetching user details:', error);
            }
        };
        fetchUserDetails();
    }, []);




    useEffect(() => {
        if (employeeDetails) {
          setFirstName(employeeDetails.FirstName || 'N/A');
          setLastName(employeeDetails.LastName || 'N/A');
          setGender(employeeDetails.Gender || 'N/A');
          setNationality(employeeDetails.Nationality || 'N/A');
          setBirthDate(employeeDetails.BirthDate || 'N/A');
          setBloodGroup(employeeDetails.BloodGroup || 'N/A');
          setEmail(employeeDetails.mailid || 'N/A');
          setMobile(employeeDetails.EmployeeMobile || 'N/A');
          setAddress1(employeeDetails.Address1 || 'N/A');
          setAddress2(employeeDetails.Address2 || 'N/A');
          setEmpNo(employeeDetails.EmpNo || 'N/A');
          setDeptName(employeeDetails.DeptName || 'N/A');
          setDesigName(employeeDetails.DesignName || 'N/A');
          setWorkingUnit(employeeDetails.workingUnit || 'N/A');
          setProfileImage(employeeDetails.Photo_Path);


        }
      }, [employeeDetails]);

      useEffect(() => {
        if (employeeDetails?.Photo_Path && IP) {
          const fileName = employeeDetails.Photo_Path.replace(/\\/, '/').split('/').pop();
          const uri = `${IP}:5000/images/${fileName}`;
          setProfileImage({ uri });
        } else {
            setProfileImage(
                employeeDetails?.Gender === 'Female'
                  ? require('../Image/women.png')
                  : require('../Image/men.png')
              );
        }
      }, [employeeDetails, IP]);

    const renderTabContent = () => {
        switch (selectedTab) {
            case 'Profile':
            return (
                <>
                    <InfoCard title="General Info" style={styles.title} >
                        <View style={styles.infoColumn}>
                            <Text style={styles.generalLabel}>First Name</Text>
                            <TextInput style={styles.generalValue}value={firstName} onChangeText={setFirstName} />
                            <Text style={styles.generalLabel}>Last Name</Text>
                            <TextInput style={styles.generalValue} value={lastName} onChangeText={setLastName} />
                            <Text style={styles.generalLabel}>Emp ID</Text>
                            <TextInput style={styles.generalValue} value={empNo?.toString() || ''} onChangeText={setEmpNo} />
                            <Text style={styles.generalLabel}>Date of Birth</Text>
                            <TextInput style={styles.generalValue} value={birthDate} onChangeText={setBirthDate} />
                            <Text style={styles.generalLabel}>Blood Group</Text>
                            <TextInput style={styles.generalValue} value={bloodGroup} onChangeText={setBloodGroup} />
                            <Text style={styles.generalLabel}>Gender</Text>
                            <TextInput style={styles.generalValue} value={gender} onChangeText={setGender} />
                            <Text style={styles.generalLabel}>Nationality</Text>
                            <TextInput style={styles.generalValue} value={nationality} onChangeText={setNationality} />
                        </View>
                        </InfoCard>
                    <InfoCard title="Contact Info">
                        <View style={styles.infoColumn}>
                            <Text style={styles.generalLabel}>Email: </Text>
                            <TextInput style={styles.contactValue}value={email} onChangeText={setEmail} />
                            <Text style={styles.generalLabel}>Mobile No: </Text>
                            <TextInput style={styles.contactValue}value={mobile} onChangeText={setMobile} />
                            <Text style={styles.generalLabel}>Current Address: </Text>
                            <TextInput style={styles.contactValue}value={address1} onChangeText={setAddress1} />
                            <Text style={styles.generalLabel}>Permanent Address: </Text>
                            <TextInput style={styles.contactValue}value={address2} onChangeText={setAddress2} />
                        </View>
                    </InfoCard>
                    <InfoCard title="Status Info">
                        <Text style={styles.title}>Type</Text>
                        <View style={styles.checkboxRow}>
                            <View style={styles.checkboxItem}>
                                <TouchableOpacity
                                    style={[styles.customCheckbox, insider && styles.checkedBox]}
                                    onPress={() => {
                                        setInsider(!insider);
                                        if (!insider) {setOutsider(false);}
                                    }}
                                    >
                                    {insider && <Text style={styles.checkmark}>✓</Text>}
                                </TouchableOpacity>
                                <Text style={styles.checkboxtext}>Insider</Text>
                            </View>
                            <View style={styles.checkboxItem}>
                                <TouchableOpacity
                                    style={[styles.customCheckbox, outsider && styles.checkedBox]}
                                    onPress={() => {
                                        setOutsider(!outsider);
                                        if (!outsider) {setInsider(false);}
                                    }}
                                >
                                {outsider && <Text style={styles.checkmark}>✓</Text>}
                                </TouchableOpacity>
                                <Text style={styles.checkboxtext}>Outsider</Text>
                            </View>
                        </View>
                        <Text style={styles.titles}>Status</Text>
                        <View style={styles.checkboxRow}>
                            <View style={styles.checkboxItem}>
                                <TouchableOpacity
                                    style={[styles.customCheckbox, active && styles.checkedBox]}
                                    onPress={() => {
                                    setActive(!active);
                                    if (!active) {setInActive(false);}
                                    }}
                                    >
                                    {active && <Text style={styles.checkmark}>✓</Text>}
                                </TouchableOpacity>
                                <Text style={styles.checkboxtext}>Active</Text>
                            </View>
                            <View style={styles.checkboxItem}>
                                <TouchableOpacity
                                    style={[styles.customCheckbox, inActive && styles.checkedBox]}
                                    onPress={() => {
                                        setInActive(!inActive);
                                        if (!inActive) {setActive(false);}
                                    }}
                                    >
                                    {inActive && <Text style={styles.checkmark}>✓</Text>}
                                </TouchableOpacity>
                                <Text style={styles.checkboxtext}>In Active</Text>
                            </View>
                        </View>
                    </InfoCard>

                </>
        );
            case 'Work':
                return (
                    <InfoCard title="Work Information">
                        <Text style={styles.generalLabel}>Company: </Text>
                        <TextInput style={styles.generalValue} value={workingUnit} onChangeText={setWorkingUnit} />
                        <Text style={styles.generalLabel}>Department: </Text>
                        <TextInput style={styles.generalValue} value={deptname} onChangeText={setDeptName} />
                        <Text style={styles.generalLabel}>Designation: </Text>
                        <TextInput style={styles.generalValue} value={designame} onChangeText={setDesigName} />
                        <Text style={styles.generalLabel}>Joining Date: </Text>
                        <TextInput style={styles.generalValue}  value={doj} onChangeText={setDOJ} />
                    </InfoCard>
                );
            default:
            return null;
        }
    };

    const handleupdateprofile = async () => {
        try {
          const subCatName = insider ? 'Insider' : (outsider ? 'Outsider' : '');
          if (!IP || !userDetails) {
            Alert.alert('Error', 'Missing server details or user info.');
            return;
          }

          const formData = new FormData();

          formData.append('emp_id', empNo);
          formData.append('SubCatName', subCatName);
          formData.append('FirstName', firstName);
          formData.append('LastName', lastName);
          formData.append('Gender', gender);
          formData.append('Nationality', nationality);
          formData.append('BirthDate', birthDate);
          formData.append('DOJ', doj);
          formData.append('DeptName', deptname);
          formData.append('Designation', designame);
          formData.append('EmployeeMobile', mobile);
          formData.append('BloodGroup', bloodGroup);
          formData.append('Address1', address1);
          formData.append('Address2', address2);
          formData.append('IsActive', active ? 'Yes' : 'No');

          if (profileImage && profileImage.uri) {
            const filename = profileImage.uri.split('/').pop();
            const match = /\.(\w+)$/.exec(filename || '');
            const type = match ? `image/${match[1]}` : 'image';

            formData.append('profile_image', {
              uri: profileImage.uri,
              type,
              name: filename,
            });
          }

          const response = await fetch(`${IP}/update_profile`, {
            method: 'POST',
            headers: {
              // Leave headers empty so React Native sets proper boundary
            },
            body: formData,
          });

          const text = await response.text();

          try {
            const data = JSON.parse(text);
            if (data.status) {
              Alert.alert('Success', 'Profile updated successfully');
            } else {
              Alert.alert('Failed', data.message || 'Update failed');
            }
          } catch (err) {
            console.error('Failed to parse response as JSON:', text);
            Alert.alert('Server Error', 'Unexpected server response. Check backend logs.');
          }

        } catch (error) {
          console.error('Network or server error:', error);
          Alert.alert('Error', 'Could not connect to server.');
        }
      };

    return (
       <View style={styles.container}>
            <ScrollView contentContainerStyle={{ flexGrow: 1}} keyboardShouldPersistTaps="handled">
               
                    <View style={styles.profilecontainer}>
                        <View style={styles.profileHeader}>
                                                <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButto}>
                                                    <Image source={images.back} style={styles.backButton} />
                                                </TouchableOpacity>
                            <Text style={styles.profileHeaderText}>Profile</Text>
                        </View>
                        <Card containerStyle={styles.profileCard}>
                            <View style={styles.userInfo}>
                                <TouchableOpacity onPress={() => {
                                    Alert.alert(
                                    'Choose Profile Picture',
                                    'Select an option',
                                    [
                                        { text: 'Camera', onPress: handleCameraLaunch },
                                        { text: 'Gallery', onPress: handleGalleryLaunch },
                                        { text: 'Cancel', style: 'cancel' },
                                    ],
                                    );
                                    <Image
                                        source={profileImage}
                                        style={styles.profileImage}
                                    />;
                                }}>
                                    <View style={styles.profileWrapper}>
                                        {profileImage ? (
                                            <Image source={profileImage} style={styles.userIcon} />
                                        ) : (
                                            <View style={styles.placehold}>
                                                <Text style={styles.placeholderTxt}>+</Text>
                                            </View>
                                        )}
                                           <View style={styles.plusIconWrapper}>
                                               <Image source={images.plus} style={styles.plusIcon} />
                                           </View>
                                    </View>
                                </TouchableOpacity>
                                <View style={styles.userDetails}>
                                    <Text style={styles.label}>
                                        Name: <Text style={styles.userData} >{employeeDetails.FirstName}</Text>
                                    </Text>
                                    <Text style={styles.label}>
                                        Designation: <Text style={styles.userData} >{employeeDetails.DesignName} </Text>
                                    </Text>
                                    <Text style={styles.label}>
                                        Employee ID: <Text style={styles.userData}>{employeeDetails.EmpNo}</Text>
                                    </Text>
                                </View>
                            </View>
                        </Card>
                        <Card containerStyle={styles.selectionCard}>
                            <View style={styles.contents}>
                                {['Profile', 'Work'].map((tab) => (
                                    <TouchableOpacity
                                        key={tab}
                                        style={[styles.tabButton, selectedTab === tab && styles.activeTab]}
                                        onPress={() => setSelectedTab(tab)}>
                                        <Text style={styles.labels}>{tab}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </Card>
                        {renderTabContent()}
                    </View>
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={[styles.button, styles.cancelButton]}>
                            <Text style={styles.buttonText}>CANCEL</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.button, styles.approveButton]} onPress={handleupdateprofile}>
                            <Text style={styles.buttonText}>SAVE</Text>
                        </TouchableOpacity>
                    </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1,backgroundColor:'#f2e8fc'},
    profileHeader: { flexDirection: 'row', padding: 10, marginTop: 10},
    profilecontainer:{marginBottom:60},
    profileImage: {width: 120,height: 120,borderRadius: 60,alignSelf: 'center', marginBottom: 10},
    toolbar:{flexDirection:'row',backgroundColor:colors.primary,height:50,alignItems:'center'},
    toolbarTitle:{color:'white',fontSize:16,marginLeft:10,fontWeight:'bold'},
    backIcon:{height:16,width:18,marginLeft:10,alignItems:'center',marginTop:4},
    profileHeaderText: { marginLeft: 10, fontSize: 18,fontWeight:'bold',color:colors.primary},
    buttonContainer: {position: 'absolute',bottom: 6,left: 0,right: 0,flexDirection: 'row',justifyContent: 'space-evenly',paddingHorizontal: 10},
    button: {flex: 1,paddingVertical: 12,borderRadius: 8,alignItems: 'center',justifyContent: 'center',marginHorizontal: 1},
    cancelButton: {backgroundColor: '#2E0C7D'},
    approveButton: {backgroundColor: colors.primary},
    buttonText: {color: 'white',fontWeight: 'bold',fontSize: 14},
    backButton: { width: 24, height: 24 },
    profileCard: { width: '90%', borderRadius: 10, elevation: 5},
    userInfo: { flexDirection: 'row', alignItems: 'center' },
    userDetails: { flex: 1, marginLeft: 10 },
    label: { fontSize: 14, marginRight: 5,  color: colors.primary,fontWeight:'bold'},
    labels:{fontWeight:'bold', fontSize: 14 ,  color: colors.primary},
    selectionCard: { width: '90%', borderRadius: 10, elevation: 0},
    contents: {flexDirection: 'row',justifyContent: 'center',alignItems: 'center',gap: 10},
    generalCard: { borderRadius: 6, elevation: 0, width: '90%'},
    generalInfoHeader: { flexDirection: 'row', justifyContent: 'space-between'},
    generalLabel: { fontSize: 14 , color: colors.primary,fontWeight:'bold' },
    edit: { flexDirection: 'row' },
    editIcon: { height: 20, width: 20, marginRight: 4 },
    tabButton: {padding: 10,borderRadius: 5,flex: 1,alignItems: 'center'},
    activeTab: {backgroundColor: colors.secondary,borderBottomWidth: 2,borderBottomColor: colors.primary},
    horizontalLine: { height: 1, backgroundColor: colors.primary, marginVertical: 8 },
    infoColumn: {flexDirection: 'column',alignItems: 'flex-start',gap:6},
    generalValue: { fontSize: 14,color: '#2E0C7D',padding: 0,paddingTop:3,paddingBottom:6,borderRadius: 5,flex: 2},
    contactValue:{ fontSize: 14,color: '#2E0C7D',padding: 1,paddingTop:3,paddingBottom:3,borderRadius: 5,flex: 2},
    Info:{color:colors.primary,fontWeight:'bold',fontFamily: 'serif'},
    backgroundImage:{flex:1,resizeMode: 'cover'},
    chartContainer: {alignItems: 'center',marginVertical: 10,paddingHorizontal: 10},
   chart: {marginVertical: 8,borderRadius: 16}, 
    metricsContainer: {justifyContent: 'space-around',marginVertical: 10,paddingHorizontal: 10},
    metricBox: {alignItems: 'center',padding: 10,borderRadius: 8,minWidth: screenWidth * 0.25},
    metricValue: {fontSize: 24,fontWeight: 'bold',color: '#008080'},
    metricLabel: {fontSize: 14,color: '#666',marginTop: 5,textAlign: 'center'},
    userData:{color:'#2E0C7D',fontWeight:'bold'},
    imageWrapper: {position: 'relative',width: 100,height: 100,alignItems: 'center',justifyContent: 'center'},
    placeholder: {width: 100,height: 100,borderRadius: 40,borderWidth: 2,borderColor: '#ccc',alignItems: 'center',justifyContent: 'center',backgroundColor: '#f0f0f0'},
    placeholderText: {fontSize: 36,color: '#999'},
    placehold: {width: '100%',height: '100%',borderRadius: 60,justifyContent: 'center',alignItems: 'center'},
    placeholderTxt: {fontSize: 36,color: '#fff'},
    profileWrapper: {width: 90,height: 100,borderRadius: 60,overflow: 'hidden',alignSelf: 'center',position: 'relative',justifyContent: 'center',alignItems: 'center'},
    userIcon: {width: 70,height: 70,marginTop: 10,borderRadius: 50,borderWidth:1,borderColor: colors.primary},
    plusIconWrapper: {position: 'relative',bottom: 14,left:20,backgroundColor: '#fff',borderWidth:2,borderColor: colors.primary,borderRadius:20,padding: 2},
    plusIcon: {width: 18,height: 18,tintColor:'black'},
    placeholderIcon: {width: 30,height: 30},
    inputRow: {flexDirection: 'row',alignItems: 'center'},
    title:{fontSize:14,color:colors.primary},
    titles:{fontSize:14,color:colors.primary,marginTop:10},
    checkboxRow: {flexDirection: 'row',alignItems: 'center'},
    checkbox: {height: 20,width: 20,borderRadius: 4},
    customCheckbox: {width: 20,height: 20,borderWidth: 2,borderColor: colors.primary,borderRadius: 4,justifyContent: 'center',alignItems: 'center'},
    checkedBox: {backgroundColor: colors.primary},
    checkmark: {color: 'white',fontSize: 14,fontWeight: 'bold'},
    checkboxItem: {flexDirection: 'row',alignItems: 'center',marginRight: 20,marginVertical: 5},
    checkboxtext: {marginLeft: 8,color: '#2E0C7D',fontSize: 14},
});
