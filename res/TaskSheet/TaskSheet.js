/* eslint-disable no-undef */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import { Card } from 'react-native-elements';
import { useNavigation } from '@react-navigation/native';
import colors from '../colors/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IP } from '../Common/Common';

export default function AdminScreen() {
    const navigation = useNavigation();
    const [localIpAddress, setLocalIpAddress] = useState('');
    const [userDetails, setUserDetails] = useState('');
    const [employeeCount,setEmployeeCount] = useState({});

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

    useEffect(() => {
        if (IP && userDetails) {
            console.log('Fetching department list with IP:', IP, 'and user:', userDetails.EmpNo);
            fetchEmployeeCount();
        } else {
            console.log('Skipping fetchDeptList - Missing IP or UserDetails');
        }
    }, [IP, userDetails]);

    const fetchEmployeeCount = async () => {
        try {
            if (!IP || !userDetails?.EmpNo) {
                console.log('Skipping employee fetch: Missing IP or Employee ID');
                return;
            }
            const emp_id = String(userDetails.EmpNo);
            console.log(`Fetching employees for Emp ID: ${emp_id}`);
            let apiUrl = `${IP}/employee_count?emp_id=${emp_id}`;

            const response = await fetch(apiUrl);
            const text = await response.text();
            console.log('Raw Employee API Response:', text);

            let result;
            try {
                result = JSON.parse(text);
            } catch (jsonError) {
                console.error('JSON Parse Error:', jsonError);
                return;
            }
            console.log('Parsed Employee API Response:', result);
            if (!result || typeof result !== 'object' || !result.status || !Array.isArray(result.data)) {
                console.log('API response does not have expected format.');
                setEmployeeCount([]);
                return;
            }
            console.log('Setting Employee counts:', result.data);
            setEmployeeCount(result.data[0]);
        } catch (error) {
            console.error('Error fetching employee counts:', error);
            Alert.alert('Error', 'Failed to fetch employee counts.');
        }
    };

    const [statistics, setStatistics] = useState({
        totalEmployees: 150,
        presentToday: 142,
        onLeave: 5,
        permissions: 3,
    });

    const quickActions = [
        { id: 1, label1: 'Employee', label2: 'List', image: require('../Image/hr-ot-approval.png'), onPress: () => navigation.navigate('EmployeeList') },
        { id: 2, label1: 'Leave', label2: 'Approval', image: require('../Image/hr-ot-approval.png'), onPress: () => navigation.navigate('LeaveApproval') },
        { id: 3, label1: 'Permission', label2: 'Approval', image: require('../Image/hr-ot-approval.png'), onPress: () => navigation.navigate('PermissionApproval') },
        { id: 4, label1: 'OnDuty', label2: 'Approval', image: require('../Image/hr-ot-approval.png'), onPress:() => navigation.navigate('OnDutyApproval')  },
        { id: 5, label1: 'New', label2: 'Employee', image: require('../Image/hr-ot-approval.png'), onPress:() => navigation.navigate('NewEmployeeList')  },
        { id: 6, label1: 'Left', label2: 'Employee', image: require('../Image/hr-ot-approval.png'), onPress:() => navigation.navigate('LeftEmployeeList')  },
        { id: 7, label1: 'Employee', label2: 'Overview', image: require('../Image/hr-ot-approval.png'), onPress:() => navigation.navigate('EmployeeOverview')  },
    ];
    const quickAction = [
        { id: 1, label1: 'Advance Amount', label2: 'Approval', image: require('../Image/hr-ot-approval.png'), onPress:() => navigation.navigate('ReimbursementAdvanceMain') },
        { id: 2, label1: 'Balance Amount', label2: 'Approval', image: require('../Image/hr-ot-approval.png'), onPress:() => navigation.navigate('ReimbursementRequestMain')  },
    ];
    const renderQuickActions = () => (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
            <Card containerStyle={styles.quickActionsCard}>
                <Text style={styles.headerText}>Quick Actions</Text>
                <View style={styles.actionGrid}>
                    {quickActions.map((action) => (
                     <TouchableOpacity key={action.id} style={styles.actionButton} onPress={action.onPress}>
                        <Image source={action.image} style={styles.quickIcon} />
                        <Text style={styles.actionText}>{action.label1}</Text>
                        <Text style={styles.actionText}>{action.label2}</Text>
                    </TouchableOpacity>
                    ))}
                </View>
            </Card>
        </ScrollView>
    );
    const renderQuickAction = () => (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
            <Card containerStyle={styles.quickActionsCard}>
                <Text style={styles.headerText}>Reimbursement</Text>
                <View style={styles.actionGrid}>
                    {quickAction.map((action) => (
                     <TouchableOpacity key={action.id} style={styles.actionButtons} onPress={action.onPress}>
                        <Image source={action.image} style={styles.quickIcon} />
                        <Text style={styles.actionText}>{action.label1}</Text>
                        <Text style={styles.actionText}>{action.label2}</Text>
                    </TouchableOpacity>
                    ))}
                </View>
            </Card>
        </ScrollView>
    );
    const renderStatisticsCard = () => (
        <Card containerStyle={styles.card}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Employee Overview</Text>
            <View style={styles.horizontalLine} />
          </View>
          <View style={styles.statsDetails}>
            <View style={styles.Item}>
              <Image source={require('../Image/hr-ot-approval.png')} style={styles.Icon} />
              <Text style={styles.statNumbers}>{employeeCount.TotalEmployees}</Text>
              <Text style={styles.Labels}>Total Employee</Text>
            </View>
            <View style={styles.Item}>
              <Image source={require('../Image/hr-ot-approval.png')} style={styles.Icon} />
              <Text style={styles.statNumbers}>{employeeCount.NewEmployeesThisMonth}</Text>
              <Text style={styles.Labels}>New Employee</Text>
            </View>

            <View style={styles.Item}>
              <Image source={require('../Image/hr-ot-approval.png')} style={styles.Icon} />
              <Text style={styles.statNumbers}>{employeeCount.LeftEmployeesThisMonth}</Text>
              <Text style={styles.Labels}>Left Employee</Text>
            </View>
            <View style={styles.Item}>
              <Image source={require('../Image/hr-ot-approval.png')} style={styles.Icon} />
              <Text style={styles.presentNumbers}>{employeeCount.TotalPresent}</Text>
              <Text style={styles.Labels}>Present Today</Text>
            </View>

            <View style={styles.Item}>
              <Image source={require('../Image/hr-ot-approval.png')} style={styles.Icon} />
              <Text style={styles.leaveNumbers}>{employeeCount.TotalLeave}</Text>
              <Text style={styles.Labels}>On Leave</Text>
            </View>

            <View style={styles.Item}>
              <Image source={require('../Image/hr-ot-approval.png')} style={styles.Icon} />
              <Text style={styles.permissionNumbers}>{employeeCount.TotalPermission}</Text>
              <Text style={styles.Labels}>Permissions</Text>
            </View>
          </View>
        </Card>
      );

    return (
        <View style={styles.container}>
            <View style={styles.toolbar}>
                <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
                    <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Dashboard</Text>
            </View>
            <ScrollView>
                {renderStatisticsCard()}
                {renderQuickActions()}
                {renderQuickAction()}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1,backgroundColor:'#fff',marginBottom:60,padding:0},
    image: {height: '100%',width: '100%'},
    horizontalLine: {height: 2,backgroundColor: colors.primary,marginVertical: 8},
    headerTitle: {fontSize: 16,color: 'white',fontWeight: 'bold',marginTop:4},
    toolbar:{flexDirection:'row',backgroundColor:colors.primary,height:60,alignItems:'center'},
    backIcon:{height:18,width:10,marginLeft:10,marginTop:4,marginRight:14},
    satasDetails:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'},

    title: {flexDirection: 'column',marginLeft: 10},
    profile: {width: 40,height: 40,borderRadius: 20},
    card: {marginTop: 20,padding: 10,borderRadius: 10,elevation:0,backgroundColor:'#ffedff'},
    headerText:{fontSize: 14,fontWeight: 'bold',color:colors.primary,fontFamily: 'serif'},
    employeeCard: {padding: 10,marginVertical: 10,borderRadius: 8,elevation: 2},
    employeeRow: {flexDirection: 'row',alignItems: 'center'},
    employeeProfile: {width: 50,height: 50,borderRadius: 25},
    employeeInfo: {flex: 1,marginLeft: 15},
    employeeName: {fontSize: 16,fontWeight: 'bold',color: colors.primary},
    employeeDesignation: {fontSize: 14,color: '#666'},
    employeeDepartment: {fontSize: 12,color: '#888'},
    statusContainer: {paddingHorizontal: 10},
    statusText: {fontSize: 12,fontWeight: 'bold'},
    employeeListCard: {marginTop: 10,padding: 10,borderRadius: 10,elevation: 0,flex: 1},
    Text:{fontSize: 16,fontWeight: 'bold',color: colors.primary,marginLeft: 20,marginTop: 20,marginBottom:10},
    quickActionsCard: {marginTop: 10,padding: 10,borderRadius: 10},
    actionGrid: {flexDirection: 'row',justifyContent: 'space-around',padding: 10},
    actionButton: {width: 100,height: 100,padding: 10,backgroundColor: '#f8f8f8',borderRadius: 10,marginHorizontal: 8,alignItems: 'center',justifyContent: 'center'},
    actionButtons: {padding: 10, backgroundColor: '#f8f8f8', borderRadius: 10,marginHorizontal: 8,alignItems: 'center'},
    quickIcon: {height: 45,width: 45,alignSelf: 'center',marginBottom:6},
    actionText: {fontSize: 13,textAlign: 'center',color: '#2E0C7D',fontWeight: '600'},
    scrollContainer: {flexGrow: 1},
    tabContainer: { flexDirection: 'row', position: 'relative',  padding: 5 , alignItems: 'center'},
    tab: { flex: 1, alignItems: 'center', paddingVertical: 10 },
    tabIndicator: { position: 'absolute', width: '50%', height: '100%', backgroundColor: '#D09EE8', borderRadius: 20 },
    tabText: { fontSize: 14, color: '#333' },
    activeTabText: { color: '#000', fontWeight: 'bold' },
    taskCard: {flexDirection: 'row',alignItems: 'center',backgroundColor: '#ecf0f1',borderRadius: 10,padding: 12,marginBottom: 10,elevation: 3,borderLeftWidth: 6,borderRightWidth: 6,borderLeftColor: '#711A75',borderRightColor: '#711A75',marginTop:10},
    taskInfo: { flex: 1 },
    taskTitle: { fontSize: 16, fontWeight: 'bold', color: colors.primary },
    taskDesc: { fontSize: 14, color: '#666' },
    taskDate: { fontSize: 12, color: '#888' },
    status: { fontSize: 14, fontWeight: 'bold' },
    pending: { color: 'orange' },
    approved: { color: 'green' },
    fab: { position: 'absolute', right: 20, bottom: 130, backgroundColor: colors.primary },
    fabone:{position: 'absolute', right: 20, bottom: 70, backgroundColor: colors.primary },
    noData: { textAlign: 'center', fontSize: 16, color: '#888', marginTop: 20 },
    sheetTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10,color:colors.primary },
    sheetText: { fontSize: 16, marginBottom: 8, color: 'green' },
    closeButton: { alignSelf: 'center', marginBottom: 10, padding: 10, backgroundColor: '#E0E0E0', borderRadius: 8 },
    closeButtonText: { fontSize: 16, fontWeight: 'bold', color: colors.primary },
    bottomSheetContainer: { padding: 20, backgroundColor: '#ecf0f1' },
    statsDetails: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
},

Item: {
  width: '32%', // to fit 3 per row
  backgroundColor: '#f9f9f9',
  paddingVertical: 10,
  paddingHorizontal: 4,
  borderRadius: 12,
  alignItems: 'center',
  marginBottom: 10,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 2,
  elevation: 2,
},

Icon: {
  width: 40,
  height: 40,
  borderRadius: 10,
  marginBottom: 2,
},

Labels: {
  fontSize: 12,
  color: '#2E0C7D',
  fontWeight: '600',
  textAlign: 'center',
},

statNumbers: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#711A75',
  marginVertical: 2,
},

presentNumbers: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#4CAF50',
  marginVertical: 2,
},

leaveNumbers: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#FF9800',
  marginVertical: 2,
},

permissionNumbers: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#2196F3',
  marginVertical: 2,
},

   });
