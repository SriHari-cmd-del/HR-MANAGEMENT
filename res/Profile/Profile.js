

/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useMemo,useEffect } from 'react';
import { StyleSheet, View, Text, ImageBackground, TouchableOpacity, ScrollView,Alert,Dimensions } from 'react-native';
import { Card, Image } from 'react-native-elements';
import colors from '../colors/colors';
import { LineChart, PieChart } from 'react-native-chart-kit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { color } from 'react-native-elements/dist/helpers';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import {PermissionsAndroid, Platform} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { IP } from '../Common/Common';

const images = {
    back: require('../Image/back.png'),
    edit: require('../Image/edit.png'),
    user: require('../Image/hr-resigned-employee.png'),
    background: require('../Image/newbg.jpg'),
    plus: require('../Image/fab.png'),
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

export default function Profile() {
    const [selectedTab, setSelectedTab] = useState('Profile');
    const [localIpAddress, setLocalIpAddress] = useState('');
    const [userDetails, setUserDetails] = useState(null);
    const [empDetails, setEmpDetails] = useState(null);
    const [profileImage, setProfileImage] = useState(images.user);
    const navigation = useNavigation();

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
        if (IP) {
            console.log('Fetching profile with IP:', IP);
            fetchUserProfile();
        } else {
            console.log('Waiting for localIpAddress...');
        }
    }, [IP]);

    useEffect(() => {
        const fetchUserDetails = async () => {
            try {
                const storedUserDetails = await AsyncStorage.getItem('UserDetails');
                console.log('Raw UserDetails from AsyncStorage:', storedUserDetails);
                if (storedUserDetails) {
                    const parsedDetails = JSON.parse(storedUserDetails);
                    setEmpDetails(parsedDetails);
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

    const fetchUserProfile = async () => {
        try {
            const empNo = String(empDetails?.EmpNo);
            if (!empNo) {
                Alert.alert('Error', 'Employee Number is missing.');
                return;
            }
            const API_URL = `${IP}/profilehr?EmpNo=${empNo}`;
            console.log('API URL:', API_URL);
            const response = await fetch(API_URL);
            const text = await response.text();
            console.log('Raw API Response:', text);
            let result;
            try {
                result = JSON.parse(text);
            } catch (jsonError) {
                console.error('JSON Parse Error:', jsonError);
                return;
            }
            console.log('Parsed API Response:', result);
            if (!result || typeof result !== 'object' || !result.success || !result.data) {
                console.log('API response does not have expected format.');
                return;
            }
            console.log('Setting userDetails:', result.data);
            setUserDetails(Array.isArray(result.data) ? result.data[0] : result.data);
        } catch (error) {
            console.error('Error fetching profile:', error);
            Alert.alert('Error', 'Failed to fetch profile data.');
        }
    };

    useEffect(() => {
        console.log('Updated userDetails:', userDetails);
    }, [userDetails]);

    const getImageUri = (photoPath) => {
        if (!photoPath) {return null;}
        const fileName = photoPath.split(/[\\/]/).pop();
        return `${IP}:5000/images/${fileName}`;
    };
    const userData = useMemo(() => ({
        name: userDetails?.FirstName || 'N/A',
        designation: userDetails?.Designation || 'N/A',
        employeeId: userDetails?.EmpNo || 'N/A',
        firstName: userDetails?.FirstName || 'N/A',
        lastName:userDetails?.LastName || 'N/A',
        dob: userDetails?.BirthDate || 'N/A',
        bloodGroup: userDetails?.BloodGroup || 'N/A',
        gender: userDetails?.Gender || 'N/A',
        nationality: userDetails?.Nationality || 'N/A',
        email: userDetails?.mailid || 'N/A',
        mobile: userDetails?.EmployeeMobile || 'N/A',
        currentAddress: userDetails?.Address1 || 'N/A',
        permanentAddress: userDetails?.Address2 || 'N/A',
        workingUnit: userDetails?.WorkingUnit || 'N/A',
        department: userDetails?.DeptName || 'N/A',
        doj: userDetails?.DOJ || 'N/A',
        Photo_Path:userDetails?.Photo_Path,
    }), [userDetails]);

    const statisticsData = useMemo(() => ({
        performanceData: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                data: [65, 72, 78, 85, 82, 85],
                color: (opacity = 1) => `rgba(0, 128, 128, ${opacity})`,
                strokeWidth: 2,
            }],
        },
        projectDistribution: [
            {
                name: 'Completed',
                population: 7,
                color: '#008080',
                legendFontColor: '#7F7F7F',
                legendFontSize: 12,
            },
            {
                name: 'In Progress',
                population: 2,
                color: '#c8e3db',
                legendFontColor: '#7F7F7F',
                legendFontSize: 12,
            },
            {
                name: 'Pending',
                population: 1,
                color: '#f0f0f0',
                legendFontColor: '#7F7F7F',
                legendFontSize: 12,
            },
        ],
    }), []);

    const renderTabContent = () => {
        switch (selectedTab) {
            case 'Profile':
                return (
                    <>
                        <InfoCard title="General Info" style={styles.title} >
                           <View style={styles.infoColumn}>
                                 <Text style={styles.generalLabel}>First Name</Text>
                                    <Text style={styles.generalValue}>{userData.firstName}</Text>

                                    <Text style={styles.generalLabel}>Last Name</Text>
                                    <Text style={styles.generalValue}>{userData.lastName}</Text>

                                    <Text style={styles.generalLabel}>Date of Birth</Text>
                                    <Text style={styles.generalValue}>{userData.dob}</Text>

                                    <Text style={styles.generalLabel}>Blood Group</Text>
                                    <Text style={styles.generalValue}>{userData.bloodGroup}</Text>

                                    <Text style={styles.generalLabel}>Gender</Text>
                                    <Text style={styles.generalValue}>{userData.gender}</Text>

                                    <Text style={styles.generalLabel}>Nationality</Text>
                                    <Text style={styles.generalValue}>{userData.nationality}</Text>
                           </View>
                        </InfoCard>
                        <InfoCard title="Contact Info">
                            <View style={styles.infoColumn}>
                            <Text style={styles.generalLabel}>Email: </Text>
                            <Text style={styles.contactValue}>{userData.email}</Text>
                            <Text style={styles.generalLabel}>Mobile No: </Text>
                            <Text style={styles.contactValue}>{userData.mobile}</Text>
                            <Text style={styles.generalLabel}>Current Address: </Text>
                            <Text style={styles.contactValue}>{userData.currentAddress}</Text>
                            <Text style={styles.generalLabel}>Permanent Address: </Text>
                            <Text style={styles.contactValue}>{userData.permanentAddress}</Text>
                            </View>
                        </InfoCard>
                    </>
                );
            case 'Work':
                return (
                    <InfoCard title="Work Information">
                        <Text style={styles.generalLabel}>Company: </Text>
                        <Text style={styles.generalValue}>{userData.workingUnit}</Text>
                        <Text style={styles.generalLabel}>Department: </Text>
                        <Text style={styles.generalValue}>{userData.department}</Text>
                        <Text style={styles.generalLabel}>Joining Date: </Text>
                        <Text style={styles.generalValue}>{userData.doj}</Text>
                    </InfoCard>
                );
                //   case 'Statistic':
                // return (
                //     <>
                //         <InfoCard title="Performance Trend">
                //             <View style={styles.chartContainer}>
                //                 <LineChart
                //                     data={statisticsData.performanceData}
                //                     width={screenWidth * 0.85}
                //                     height={220}
                //                     chartConfig={chartConfig}
                //                     bezier
                //                     style={styles.chart}
                //                 />
                //             </View>
                //         </InfoCard>
                //         <InfoCard title="Project Distribution">
                //             <View style={styles.chartContainer}>
                //                 <PieChart
                //                     data={statisticsData.projectDistribution}
                //                     width={screenWidth * 0.85}
                //                     height={220}
                //                     chartConfig={chartConfig}
                //                     accessor="population"
                //                     backgroundColor="transparent"
                //                     paddingLeft="15"
                //                     style={styles.chart}
                //                 />
                //             </View>
                //         </InfoCard>
                //     </>
                // );
            default:
            return null;
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
                <View style={styles.profileHeader}>
                    <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButto}>
                        <Image source={images.back} style={styles.backButton} />
                    </TouchableOpacity>
                    <Text style={styles.profileHeaderText}>Profile</Text>
                </View>
                <Card containerStyle={styles.profileCard}>
                    <View style={styles.userInfo}>
                        <Image
                            source={
                            userData.Photo_Path && userData.Photo_Path !== ''
                            ? { uri: getImageUri(userData.Photo_Path) }
                            : userData.Gender === 'Female'
                            ? require('../Image/women.png')
                            : require('../Image/men.png')}
                            style={styles.employeeImage}
                            resizeMode="cover"
                        />
                        <View style={styles.userDetails}>
                            <Text style={styles.label}>
                                Name: <Text style={styles.userData}>{userData.name}</Text>
                            </Text>
                            <Text style={styles.label}>
                                Designation: <Text style={styles.userData}>{userData.designation}</Text>
                            </Text>
                            <Text style={styles.label}>
                                Employee ID: <Text style={styles.userData}>{userData.employeeId}</Text>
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
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 , marginBottom: 40,backgroundColor:'#f2e8fc' },
    profileHeader: { flexDirection: 'row', padding: 10 , marginTop: 10 },
    profileHeaderText: { marginLeft: 10 , fontSize: 18,color:colors.primary,fontWeight:'bold' },
    backButton: { width: 24 , height: 24, marginTop: 1  },
    profileCard: { width: '90%' , borderRadius: 10 , elevation: 5 },
    userInfo: { flexDirection: 'row' , alignItems: 'center' },
    userDetails: { flex: 1  },
    label: { fontSize: 14 , marginRight: 5 , color: colors.primary,fontWeight:'bold' },
    labels:{fontWeight:'bold', fontSize: 14 ,  color: colors.primary},
    selectionCard: { width: '90%' , borderRadius: 10 , elevation: 0 },
    contents: { flexDirection: 'row' , justifyContent: 'space-between' },
    generalCard: { borderRadius: 6 , elevation: 0 , width: '90%' },
    generalInfoHeader: { flexDirection: 'row' , justifyContent: 'space-between' },
    generalLabel: { fontSize: 14 , color: colors.primary,fontWeight:'bold' },
    edit: { flexDirection: 'row' },
    userData:{color:'#2E0C7D'},
    editIcon: { height: 20 , width: 20 , marginRight: 4 },
    tabButton: { padding: 10 , borderRadius: 5 },
    activeTab: { backgroundColor: colors.secondary },
    horizontalLine: { height: 1 , backgroundColor: colors.primary , marginVertical: 8 },
    infoColumn: { flexDirection: 'column' , alignItems: 'flex-start' , gap: 4 },
    generalValue: { fontSize: 14 , color: '#2E0C7D' , marginBottom: 8 },
    contactValue:{ fontSize: 14 , color: '#2E0C7D' , marginBottom: 8 },
    Info:{ color: colors.primary , fontWeight:'bold',fontFamily: 'serif' },
    backgroundImage:{ flex:1 , resizeMode: 'cover'},
    chartContainer: { alignItems: 'center' , marginVertical: 10 , paddingHorizontal: 10 },
    chart: { marginVertical: 8 , borderRadius: 16 },
    metricsContainer: { justifyContent: 'space-around' , marginVertical: 10 , paddingHorizontal: 10 },
    metricBox: { alignItems: 'center' , padding: 10 , borderRadius: 8 , minWidth: screenWidth * 0.25 },
    metricValue: { fontSize: 24 , fontWeight: 'bold' , color: '#008080' },
    metricLabel: { fontSize: 14 , color: '#666' , marginTop: 5 , textAlign: 'center' },
    imageWrapper: {position: 'relative',width: 100,height: 100,alignItems: 'center',justifyContent: 'center'},
    placeholder: {width: 100,height: 100,borderRadius: 40,borderWidth: 2,borderColor: '#ccc',alignItems: 'center',justifyContent: 'center',backgroundColor: '#f0f0f0'},
    placeholderText: {fontSize: 36,color: '#999'},
    placehold: {width: '100%',height: '100%',borderRadius: 60,justifyContent: 'center',alignItems: 'center'},
    placeholderTxt: {fontSize: 36,color: '#fff'},
    profileWrapper: {width: 90,height: 90,borderRadius: 60,overflow: 'hidden',alignSelf: 'center',position: 'relative',justifyContent: 'center',alignItems: 'center'},
    userIcon: {width: 60,height: 60,marginRight:10},
    plusIconWrapper: {position: 'relative',bottom: 14,left:20,backgroundColor: '#fff',borderRadius: 10,padding: 2},
    plusIcon: {width: 12,height: 12},
    employeeImage:{height:70,width:70,borderRadius:70,marginRight:10},
});
