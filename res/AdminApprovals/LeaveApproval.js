/* eslint-disable no-undef */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback ,useRef} from 'react';
import { Image,View,Text,TouchableOpacity,FlatList,StyleSheet,ActivityIndicator,Alert,RefreshControl,Animated,Dimensions} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import colors from '../colors/colors';
import { ScreenWidth } from 'react-native-elements/dist/helpers';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { IP } from '../Common/Common';

const LeaveApproval = () => {
  const [selectedMonth, setSelectedMonth] = useState('');
  const currentMonth = new Date().getMonth();
  //   const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const isFocused = useIsFocused();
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
  const [department, setDepartment] = useState('all');
  const [unit, setUnit] = useState('all');
  const navigation = useNavigation();
  const [localipaddress, setLocalIpAddress] = useState('');
  const [userDetails, setUserDetails] = useState(null);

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

  const fetchLeaveData = async () => {
    if (!userDetails || !IP) {return;}

    setLoading(true);
    try {
      const monthIndex = months.findIndex(m => m.value === selectedMonth || m.label === selectedMonth);
      const month = monthIndex + 1;
      // const month = String(monthIndex + 1).padStart(2, '0');
      const year = selectedYear;
      const statusValue =
      selectedStatus === 'Pending'
      ? 0
      : selectedStatus === 'Approved'
      ? 1
      : selectedStatus === 'Rejected'
      ? -1
      : null;

      const empNo = String(userDetails.EmpNo);

      const response = await fetch(`${IP}:5000/api/leave_Approved_Main?emp_id=${empNo}&status=${statusValue}&month=${month}&year=${year}`);
      const result = await response.json();

      if (result.status) {
        setData(result.data);
      } else {
        setData([]);
        console.warn('No data returned:', result.message);
      }
    } catch (error) {
      console.error('API error:', error);
      Alert.alert('Error', 'Failed to fetch data from server');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchLeaveData();
    setRefreshing(false);
  }, [fetchLeaveData]);

  useEffect(() => {
    fetchLeaveData();
  }, [selectedYear, selectedMonth, selectedStatus, userDetails, IP]);

  useEffect(() => {
     if (!selectedMonth) {
         const currentMonthIndex = new Date().getMonth();
         setSelectedMonth(months[currentMonthIndex].value);
     }
  }, []);
const getImageUri = (photoPath) => {
        if (!photoPath) {return null;}
        const fileName = photoPath.split(/[\\/]/).pop();
        return `${IP}:5000/images/${fileName}`;
      };
  useEffect(() => {
    if (selectedMonth && selectedYear) {
      const monthIndex = months.indexOf(selectedMonth);
      const month = monthIndex + 1;
      const year = selectedYear;
     //   fetchReimbursementData(year, month);
    }
  }, [selectedMonth, selectedYear]);
 useEffect(() => {
    if (isFocused) {
    fetchLeaveData();
    }
  }, [isFocused]);
  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
          <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leave Approval</Text>
      </View>
      <View style={styles.filterContainers}>
        <View style={styles.yearDropdown}>
          <Picker
            selectedValue={selectedYear}
            onValueChange={(Value) => setSelectedYear(Value)}
            style={styles.picker}
            dropdownIconColor="white">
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
            navigation.navigate('Approval', { leaveData: item });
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
                <Text style={styles.taskTitle}>{item.EmpName}</Text>
                <Text style={styles.taskDesc}>{item.LeaveType ? item.LeaveType : 'No description available'}</Text>
                <Text style={styles.taskDate}>Assigned: {item.Appliedon ? item.Appliedon : 'N/A'}</Text>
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
    backgroundColor:'#ffff',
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
  taskDate:{color: 'green'},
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
    color: '#2E0C7D',
    fontWeight: 'bold',
    marginBottom: 5,
  },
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
  rejection: {backgroundColor: '#f8d7da',color:'#e74c3c',fontWeight: 'bold'},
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

  tabContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10,marginTop:10 },
  tab: { paddingVertical: 8, paddingHorizontal: 30, borderRadius: 20, backgroundColor: '#E0E0E0' },
  activeTab: { backgroundColor: colors.primary},
  tabText: { fontSize: 14, color: '#333' },
  activeTabText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  noData: {
    textAlign: 'center',
    fontSize: 16,
    color: '#888',
    marginTop: 20,
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  pickerContainer: {
    flex: 1,
    marginHorizontal: 5,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
    marginLeft:8,
    marginTop:10,
  },
  pickers: {
    height: 54,
    width: '100%',
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
});
export default LeaveApproval;
