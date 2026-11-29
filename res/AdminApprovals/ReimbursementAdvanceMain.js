/* eslint-disable react-native/no-inline-styles */
/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback ,useRef} from 'react';
import { Image,View,Text,TouchableOpacity,FlatList,StyleSheet,ActivityIndicator,Alert,BackHandler,RefreshControl,Animated,Dimensions} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import colors from '../colors/colors';
import { ScreenWidth } from 'react-native-elements/dist/helpers';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { IP } from '../Common/Common';


const ReimbursementAdvanceMain = () => {
    const [selectedMonth, setSelectedMonth] = useState('');
    //   const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    const months = [
        { label: 'Jan', value: '01' },
        { label: 'Feb', value: '02' },
        { label: 'Mar', value: '03' },
        { label: 'Apr', value: '04' },
        { label: 'May', value: '05' },
        { label: 'Jun', value: '06' },
        { label: 'Jul', value: '07' },
        { label: 'Aug', value: '08' },
        { label: 'Sep', value: '09' },
        { label: 'Oct', value: '10' },
        { label: 'Nov', value: '11' },
        { label: 'Dec', value: '12' },
    ];
    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState(currentYear.toString());
    const years = Array.from({ length: currentYear - 2000 + 10 }, (_, i) => (2000 + i).toString());
    const [selectedStatus, setSelectedStatus] = useState('Pending');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const tabAnim = useRef(new Animated.Value(0)).current;
    const [department, setDepartment] = useState('select');
    const [unit, setUnit] = useState('select');
    const navigation = useNavigation();
    const [localipaddress, setLocalIpAddress] = useState('');
    const [userDetails, setUserDetails] = useState(null);
    const [departmentlist, setDepartmentList] = useState([]);
    const [designationList, setDesignationList] = useState([]);
    const [UnitList, setUnitList] = useState([]);

    const isFocused = useIsFocused();

    const handleTabChange = (status) => {
        setSelectedStatus(status);
        Animated.timing(tabAnim, {
        toValue: status === 'Pending' ? 0 : ScreenWidth / 2,
        duration: 300,
        useNativeDriver: false,
        }).start();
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
            fetchedDeptList();
        } else {
            console.log('Skipping fetchDeptList - Missing IP or UserDetails');
        }
    }, [IP, userDetails]);

    const fetchedDeptList = async () => {
        try {
            if (!IP || !userDetails?.EmpNo) {
                Alert.alert('Error', 'Missing server details or user info.');
                return;
            }
            const emp_id = String(userDetails.EmpNo);
            console.log('Employee ID:', emp_id);

            const response = await fetch(`${IP}:5000/api/department_list?emp_id=${emp_id}`);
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

    useEffect(() => {
        if (department && department !== 'select' && IP && userDetails?.EmpNo) {
            fetchUnitList();
        } else {
            setUnitList([]);
        }
    }, [department, IP, userDetails]);

    const fetchUnitList = async () => {
        try {
            if (!IP || !userDetails?.EmpNo || !department || department === 'select') {
                console.log("Skipping designation fetch: Missing IP, Employee ID, or Department is 'all'");
                setDesignationList([]);
                return;
            }

            const emp_id = String(userDetails.EmpNo);
            console.log(`Fetching designations for Emp ID: ${emp_id}, Department: ${department}`);

            const response = await fetch(`${IP}:5000/api/unit_list?emp_id=${emp_id}&dept_name=${department}`);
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

            const units = result.data.map(d => typeof d.LocCode === 'string' ? d.LocCode.trim() : 'Unknown');

            console.log('Setting Designation List:', units);
            setUnitList(['select',...units]);
        } catch (error) {
            console.error('Error fetching designation list:', error);
            Alert.alert('Error', 'Failed to fetch designation list.');
        }
    };

    const fetchReimbursementData = useCallback(async () => {
        setLoading(true);
        if (!userDetails || !IP) {
            console.warn('UserDetails is null, skipping reimbursement data fetch.');
            return;
        }
        try {
            const emp_id = String(userDetails.EmpNo);
            const status =
            selectedStatus === 'Pending'
            ? 0
            : selectedStatus === 'Approved'
            ? 1
            : selectedStatus === 'Rejected'
            ? -1
            : null;
            const dept_name = department !== 'select' ? department : '';
            const unit_name = unit !== 'select' ? unit : '';

            // const monthIndex = months.indexOf(selectedMonth);
            const monthIndex = months.findIndex(m => m.value === selectedMonth || m.label === selectedMonth);
            const month = monthIndex + 1;
            // const month = String(monthIndex + 1).padStart(2, '0');
            const year = selectedYear;

            const url = `${IP}:5000/api/reimbursement_list_Approved?emp_id=${emp_id}&status=${status}&dept_name=${dept_name}&unit_name=${unit_name}&month=${month}&year=${year}`;

            console.log('Fetching:', url);

            const response = await fetch(url);
            const result = await response.json();
            console.log('API Response for Reimbursement Data:', result);


            if (result.status) {
                setData(result.data);
            } else {
                setData([]);
            }
        } catch (error) {

            console.error('API Error:', error);
        } finally {
            setLoading(false);
        }
    }, [selectedStatus, department, unit, IP, userDetails, selectedMonth, selectedYear]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchReimbursementData();
        setRefreshing(false);
    }, [fetchReimbursementData]);

useEffect(() => {
    if (selectedMonth && selectedYear && IP && userDetails) {
        fetchReimbursementData();
    }
}, [selectedMonth, selectedYear, department, unit, selectedStatus, IP, userDetails]);


    const departments = ['select', ...(departmentlist?.map(d => d.DeptName?.trim() || 'Unknown') || [])];
    console.log('Departments for Picker:', departments);

    useEffect(() => {
        console.log('Updated Department List in State:', JSON.stringify(departmentlist, null, 2));
    }, [departmentlist]);

    // useEffect(() => {
    //     if (!attendanceData) return;
    //     const formattedMonth = `${selectedYear}-${(months.indexOf(selectedMonth) + 1)
    //       .toString()
    //       .padStart(2, "0")}`;
    //     const filtered = attendanceData.filter(
    //       (item) => moment(item.date).format("YYYY-MM") === formattedMonth
    //     );
    //     setFilteredData(filtered);
    //   }, [selectedMonth, selectedYear, attendanceData]);

if (!selectedMonth) {
    const currentMonthIndex = new Date().getMonth();
    setSelectedMonth(months[currentMonthIndex].value);
}

    useEffect(() => {
        if (isFocused) {
        fetchReimbursementData();
        }
    }, [isFocused]);

    useEffect(() => {
        if (selectedMonth && selectedYear) {
        const monthIndex = months.indexOf(selectedMonth);
        const month = monthIndex + 1;
        const year = selectedYear;
        //   fetchReimbursementData(year, month);
        }
    }, [selectedMonth, selectedYear]);

    const getImageUri = (photoPath) => {
        if (!photoPath) {return null;}
        const fileName = photoPath.split(/[\\/]/).pop();
        return `${IP}:5000/images/${fileName}`;
      };
const selectedMonthValue = months.find(m => m.value === selectedMonth || m.label === selectedMonth)?.value;
if (!selectedMonthValue) return;
    return (
    <View style={styles.container}>
        <View style={styles.toolbar}>
            <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
                <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Advance Approval</Text>
        </View>
        <View style={styles.filterContainers}>
            <View style={styles.yearDropdown}>
                <Picker
                    selectedValue={selectedYear}
                    onValueChange={(value) => setSelectedYear(value)}
                    style={styles.picker}
                    dropdownIconColor="white">
                    <Picker.Item label="Select Year" value="" />
                    {years.map((year) => (
                        <Picker.Item key={year} label={year} value={year} />
                    ))}
                </Picker>
            </View>
            <FlatList
                               horizontal
                               data={months}
                               keyExtractor={(item) => item.value}
                               renderItem={({ item, index }) => (
                                   <TouchableOpacity
                                       style={[styles.monthTab, selectedMonth === item.value && styles.activeMonth,
                                       currentMonth === index && styles.currentMonth]}
                                       onPress={() => setSelectedMonth(item.value)}>
                                       <Text style={[styles.monthText, selectedMonth === item.value && styles.activeMonthText,
                                       currentMonth === index && styles.currentMonthText]}>
                                       {item.label}
                                       </Text>
                                   </TouchableOpacity>
                               )}
                               showsHorizontalScrollIndicator={false}
                           />
        </View>
        <View style={styles.filterContainer}>
            <View style={styles.row}>
                <View style={styles.pickerContainer}>
                    <Text style={styles.pickerLabel}>Department</Text>
                    <View style={styles.pickerWrapper}>
                        <Picker
                        selectedValue={department}
                        style={[styles.pickers, { color: 'black' }]}
                        onValueChange={(value) => setDepartment(value)}
                        dropdownIconColor="black"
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
                    <Text style={styles.pickerLabel}>Unit</Text>
                    <View style={styles.pickerWrapper}>
                        <Picker
                            selectedValue={unit}
                            style={[styles.pickers, { color: 'black' }]}
                            onValueChange={(value) => setUnit(value)}
                            dropdownIconColor="black">
                            {UnitList.length > 0 ? (
                                UnitList.map((unitItem, index) => (
                                    <Picker.Item key={index} label={unitItem.charAt(0).toUpperCase() + unitItem.slice(1)} value={unitItem} />
                                ))
                            ) : (
                                <Picker.Item label="Select" value="select" />
                            )}
                        </Picker>
                    </View>
                </View>
            </View>
        </View>
        <View style={styles.tabContainer}>
            <Animated.View style={[styles.tabIndicator, { left: tabAnim }]} />
            <TouchableOpacity
                style={[styles.tab, selectedStatus === 'Pending' && styles.activeTab]}
                onPress={() => handleTabChange('Pending')}>
                <Text style={selectedStatus === 'Pending' ? styles.activeTabText : styles.tabText}>
                    Pending
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.tab, selectedStatus === 'Approved' && styles.activeTab]}
                onPress={() => handleTabChange('Approved')}>
                <Text style={selectedStatus === 'Approved' ? styles.activeTabText : styles.tabText}>
                    Approved
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.tab, selectedStatus === 'Rejected' && styles.activeTab]}
                onPress={() => handleTabChange('Rejected')}>
                <Text style={selectedStatus === 'Rejected' ? styles.activeTabText : styles.tabText}>
                    Rejected
                </Text>
            </TouchableOpacity>
        </View>
        {loading ? (
            <ActivityIndicator size="large" color="#007BFF" />
        ) : data.length === 0 ? (
            <Text style={styles.noData}>No tasks found.</Text>
        ) : (
            <FlatList
                data={data}
                keyExtractor={(item, index) =>
                item?.TaskID ? item.TaskID.toString() : index.toString()
                }
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                renderItem={({ item }) => {
                const borderColor =
                selectedStatus === 'Pending' ? '#f39c12' :
                selectedStatus === 'Approved' ? '#27ae60' :
                selectedStatus === 'Rejected' ? '#e74c3c' :
                '#ccc';
                return (
                    <TouchableOpacity
                        onPress={() => {
                        if (selectedStatus === 'Pending') {
                            navigation.navigate('AdvanceApproved', { leaveData: item });
                        }
                        }}>
                        <View style={[styles.taskCard, { borderLeftColor: borderColor, borderRightColor: borderColor }]}>
                            <Image
                                source={
                                item.Photo_Path && item.Photo_Path !== ''
                                ? { uri: getImageUri(item.Photo_Path) }
                                : item.Gender === 'Female'
                                ? require('../Image/women.png')
                                : require('../Image/men.png')}
                                style={styles.profileImage}
                                resizeMode="cover"
                            />
                            <View style={styles.taskInfo}>
                                <Text style={styles.taskTitle}>{item.ClientName}</Text>
                                <Text style={styles.taskDesc}>{item.Description ? item.Description : 'No description available'}</Text>
                                <Text style={styles.taskDate}>Assigned: {item.TransDate ? item.TransDate : 'N/A'}</Text>
                            </View>
                            <Text
                                style={[
                                styles.status,
                                selectedStatus === 'Pending'
                                ? styles.pending
                                : selectedStatus === 'Approved'
                                ? styles.approved
                                : selectedStatus === 'Rejected'
                                ? styles.rejection
                                : {},
                                ]}>
                                {selectedStatus}
                            </Text>
                        </View>
                    </TouchableOpacity>
                );
            }}
           />
        )}
    </View>
);
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    header: {
        backgroundColor: colors.primary,
        padding: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 16,
        color: 'white',
        fontWeight: 'bold',
        marginLeft: 10,
        marginTop:4,
    },
    toolbar:{
        flexDirection:'row',
        backgroundColor:colors.primary,
        height:49,
        alignItems:'center',
    },
    backIcon:{
        height:16,
        width:18,
        marginLeft:10,
        marginTop:4,
    },
    filterContainers: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primary,
        paddingVertical: 20,
        paddingHorizontal: 10,
    },
    taskCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 10,
        marginHorizontal: 10,
        marginVertical: 5,
        elevation: 4,
        borderLeftWidth: 6,
        borderRightWidth: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    taskInfo: {
        flex: 1,
        padding: 0,
    },
    taskTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: 5,
    },
    taskDesc: {
        fontSize: 14,
        color: '#2E0C7D',fontWeight:'bold',
        marginBottom: 5,
    },
    taskDate:{color: 'green'},
    status: {
        fontSize: 14,
        fontWeight: 'bold',
        padding: 8,
        borderRadius: 8,
        overflow: 'hidden',
    },
    pending: {
        backgroundColor: '#fff3e0',
        color: '#f39c12',
    },
    approved: {
        backgroundColor: '#e8f5e9',
        color: '#27ae60',
    },
    yearDropdown: {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        borderRadius: 6,
        overflow: 'hidden',
    },
    picker: {
        height: 50,
        width: 130,
        color: 'white',
    },
    monthTab: {
        paddingVertical: 6,
        paddingHorizontal: 10,
        marginHorizontal: 0,
    },
    activeMonth: {
        borderBottomWidth: 3,
        borderBottomColor: 'white',
    },
    monthText: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 16,
    },
    activeMonthText: {
        color: 'white',
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noDataText: {
        fontSize: 18,
        color: 'gray',
    },

   rejection: {backgroundColor: '#f8d7da',color:'#e74c3c',fontWeight: 'bold'},
    tabContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10,marginTop:10 },
      tab: { paddingVertical: 8, paddingHorizontal: 30, borderRadius: 20, backgroundColor: '#E0E0E0' },
      activeTab: { backgroundColor: colors.primary},
      tabText: { fontSize: 14, color: '#333' },
      activeTabText: { color: '#FFF',fontWeight:'bold' },
   
    noData: {textAlign: 'center',
        fontSize: 16,
        color: '#888',
        marginTop: 20,
    },
   
    
   
    profileImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 10,
    },
    currentMonth: {
       
    },
    currentMonthText: {

        fontWeight: 'bold',
    },
    pickerContainer: {
            flex: 1,
            marginRight: 10,
          },
          pickerLabel: {
            fontSize: 14,
            marginBottom: 8,
            fontWeight: 'bold',
            color:colors.primary,
          },
          pickerWrapper: {
            borderWidth: 1,
            borderColor: '#2E0C7D',
            borderRadius: 6,
            overflow: 'hidden',
          },
          pickers: {
            height: 49,
            width: '100%',
          },
           filterContainer: {
        padding: 10,
      },
      row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
      },
});
export default ReimbursementAdvanceMain;
