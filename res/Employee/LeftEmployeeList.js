/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState,useEffect  } from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, ScrollView, FlatList,Alert } from 'react-native';
import { Card } from 'react-native-elements';
import colors from '../colors/colors';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IP } from '../Common/Common';

export default function LeftEmployeeList() {
    const navigation = useNavigation();
    const [department, setDepartment] = useState('select');
    const [designation, setDesignation] = useState('');
    const [localIpAddress, setLocalIpAddress] = useState('');
    const [userDetails, setUserDetails] = useState('');
    const [departmentlist, setDepartmentList] = useState([]);
    const [designationList, setDesignationList] = useState([]);
    const [employeeList, setEmployeeList] = useState([]);
    const departments = ['select', ...(departmentlist?.map(d => d.DeptName?.trim() || 'Unknown') || [])];
    console.log('Departments for Picker:', departments);

    const getImageUri = (photoPath) => {
        if (!photoPath) {return null;}
        const fileName = photoPath.split(/[\\/]/).pop();
        return `${IP}:5000/images/${fileName}`;
    };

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

    const fetchedDeptList = async () => {
        try {
            if (!IP || !userDetails?.EmpNo) {
                Alert.alert('Error', 'Missing server details or user info.');
                return;
            }
            const emp_id = String(userDetails.EmpNo);
            console.log('Employee ID:', emp_id);

            const response = await fetch(`${IP}/department_list?emp_id=${emp_id}`);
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
            if (!result || typeof result !== 'object' || !result.status || !Array.isArray(result.data)) {
                console.log('API response does not have expected format.');
                setDepartmentList([]);
                return;
            }
            console.log('Setting Department List:', result.data);
            setDepartmentList(prev => [...result.data]);
        } catch (error) {
            console.error('Error fetching department list:', error);
            Alert.alert('Error', 'Failed to fetch department list.');
        }
    };

    const fetchDesignationList = async () => {
        try {
            if (!IP || !userDetails?.EmpNo || !department || department === 'all') {
                setDesignationList([]);
                return;
            }
            const emp_id = String(userDetails.EmpNo);
            console.log(`Fetching designations for Emp ID: ${emp_id}, Department: ${department}`);
            const response = await fetch(`${IP}/designation_list?emp_id=${emp_id}&dept_name=${department}`);
            const text = await response.text();
            console.log('Raw Designation API Response:', text);
            let result;
            try {
                result = JSON.parse(text);
            } catch (jsonError) {
                console.error('JSON Parse Error:', jsonError);
                return;
            }
            console.log('Parsed Designation API Response:', result);
            if (!result || typeof result !== 'object' || !result.status || !Array.isArray(result.data)) {
                console.log('API response does not have expected format.');
                setDesignationList([]);
                return;
            }
            const designations = result.data.map(d => d.DesignName?.trim() || 'Unknown');
            console.log('Setting Designation List:', designations);
            setDesignationList(['all',...designations]);
        } catch (error) {
            console.error('Error fetching designation list:', error);
            Alert.alert('Error', 'Failed to fetch designation list.');
        }
    };

    const fetchEmployeeList = async () => {
        try {
            if (!IP || !userDetails?.EmpNo) {
                console.log('Skipping employee fetch: Missing IP or Employee ID');
                return;
            }
            const emp_id = String(userDetails.EmpNo);
            console.log(`Fetching employees for Emp ID: ${emp_id}, Department: ${department}, Designation: ${designation}`);
            let apiUrl = `${IP}/Leftemployee_list?emp_id=${emp_id}`;
            if (department !== 'select') {apiUrl += `&dept_name=${department}`;}
            if (designation !== 'select') {apiUrl += `&design_name=${designation}`;}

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
                setEmployeeList([]);
                return;
            }
            console.log('Setting Employee List:', result.data);
            setEmployeeList(result.data);
        } catch (error) {
            console.error('Error fetching employee list:', error);
            Alert.alert('Error', 'Failed to fetch employee list.');
        }
    };

    useEffect(() => {
        if (department && department !== 'select' && IP && userDetails?.EmpNo) {
            fetchDesignationList();
        } else {
            setDesignationList([]);
        }
    }, [department, IP, userDetails]);

    useEffect(() => {
        if (IP && userDetails) {
            console.log('Fetching department list with IP:', IP, 'and user:', userDetails.EmpNo);
            fetchedDeptList();
        } else {
            console.log('Skipping fetchDeptList - Missing IP or UserDetails');
        }
    }, [IP, userDetails]);

    useEffect(() => {
        console.log('Updated Department List in State:', JSON.stringify(departmentlist, null, 2));
    }, [departmentlist]);

    useEffect(() => {
        if (IP && userDetails?.EmpNo) {
            fetchEmployeeList();
        }
    }, [department, designation, IP, userDetails]);

    return (
        <View style={styles.container}>
            <View style={styles.toolbar}>
                <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
                    <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
                </TouchableOpacity>
                <Text style={styles.toolbarTitle}>Left Employee List</Text>
            </View>
            <View style={styles.employeeListCard}>
                <View style={styles.filterContainer}>
                    <View style={styles.row}>
                        <View style={styles.pickerContainer}>
                            <Text style={styles.pickerLabel}>Department</Text>
                            <View style={styles.pickerWrapper}>
                                <Picker
                                    selectedValue={department}
                                    style={[styles.pickers, { color: 'black' }]}
                                    onValueChange={(value) => setDepartment(value)}
                                    dropdownIconColor="#2E0C7D"
                                    >
                                    {departments.length > 0 ? (
                                        departments.map((dept, index) => (
                                        <Picker.Item key={index} label={dept.charAt(0).toUpperCase() + dept.slice(1)} value={dept} />
                                        ))
                                    ) : (
                                        <Picker.Item label="select" value="select" />
                                    )}
                                </Picker>
                            </View>
                        </View>
                        <View style={styles.pickerContainer}>
                            <Text style={styles.pickerLabel}>Designation</Text>
                            <View style={styles.pickerWrapper}>
                                <Picker
                                    selectedValue={designation}
                                    style={[styles.pickers, { color: 'black' }]}
                                    onValueChange={(value) => setDesignation(value)}
                                    dropdownIconColor="#2E0C7D"
                                    >
                                    {designationList.length > 0 ? (
                                        designationList.map((desig, index) => (
                                        <Picker.Item key={index} label={desig.charAt(0).toUpperCase() + desig.slice(1)} value={desig} />
                                        ))
                                    ) : (
                                        <Picker.Item label="Select" value="select" />
                                    )}
                                </Picker>
                            </View>
                        </View>
                    </View>
                </View>
                {employeeList.length > 0 ? (
                    <FlatList
                        data={employeeList}
                        renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.employee}
                            onPress={() => navigation.navigate('EmployeeProfile', { employeeDetails: item })}>
                            <Card containerStyle={styles.employeeCard}>
                                <View style={styles.employeeRow}>
                                    <Image
                                        source={
                                        item.Photo_Path && item.Photo_Path !== ''
                                        ? { uri: getImageUri(item.Photo_Path) }
                                        : item.Gender === 'Female'
                                        ? require('../Image/women.png')
                                        : require('../Image/men.png')}
                                        style={styles.employeeImage}
                                        resizeMode="cover"
                                    />
                                    <View style={styles.employeeInfo}>
                                        <Text style={styles.employeeName}>{item.FirstName}</Text>
                                        <Text style={styles.employeeDesignation}>{item.DesignName}</Text>
                                        <Text style={styles.employeeDepartment}>{item.DeptName}</Text>
                                        <View style={styles.datecontent}>
                                            <Text style={styles.datelabel}>Joining Date</Text>
                                            <Text style={styles.datelabel}>Resign Date</Text>
                                        </View>
                                        <View style={styles.datecontent}>
                                            <Text style={styles.Dojdate}>{item.DOJ}</Text>
                                            <Text style={styles.resigndate}>{item.ResignDate}</Text>
                                        </View>
                                    </View>
                                </View>
                            </Card>
                        </TouchableOpacity>
                        )}
                        keyExtractor={(item) => item.EmpNo.toString()}
                        showsVerticalScrollIndicator={false}
                        nestedScrollEnabled={true}
                    />
                ) : (
                    <Text style={styles.noDataText}>No employees found</Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    employeeCard: { padding: 10, marginVertical: 10, borderRadius: 8, elevation: 2 },
    cardContainer:{borderRadius:10,backgroundColor:'#fff',elevation:5,margin:6,padding:6},
    employeeRow: { flexDirection: 'row', alignItems: 'center' },
    toolbar:{flexDirection:'row',backgroundColor:colors.primary,height:50,alignItems:'center'},
    toolbarTitle:{color:'white',fontSize:16,marginLeft:10,fontWeight:'bold'},
    backIcon:{height:16,width:18,marginLeft:10,alignItems:'center'},
    employeeProfile: { width: 50, height: 50, borderRadius: 25 },
    employeeImage:{height:60,width:60,borderRadius:50},
    employeeInfo: { flex: 1, marginLeft: 10,height:100},
    employeeName: { fontSize: 16, fontWeight: 'bold', color: colors.primary },
    employeeDesignation: { fontSize: 13, color: 'orange', fontWeight: 'bold' },
    employeeDepartment: { fontSize: 13, color: 'grey',fontWeight:'600' },
    noDataText: { textAlign: 'center', marginTop: 20, fontSize: 16, fontWeight: 'bold', color: 'gray' },
    filterContainer: {padding: 10},
    row: {flexDirection: 'row',justifyContent: 'space-between'},
    pickerContainer: {flex: 1,marginRight: 10},
    pickerLabel: {fontSize: 14,marginBottom: 8,fontWeight: 'bold',color:colors.primary},
    pickerWrapper: {borderWidth: 1,borderColor: '#2E0C7D',borderRadius: 6,overflow: 'hidden'},
    pickers: {height: 50,width: '100%'},
    Dojdate:{color:'green',fontSize:13},
    resigndate:{color:'red',fontSize:13},
    datelabel:{color:'#2E0C7D',fontWeight:'bold',fontSize:13},
    datecontent:{flexDirection:'row',justifyContent:'space-between',marginTop:2}
});
