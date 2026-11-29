/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import {View,Text,StyleSheet,ScrollView,Dimensions,Image,TouchableOpacity,Alert,TextInput,ActivityIndicator,FlatList} from 'react-native';
import { Card } from 'react-native-paper';
import { LineChart, PieChart, BarChart } from 'react-native-chart-kit';
import colors from '../colors/colors';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { IP } from '../Common/Common';

const EmployeeOverview = () => {
  const navigation = useNavigation();
  const [localipaddress, setLocalIpAddress] = useState('');
  const [userDetails, setUserDetails] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('');
  const currentMonth = new Date().getMonth();
  const [department, setDepartment] = useState('select');
  const [designation, setDesignation] = useState('');
  const [departmentlist, setDepartmentList] = useState([]);
  const [designationList, setDesignationList] = useState([]);
  const [showToDatePicker, setShowToDatePicker] = useState(false);
  const [toDate, setToDate] = useState('');
  const [selectedDateISO, setSelectedDateISO] = useState('');
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const years = Array.from({ length: currentYear - 2000 + 10 }, (_, i) => (2000 + i).toString());
  const [unitList, setUnitList] = useState([]);
  const [selectedUnit, setSelectedUnit] = useState('select');
  const [attendanceChartData, setAttendanceChartData] = useState({
    labels: [],
    datasets: [{ data: [] }],
  });
  const [weeklyAttendanceChartData, setWeeklyAttendanceChartData] = useState({
    labels: [],
    datasets: [{ data: [] }],
  });
  const [leftEmployeeChartData, setLeftEmployeeChartData] = useState({
    labels: [],
    datasets: [{ data: [] }],
  });
  const [newEmployeeChartData, setNewEmployeeChartData] = useState({
    labels: [],
    datasets: [{ data: [] }],
  });
  const [leaveChartData, setLeaveChartData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingLeaveChart, setLoadingLeaveChart] = useState(false);
  const [data, setData] = useState([]);
  const [employeeChartData, setEmployeeChartData] = useState({
    labels: [],
    datasets: [{ data: [] }],
  });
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

  useEffect(() => {
    if (IP && userDetails) {
      fetchAttendanceChart();
      fetchWeeklyAttendanceChart();
    }
  }, [IP, userDetails]);

  useEffect(() => {
    if (IP && userDetails) {
      fetchedDeptList();
    }
  }, [IP, userDetails]);

  useEffect(() => {
    if (department && department !== 'select' && IP && userDetails?.EmpNo) {
      fetchDesignationList();
    } else {
      setDesignationList([]);
    }
  }, [department, IP, userDetails]);

  // Attendance monthly chart
  const fetchAttendanceChart = async () => {
    try {
      setLoading(true);
      if (!IP) {
        Alert.alert('Error', 'Server IP not set. Please configure the server first.');
        return;
      }
      if (!userDetails || !userDetails.EmpNo) {
        Alert.alert('Error', 'User details not found.');
        return;
      }
      const emp_id = String(userDetails.EmpNo);
      const response = await axios.post(`${IP}/attendance-monthly-chart`, { emp_id });

      if (response.data && response.data.data.length > 0) {
        const labels = response.data.data.map((item) => item.MonthName || 'Unknown');
        const data = response.data.data.map((item) => item.Total_Working_Hours_Decimal ?? 0);

        setAttendanceChartData({
          labels: labels.length > 0 ? labels : ['No Data'],
          datasets: [{ data: data.length > 0 ? data : [0] }],
        });
      }
    } catch (error) {
      console.error('Axios Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeeklyAttendanceChart = async () => {
    try {
      setLoading(true);
      if (!IP) {
        Alert.alert('Error', 'Server IP not set. Please configure the server first.');
        return;
      }
      if (!userDetails || !userDetails.EmpNo) {
        Alert.alert('Error', 'User details not found.');
        return;
      }
      const emp_id = String(userDetails.EmpNo);
      const response = await axios.post(`${IP}/attendance-weekly-chart`, { emp_id });

      if (response.data && response.data.data.length > 0) {
        const labels = response.data.data.map((item) => item.DayName || 'Unknown');
        const data = response.data.data.map((item) => item.Total_Working_Hours_Decimal ?? 0);

        setWeeklyAttendanceChartData({
          labels: labels.length > 0 ? labels : ['No Data'],
          datasets: [{ data: data.length > 0 ? data : [0] }],
        });
      }
    } catch (error) {
      console.error('Axios Weekly API Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchedDeptList = async () => {
    try {
      if (!IP) {
        Alert.alert('Error', 'Missing server details or user info.');
        return;
      }
      const response = await fetch(`${IP}/Superadmin_department_list`);
      const text = await response.text();
      const result = JSON.parse(text);
      if (!result || !result.status || !Array.isArray(result.data)) {
        setDepartmentList([]);
        return;
      }
      setDepartmentList(result.data);
    } catch (error) {
      console.error('Error fetching department list:', error);
      Alert.alert('Error', 'Failed to fetch department list.');
    }
  };

  const fetchDesignationList = async () => {
    try {
      if (!IP || !department || department === 'all' || department === 'select') {
        setDesignationList([]);
        return;
      }
      const response = await fetch(
        `${IP}/Superadmin_designation_list?dept_name=${department}`
      );
      const text = await response.text();
      const result = JSON.parse(text);

      if (!result.status || !Array.isArray(result.data)) {
        setDesignationList([]);
        return;
      }
      const locCodes = result.data
        .filter((d) => d.LocCode && d.LocCode.trim() !== '')
        .map((d) => d.LocCode.trim());

      setDesignationList(['select', ...locCodes]);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch unit list.');
    }
  };

  const fetchEmployeeInfoChart = async () => {
    if (!selectedUnit || selectedUnit === 'select') {
      alert('Please select a unit');
      return;
    }

    if (!selectedMonth || !selectedYear) {
      alert('Please select month and year');
      return;
    }

    const selectedDate = `${selectedYear}-${selectedMonth.padStart(2, '0')}-01`;

    setLoading(true);
    try {
      const response = await fetch(`${IP}/Superadmin_Employee_Info_chart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locCode: selectedUnit,
          deptName: '',
          selectDate: selectedDate,
        }),
      });

      const json = await response.json();
      if (json.status && json.data.length > 0) {
        const labels = json.data.map(item => item.DeptName);
        const newEmployeesData = json.data.map(item => item.NewEmployees);
        const leftEmployeesData = json.data.map(item => item.LeftEmployees);

        setNewEmployeeChartData({
          labels,
          datasets: [{ data: newEmployeesData }],
        });

        setLeftEmployeeChartData({
          labels,
          datasets: [{ data: leftEmployeesData }],
        });

      } else {
        setNewEmployeeChartData({ labels: [], datasets: [{ data: [] }] });
        setLeftEmployeeChartData({ labels: [], datasets: [{ data: [] }] });
        alert('No data found');
      }
    } catch (error) {
      console.error('Error fetching chart data:', error);
      alert('Failed to fetch employee info chart');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => (date ? date.toLocaleDateString('en-GB') : '');

  const formatDateISO = (date) => {
    if (!date) {return '';}
    const d = new Date(date);
    const month = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    const year = d.getFullYear();
    return `${year}-${month}-${day}`;
  };

  const fetchLeaveChartData = async () => {
    if (!IP) {
      Alert.alert('Error', 'Server IP not set. Please configure the server first.');
      return;
    }
    if (!department || department === 'select') {
      Alert.alert('Error', 'Please select a department.');
      return;
    }
    if (!designation || designation === 'select' || designation === '') {
      Alert.alert('Error', 'Please select a unit.');
      return;
    }
    if (!selectedDateISO) {
      Alert.alert('Error', 'Please select a date.');
      return;
    }

    try {
      setLoadingLeaveChart(true);
      const payload = {
        locCode: designation,
        deptName: department,
        selectDate: selectedDateISO,
      };

      const response = await axios.post(`${IP}/Superadmin_leave_chart`, payload);

      if (response.data && response.data.status && response.data.data.length > 0) {
        const chartData = response.data.data[0];
        const pieData = [
          {
            name: 'Present',
            population: chartData.present_count,
            color: '#00b894',
            legendFontColor: '#7F7F7F',
            legendFontSize: 14,
          },
          {
            name: 'Improper Punch',
            population: chartData.improper_punch_count,
            color: '#fd79a8',
            legendFontColor: '#7F7F7F',
            legendFontSize: 14,
          },
          {
            name: 'On Leave',
            population: chartData.leave_count,
            color: '#0984e3',
            legendFontColor: '#7F7F7F',
            legendFontSize: 14,
          },
        ];
        setLeaveChartData(pieData);
      } else {
        setLeaveChartData(null);
        Alert.alert('Info', 'No data found for selected criteria.');
      }
    } catch (error) {
      console.error('Leave Chart API error:', error);
      Alert.alert('Error', 'Failed to fetch leave chart data.');
    } finally {
      setLoadingLeaveChart(false);
    }
  };

  useEffect(() => {
     if (!selectedMonth) {
         const currentMonthIndex = new Date().getMonth();
         setSelectedMonth(months[currentMonthIndex].value);
     }
  }, []);
  const departments = ['select', ...(departmentlist?.map((d) => d.DeptName?.trim() || 'Unknown') || [])];
 useEffect(() => {
    if (selectedMonth && selectedYear) {
      const monthIndex = months.indexOf(selectedMonth);
      const month = monthIndex + 1;
      const year = selectedYear;
     //   fetchReimbursementData(year, month);
    }
  }, [selectedMonth, selectedYear]);

  const fetchUnitList = async () => {
    try {
      const response = await fetch(`${IP}/Superadmin_unit_list`);
      const result = await response.json();

      if (result.status && Array.isArray(result.data)) {
        const units = result.data.map((item) => item.LocCode?.trim()).filter(Boolean);
        setUnitList(['select', ...units]);
      } else {
        setUnitList(['select']);
      }
    } catch (error) {
      console.error('Error fetching unit list:', error);
      Alert.alert('Error', 'Failed to load units.');
    }
  };
  useEffect(() => {
    if (IP) {
      fetchUnitList();
    }
  }, [IP]);
  const chartWidth = Math.max(Dimensions.get('window').width, employeeChartData.labels.length * 40);

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>Employee Overview</Text>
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
          <ScrollView style={styles.scrollContainer}>
          <View style={styles.employeeListCard}>
            <Card style={styles.cardContent}>
            <View style={styles.filterContainer}>
                <View style={styles.row}>
                  <View style={styles.pickerContainer}>
                    <Text style={styles.pickerLabel}>Unit</Text>
                    <View style={styles.pickerWrapper}>
                  {/* Employee Info Unit Picker */}
<Picker
  selectedValue={selectedUnit}
  style={[styles.pickers, { color: 'black' }]}
  onValueChange={(value) => setSelectedUnit(value)}
  dropdownIconColor="#2E0C7D"
>
  {unitList.length > 0 ? (
    unitList.map((unit, index) => (
      <Picker.Item
        key={index}
        label={unit.charAt(0).toUpperCase() + unit.slice(1)}
        value={unit}
      />
    ))
  ) : (
    <Picker.Item label="Select" value="select" />
  )}
    </Picker>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
  style={{
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  }}
  onPress={fetchEmployeeInfoChart}
>
  <Text style={{ color: 'white', fontWeight: 'bold' }}>Load Employee Info</Text>
</TouchableOpacity>

              </View>
            </Card>
            </View>
            <View style={styles.cardContainer}>
              <Card style={styles.card}>
                <Card.Title
                  title="Employee Info"
                  subtitle="Current Month"
                  titleStyle={{ color: colors.primary, fontWeight: 'bold', fontFamily: 'serif', fontSize: 14 }}
                  subtitleStyle={{ color: '#2E0C7D', fontWeight: 'bold' }}
                />
                <Card.Content>
                <ScrollView horizontal showsHorizontalScrollIndicator={true} style={{ marginBottom: 20 }}>
  <View>
    <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 8, color: 'green' }}>New Employees</Text>
    <BarChart
      data={newEmployeeChartData}
      width={Math.max(Dimensions.get('window').width, newEmployeeChartData.labels.length * 70)}
      height={220}
      yAxisSuffix=""
      chartConfig={{
        backgroundColor: '#ffffff',
        backgroundGradientFrom: '#ffffff',
        backgroundGradientTo: '#ffffff',
        decimalPlaces: 0,
        color: (opacity = 1) => `rgba(46, 204, 113, ${opacity})`,
        labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
      }}
      style={styles.chart}
      showValuesOnTopOfBars
      withHorizontalLabels
      fromZero
    />
  </View>
</ScrollView>

<ScrollView horizontal showsHorizontalScrollIndicator={true}>
  <View>
    <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 8, color: 'red' }}>Left Employees</Text>
    <BarChart
      data={leftEmployeeChartData}
      width={Math.max(Dimensions.get('window').width, leftEmployeeChartData.labels.length * 70)}
      height={220}
      yAxisSuffix=""
      chartConfig={{
        backgroundColor: '#ffffff',
        backgroundGradientFrom: '#ffffff',
        backgroundGradientTo: '#ffffff',
        decimalPlaces: 0,
        color: (opacity = 1) => `rgba(255, 0, 0, ${opacity})`,
        labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
      }}
      style={styles.chart}
      showValuesOnTopOfBars
      withHorizontalLabels
      fromZero
    />
  </View>
</ScrollView>

                </Card.Content>
              </Card>
              <View style={styles.employeeListCard}>
            <Card style={styles.cardContent}>
            <View style={styles.filterContainer}>
              <View style={styles.pickerContainer}>
                    <Text style={styles.pickerLabel}>Date</Text>
                    <TouchableOpacity onPress={() => setShowToDatePicker(true)} style={styles.inputContainer}>
                      <TextInput style={styles.dob} placeholder="Select date" placeholderTextColor="black" value={toDate} editable={false} />
                    </TouchableOpacity>
                    {showToDatePicker && (
                      <DateTimePicker
                        testID="toDatePicker"
                        value={toDate ? new Date(selectedDateISO) : new Date()}
                        mode="date"
                        display="default"
                        onChange={(event, selectedDate) => {
                          setShowToDatePicker(false);
                          if (selectedDate) {
                            setToDate(formatDate(selectedDate));
                            setSelectedDateISO(formatDateISO(selectedDate));
                          }
                        }}
                      />
                    )}
                  </View>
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
                          departments.map((dept, index) => <Picker.Item key={index} label={dept.charAt(0).toUpperCase() + dept.slice(1)} value={dept} />)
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

                <TouchableOpacity
                  style={{
                    backgroundColor: colors.primary,
                    padding: 12,
                    borderRadius: 8,
                    marginTop: 10,
                    alignItems: 'center',
                  }}
                  onPress={fetchLeaveChartData}
                >
                  <Text style={{ color: 'white', fontWeight: 'bold' }}>Load Leave Chart</Text>
                </TouchableOpacity>
              </View>
            </Card>
            </View>
              <Card style={styles.card}>
                <Card.Title
                  title="Employee Leave Overview"
                  titleStyle={{ color: colors.primary, fontWeight: 'bold', fontFamily: 'serif', fontSize: 14 }}
                />
                <Card.Content>
                  {loadingLeaveChart ? (
                    <ActivityIndicator size="large" color={colors.primary} />
                  ) : leaveChartData && leaveChartData.length > 0 ? (
                    <PieChart
                      data={leaveChartData}
                      width={Dimensions.get('window').width - 50}
                      height={220}
                      chartConfig={{
                        color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                      }}
                      accessor="population"
                      backgroundColor="transparent"
                      paddingLeft="15"
                      absolute
                    />
                  ) : (
                    <Text style={{ textAlign: 'center', color: 'gray' }}>Select filters and load leave chart.</Text>
                  )}
                </Card.Content>
              </Card>
            </View>
          </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContainer: { flex: 1, padding: 16, backgroundColor: '#fff' },
  cardContainer: { marginBottom: 80 },
  loadingText: { color: 'green', alignSelf: 'center' },
  card: { marginBottom: 16, elevation: 4 },
  chart: { marginVertical: 8, borderRadius: 16 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },

  employeeListCard: {
    borderRadius: 12,
    marginBottom: 10,
  },
  filterContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
  pickerContainer: { flex: 1, marginHorizontal: 5, marginBottom: 10 },
  pickerLabel: { fontWeight: 'bold', fontSize: 14, marginBottom: 5, color: '#2E0C7D' },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#bdbdbd',
    borderRadius: 8,
    overflow: 'hidden',
  },
  pickers: { height: 50, width: '100%' },
  inputContainer: {
    borderWidth: 1,
    borderColor: '#bdbdbd',
    borderRadius: 8,
    paddingHorizontal: 10,
    justifyContent: 'center',
    height: 45,
  },
  dob: { color: 'black', fontSize: 16 },
   filterContainers: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.primary,
      paddingVertical: 10,
      paddingHorizontal: 10,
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
    toolbar: {
  flexDirection: 'row',
  alignItems: 'center',
  height: 60,
  backgroundColor: colors.primary,
  paddingHorizontal: 10,
},

backButton: {
  padding: 5,
},

backIcon: {
  width: 18,
  height: 18,
  tintColor: 'white',
},

titleWrapper: {
  flex: 1,
  alignItems: 'center',
  marginRight: 35, // to offset the width of back button for true centering
},

toolbarTitle: {
  fontSize: 16,
  color: 'white',
  fontWeight: 'bold',
},
});

export default EmployeeOverview;
