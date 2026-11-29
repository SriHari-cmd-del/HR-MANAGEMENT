/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert,ScrollView  } from 'react-native';
import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Card } from 'react-native-paper';
import moment from 'moment';
import colors from '../colors/colors';
import { IP } from '../Common/Common';

const Attendance = () => {
  const [markedDates, setMarkedDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [localipaddress, setLocalIpAddress] = useState('');
  const [userDetails, setUserDetails] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [SelectDate, setSelectedDate] = useState('');
  const [presentCount, setPresentCount] = useState(0);
  const [absentCount, setAbsentCount] = useState(0);
  const [weekOffCount, setWeekOffCount] = useState(0);
  const [holidayCount, setHolidayCount] = useState(0);
  const [notCheckedInCount, setNotCheckedInCount] = useState(0);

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
    const today = new Date();
    const formattedMonth = `${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;
    setSelectedMonth(formattedMonth);
  }, []);

  useEffect(() => {
    if (IP && userDetails && selectedMonth) {
      fetchAttendance();
    }
  }, [IP, userDetails, selectedMonth]);

  const fetchAttendance = async () => {
    try {
      if (!IP) {
        Alert.alert('Error', 'Server IP not set. Please configure the server first.');
        return;
      }
      if (!userDetails || !userDetails.EmpNo) {
        Alert.alert('Error', 'User details not found.');
        return;
      }
      const emp_id = String(userDetails.EmpNo);
      const response = await axios.post(`${IP}/attendancepresents`, {
        emp_id,
        monthyear: selectedMonth,
      });
      console.log('API Response:', response.data);
      const attendanceData = response.data.data;
      let formattedDates = {};
      const [month, year] = selectedMonth.split('-');
      let present = attendanceData.present_dates ? attendanceData.present_dates.length : 0;
      let absent = attendanceData.absent_dates ? attendanceData.absent_dates.length : 0;
      let holiday = attendanceData.holiday_dates ? attendanceData.holiday_dates.length : 0;
      let weekOff = attendanceData.week_off_dates && Array.isArray(attendanceData.week_off_dates)
      ? attendanceData.week_off_dates.length
      : 0;
      const daysMonthIn = new Date(Number(year), Number(month), 0).getDate();
      let notCheckedIn = daysMonthIn - (present + absent + holiday + weekOff);
      setPresentCount(present);
      setAbsentCount(absent);
      setHolidayCount(holiday);
      setNotCheckedInCount(notCheckedIn);
      if (Array.isArray(attendanceData.present_dates)) {
        attendanceData.present_dates.forEach((date) => {
          const dateKey = `${year}-${month}-${String(date).padStart(2, '0')}`;
          formattedDates[dateKey] = { selected: true, selectedColor: 'green' };
        });
      } else {
        console.warn('No present dates found in API response.');
      }
      if (Array.isArray(attendanceData.absent_dates)) {
        attendanceData.absent_dates.forEach((date) => {
          const dateKey = `${year}-${month}-${String(date).padStart(2, '0')}`;
          formattedDates[dateKey] = { selected: true, selectedColor: 'red' };
        });
      }
      const daysInMonth = new Date(year, month, 0).getDate();
      let calculatedWeekOff = weekOff;

      if (Array.isArray(attendanceData.week_off_dates)) {
        attendanceData.week_off_dates.forEach((date) => {
          const dateKey = `${year}-${month}-${String(date).padStart(2, '0')}`;
          formattedDates[dateKey] = { selected: true, selectedColor: 'orange' };
        });
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${year}-${month}-${String(day).padStart(2, '0')}`;
        const dayOfWeek = new Date(year, month - 1, day).getDay();

        if (dayOfWeek === 0) {
          if (!formattedDates[dateKey]) {
            calculatedWeekOff++;
          }
          formattedDates[dateKey] = { selected: true, selectedColor: 'orange' };
        }
      }
      setWeekOffCount(calculatedWeekOff);
      if (Array.isArray(attendanceData.holiday_dates)) {
        attendanceData.holiday_dates.forEach((date) => {
          const dateKey = `${year}-${month}-${String(date).padStart(2, '0')}`;
          formattedDates[dateKey] = { selected: true, selectedColor: 'purple' };
        });
      }
      if (Array.isArray(attendanceData.nh_dates)) {
        attendanceData.nh_dates.forEach((date) => {
          const dateKey = `${year}-${month}-${String(date).padStart(2, '0')}`;
          formattedDates[dateKey] = { selected: true, selectedColor: 'blue' };
        });
      }
      if (Array.isArray(attendanceData.hd_dates)) {
        attendanceData.hd_dates.forEach((date) => {
          const dateKey = `${year}-${month}-${String(date).padStart(2, '0')}`;
          formattedDates[dateKey] = {
            selected: true,
            selectedColor: 'transparent',
            dots: [
              { key: 'halfDay', color: 'yellow' },
              { key: 'present', color: 'green' },
            ],
          };
        });
      }
      setMarkedDates(formattedDates);
      console.log('Final Marked Dates:', formattedDates);
    } catch (error) {
      console.error('Axios Error:', error);
      if (error.response) {
        console.log('Response Data:', error.response.data);
        console.log('Response Status:', error.response.status);
        console.log('Response Headers:', error.response.headers);
      } else if (error.request) {
        console.log('No response received. Request Data:', error.request);
      } else {
        console.log('Error setting up request:', error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceByDate = async (date) => {
    try {
      if (!IP || !userDetails?.EmpNo) {
        Alert.alert('Error', 'Missing server details or user info.');
        return;
      }
      const emp_id = String(userDetails.EmpNo);
      const response = await axios.post(
        `${IP}/attendance-calender`,
        { emp_id, date },
        { headers: { 'Content-Type': 'application/json' } }
      );
      const attendanceRecord = response.data.data?.[0];
      console.log('Date Click API Response:', response.data);
      if (attendanceRecord) {
        setCheckIn(attendanceRecord.check_in || 'Not Checked In');
        setCheckOut(attendanceRecord.check_out || 'Not Checked Out');
    } else {
        setCheckIn('Not Checked In');
        setCheckOut('Not Checked Out');
    }
      setSelectedDate(date);
    } catch (error) {
      console.error('Error fetching date-wise attendance:', error);
      if (error.response) {
        console.log('Response Data:', error.response.data);
        console.log('Response Status:', error.response.status);
        console.log('Response Headers:', error.response.headers);
      } else if (error.request) {
        console.log('No response received. Request Data:', error.request);
      } else {
        console.log('Error setting up request:', error.message);
      }
    }
  };
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Card style={styles.cardContainer}>
            <Text style={styles.title}>Attendance Info</Text>
                 <View style={styles.horizontalLine} />
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.colorBox, { backgroundColor: 'green' }]}>
                  <Text style={styles.countText}> {presentCount}</Text>
                </View>
                <Text style={styles.labelText}>Present</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.colorBox, { backgroundColor: 'red' }]}>
                  <Text style={styles.countText}>{absentCount}</Text>
                </View>
                <Text style={styles.labelText}>Absent</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.colorBox, { backgroundColor: 'orange' }]}>
                  <Text style={styles.countText}>{weekOffCount}</Text>
                </View>
                <Text style={styles.labelText}>Week Off</Text>
              </View>
            </View>
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.colorBox, {backgroundColor: 'purple' }]}>
                  <Text style={styles.countText}>{holidayCount}</Text>
                </View>
                <Text style={styles.labelText}>Holiday</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.colorBox, {backgroundColor: 'grey' }]}>
                  <Text style={styles.countText}>{notCheckedInCount}</Text>
                </View>
                <Text style={styles.labelText}>Not Check-In</Text>
              </View>
            </View>
            {loading ? (
              <ActivityIndicator size="large" color="blue" />
            ) : (
            <View style={{ borderRadius: 10, overflow: 'hidden',margin:4}}>
              <Calendar
                monthFormat={'MMMM yyyy'}
                hideExtraDays={true}
                firstDay={1}
                markedDates={{ ...markedDates, [SelectDate]: { selected: true, selectedColor: 'blue' } }}
                markingType={'multi-dot'}
                theme={{
                  backgroundColor: colors.drawerInactiveTintColor,
                  calendarBackground: colors.drawerInactiveTintColor,
                  todayTextColor: 'red',
                  arrowColor: '#fff',
                  textSectionTitleColor: '#3cdae6',
                  selectedDayBackgroundColor: '#ff9800',
                  selectedDayTextColor: '#fff',
                  dayTextColor: '#fff',
                  monthTextColor: '#fff',
                  textMonthFontWeight: 'bold',
                  textDayHeaderFontWeight: 'bold',
                  textDayFontSize: 16,
                  textMonthFontSize: 18,
                }}
                onDayPress={(day) => {
                  const formattedDate = moment(day.dateString).format('DD-MM-YYYY');
                  fetchAttendanceByDate(formattedDate);
                }}
                onMonthChange={(month) => {
                  const formattedMonth = `${String(month.month).padStart(2, '0')}-${month.year}`;
                  setSelectedMonth(formattedMonth);
                }}
              />
            </View>
          )}
        </Card>
        <View>
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>DAY OF ATTENDANCE VIEW</Text>
            <View style={styles.horizontalLine} />
            <View style={styles.infoContainer}>
              <Text style={styles.label}>Date: </Text>
              <Text style={styles.value}>{SelectDate}</Text>
            </View>
            <View style={styles.infoContainer}>
              <Text style={styles.label}>Check In: </Text>
              <Text style={styles.value}>{checkIn}</Text>
            </View>
            <View style={styles.infoContainer}>
              <Text style={styles.label}>Check Out: </Text>
              <Text style={styles.value}>{checkOut}</Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {flex: 1,marginTop: 20,marginBottom:60},
  scrollContainer: {flexGrow: 1,padding:10},
  title:{color:colors.primary,fontSize:16,fontWeight:'bold',marginLeft:10,marginTop:10,fontFamily: 'serif'},
  horizontalLine: {height: 2,backgroundColor: colors.primary,marginVertical: 8},
  card: {padding: 10,borderRadius: 10,backgroundColor: '#f7f5ff',elevation: 4,marginTop:10},
  cardTitle: {fontSize: 18,color:colors.primary,fontWeight: 'bold',textAlign: 'center',marginBottom: 10},
  infoContainer: {flexDirection: 'row',justifyContent: 'space-between',marginVertical: 5,color:'#2E0C7D'},
  label: {fontSize: 16,fontWeight: 'bold',color:'#2E0C7D'},
  value: {fontSize: 16,color: 'green',alignItems:'center'},
  legendContainer: {flexDirection: 'row',alignItems: 'center'},
  labelText:{color:'#2E0C7D',fontSize:14,fontWeight:'bold'},
  legendItem: {flexDirection: 'column',alignItems: 'center',justifyContent: 'center',margin: 8,width: '26%'},
  colorBox: {width: 30,height: 30,borderRadius: 10,marginBottom: 4},
  countText: {fontSize: 16,fontWeight: 'bold',textAlign: 'center',color: '#fff',paddingVertical:4},
  cardContainer:{borderRadius:16,marginTop:30,marginBottom:20,backgroundColor:'#efdefc'},
});
export default Attendance;
