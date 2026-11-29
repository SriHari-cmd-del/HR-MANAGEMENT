/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect,useRef,useCallback  } from 'react';
import { StyleSheet, View, Text, Image, Animated,ImageBackground, TouchableOpacity,Button,ScrollView,Alert } from 'react-native';
import { Card } from 'react-native-elements';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import RBSheet from 'react-native-raw-bottom-sheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import colors from '../colors/colors';
import { text } from 'body-parser';
import { IP } from '../Common/Common';
import { useFocusEffect } from '@react-navigation/native';


export default function MainScreen() {
  const [fromDate, setFromDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [checkInTime, setCheckInTime] = useState(null);
  const [checkOutTime, setCheckOutTime] = useState(null);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [userDetails, setUserDetails] = useState(null);
  const [localIpAddress, setLocalIpAddress] = useState(null);
  const [PermissionDays, setPermissionDays] = useState({total_permissions: 0,taken_permissions: 0,available: 0});
  const [EarnedLeave, setEarnedLeave] = useState({ yearly_leaves: 0, taken_yearly_leaves: 0 });
  const [CasualLeave, setCasualLeave] = useState({ yearly_leaves: 0, taken_yearly_leaves: 0 });
  const [CompensationLeave, setCompensationLeave] = useState({ yearly_leaves: 0, taken_yearly_leaves: 0 });
  const translateX = new Animated.Value(0);
  const refRBSheet = useRef();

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
      }catch (error) {
        console.error('Error fetching local IP:', error);
      }
    };
    fetchServerDetails();
  }, []);
  
  const getImageUri = (photoPath) => {
        if (!photoPath) {return null;}
        const fileName = photoPath.split(/[\\/]/).pop();
        return `${IP}:5000/images/${fileName}`;
  };
  // useEffect(() => {
  //   const fetchUserDetails = async () => {
  //     try {
  //       const storedUserDetails = await AsyncStorage.getItem('UserDetails');
  //       console.log('Raw UserDetails from AsyncStorage:', storedUserDetails);
  //       if (storedUserDetails) {
  //         const parsedDetails = JSON.parse(storedUserDetails);
  //         setUserDetails(parsedDetails);
  //         console.log('Parsed UserDetails:', parsedDetails);
  //       } else {
  //         console.log('No user details found in AsyncStorage');
  //       }
  //     } catch (error) {
  //       console.error('Error fetching user details:', error);
  //     }
  //   };
  //   fetchUserDetails();
  // }, []);

  useFocusEffect(
  useCallback(() => {
    const fetchUserDetails = async () => {
      try {
        const storedUserDetails = await AsyncStorage.getItem('UserDetails');
        console.log('📦 Raw UserDetails:', storedUserDetails);

        if (storedUserDetails) {
          const parsedDetails = JSON.parse(storedUserDetails);
          console.log('✅ Parsed UserDetails:', parsedDetails);
          setUserDetails(parsedDetails);
        } else {
          console.log('❌ No UserDetails found');
        }
      } catch (err) {
        console.error('Error fetching UserDetails:', err);
      }
    };

    fetchUserDetails();
  }, [])
);
  useEffect(() => {
    const interval = setInterval(() => {
      setFromDate(new Date());
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month}, ${year}`;
  };

  const formatTime = (time) => {
    return new Date(time).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      second:'2-digit',
    });
  };
  const getCurrentDay = () => {
    const days = [
      'Sunday', 'Monday', 'Tuesday', 'Wednesday',
      'Thursday', 'Friday', 'Saturday',
    ];
    const today = new Date();
    return days[today.getDay()];
  };
  
  const handleCheckIn = async () => {
    console.log('handleCheckIn triggered...');
    if (!IP || !userDetails) {
      console.error('Missing local IP or user details.');
      return;
    }
    console.log('IP Address:', IP);
    console.log('User Details:', userDetails);

    try {
      const requestBody = {
        loccode: userDetails.LocCode,
        compcode: userDetails.CompCode,
        machine_id: String(userDetails.EmpNo),
        type: 'IN',
      };
      console.log('Sending request with body:', requestBody);
      const response = await fetch(`${IP}/attendancehr`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      console.log('Raw response:', response);
      console.log('Response status:', response.status);
      const responseText = await response.text();
      console.log('Response body:', responseText);
        if (!response.ok) {
          throw new Error(`Check-in failed: ${responseText}`);
        }
        const result = JSON.parse(responseText);
        setCheckInTime(new Date());
        setIsCheckedIn(true);
        console.log('Check-in successful:', result);
    }catch (error) {
      console.error('Error during check-in:', error);
    }
  };
  
  const handleCheckOut = async () => {
    console.log('handleCheckout triggered...');
    if (!IP || !userDetails) {
      console.error('Missing local IP or user details.');
      return;
    }
    console.log('IP Address:', IP);
    console.log('User Details:', userDetails);
    try {
      const requestBody = {
        loccode: userDetails.LocCode,
        compcode: userDetails.CompCode,
        machine_id: String(userDetails.EmpNo),
        type: 'OUT',
        // checkInTime: new Date().toISOString(),
      };
      console.log('Sending request with body:', requestBody);
      const response = await fetch(`${IP}/attendancehr`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      console.log('Raw response:', response);
      console.log('Response status:', response.status);

      const responseText = await response.text();
      console.log('Response body:', responseText);

      if (!response.ok) {
        throw new Error(`Check-out failed: ${responseText}`);
      }

      const result = JSON.parse(responseText);
        setCheckOutTime(new Date());
        setIsCheckedIn(true);
        console.log('Check-out successful:', result);
    }catch (error) {
      console.error('Error during check-out:', error);
    }

  };

  const handleSwipeEnd = ({ nativeEvent }) => {
    if (nativeEvent.translationX > 100) {
      if (!isCheckedIn) {
        handleCheckIn();
      } else {
        handleCheckOut();
      }
       Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
    }
  };

  useEffect(() => {
    if ( userDetails) {
      console.log('Fetching leave types with IP:', IP, 'and user:', userDetails.EmpNo);
      fetchedLeaveTypes();
    } else {
      console.log('Skipping fetchLeaveTypes - Missing IP or UserDetails');
    }
  }, [ userDetails]);
 const fetchedLeaveTypes = async () => {
        try {
          if (!IP || !userDetails?.EmpNo) {
            Alert.alert('Error', 'Missing server details or user info.');
            return;
          }
          const emp_id = String(userDetails.EmpNo);
          console.log('Employee ID:', userDetails?.EmpNo);
          const response = await fetch(`${IP}/leave_typeshr`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ emp_id: emp_id}),
          });

          const permissionDaysRequest  = await fetch(`${IP}/permission_Dayshr`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ emp_id: emp_id}),
          });

            const responseText = await response.text();
            console.log('Response body:', responseText);

            const permissionResponsetxt = await permissionDaysRequest.text();
            console.log('Response body:', permissionResponsetxt);

            if (!response.ok) {
                throw new Error(`Check-in failed: ${responseText}`);
            }

            const responseData = JSON.parse(responseText);
            console.log('Full API Response:', responseData);

            const permissionData = JSON.parse(permissionResponsetxt);
            console.log('Full API Response:', permissionData);

        if (!responseData.data || responseData.data.length === 0) {
            console.error('No leave data received.');
            return;
        }

        const leaveRecords = responseData.data;
        console.log('Parsed Leave Records:', leaveRecords);

        const earnedLeave = leaveRecords.find(item => item.LeaveType === 'Earned Leave') || { yearly_leaves: 0, taken_yearly_leaves: 0 };
        const casualLeave = leaveRecords.find(item => item.LeaveType === 'Casual Leave') || { yearly_leaves: 0, taken_yearly_leaves: 0 };
        const compensationLeave = leaveRecords.find(item => item.LeaveType === 'Compensation Holiday') || { yearly_leaves: 0, taken_yearly_leaves: 0 };

        setEarnedLeave(earnedLeave);
        setCasualLeave(casualLeave);
        setCompensationLeave(compensationLeave);

        if (!permissionData.data || permissionData.data.length === 0) {
            console.error('No permission data received.');
            return;
        }
        const permissionRecords = permissionData.data;
        console.log('Parsed Leave Records:', permissionRecords);

        setPermissionDays(permissionRecords[0]);

    } catch (error) {
        console.error('Error fetching leave data:', error);

        if (error instanceof TypeError) {
            console.error('TypeError encountered:', error.message);
        } else {
            console.error('Unknown error:', error);
        }
        }
      };
  return (
  <View style={styles.container}>
    <ScrollView contentContainerStyle={{ flexGrow: 0 }} keyboardShouldPersistTaps="handled">
        <View style={styles.headerContent}>
          <View style={styles.header}>
            <Image
            source={
            userDetails?.Photo_Path
            ? { uri: getImageUri(userDetails.Photo_Path) }
            : userDetails?.Gender === 'Female'
            ? require('../Image/women.png')
            : require('../Image/men.png')
            }
            style={styles.profile}
            resizeMode="cover"
            />
            <View style={styles.title}>
              <Text style={styles.user}> {userDetails ? userDetails?.FirstName : 'Loading...'}</Text>
              <Text style={styles.userDetails}>{userDetails ? userDetails?.EmpNo : 'Loading...'}</Text>
            </View>
          </View>
          <View style={styles.headerdetails}>
            <Text style={styles.headerdetailsText}>Welcome! Refreshing {getCurrentDay()}</Text>
          </View>
          <View style={styles.overview}>
            <Text style={styles.overviewText}>Today's Overview</Text>
          </View>
          <Card containerStyle={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.dateText}>{formatDate(fromDate)}</Text>
              <View style={styles.cardContentDetails}>
                <Text style={styles.time}>{formatTime(time)}</Text>
                <Image source={require('../Image/HR-Clock-3.png')} style={styles.clockIcon} />
              </View>
            </View>
            <PanGestureHandler onHandlerStateChange={handleSwipeEnd}>
              <Animated.View style={[styles.swipeButton, { transform: [{ translateX }] }]}>
                <Image source={require('../Image/arrows.png')} style={styles.swipeIcon} />
                <Text style={styles.buttonText}>{isCheckedIn ? 'Swipe Right to Check-Out' : 'Swipe Right to Check-In'}</Text>
              </Animated.View>
            </PanGestureHandler>
            <View style={styles.timeContent}>
              <View style={styles.timeSection}>
                <Image source={require('../Image/HR-Check-In.png')} style={styles.timeIcon} />
                <Text style={styles.timeText}>Check-In</Text>
                <Text style={styles.timeValue}>{checkInTime ? formatTime(checkInTime) : '--:--'}</Text>
              </View>
              <View style={styles.timeSection}>
                <Image source={require('../Image/HR-Check-Out.png')} style={styles.timeIcon} />
                <Text style={styles.timeText}>Check-Out</Text>
                <Text style={styles.timeValue}>{checkOutTime ? formatTime(checkOutTime) : '--:--'}</Text>
              </View>
            </View>
          </Card>
          <Card containerStyle ={styles.leaveCard}>
            <View style={styles.leaveDetails}>
              <Text style={styles.leaveText}>Leave Details</Text>
               <View style={styles.horizontalLine} />
            </View>
            <View style={styles.boxes}>
              <View style={[styles.box,{flex:1}]}>
                <View style={styles.boxContent}>
                  <Image source={require('../Image/HR-P.L-days.png')} style={styles.Icon}/>
                  <View style={styles.content}>
                    <Text style={styles.text}>P.L Days</Text>
                    <Text style={styles.textValue}>{EarnedLeave?.yearly_leaves ? String(EarnedLeave.yearly_leaves) : '0'}</Text>
                  </View>
                </View>
                <View style={styles.boxContent}>
                  <Image source={require('../Image/HR-Taken-P.L-Days.png')} style={styles.Icon}/>
                  <View style={styles.content}>
                    <Text style={styles.text}>Taken P.L</Text>
                    <Text style={styles.textValue}>{EarnedLeave?.taken_yearly_leaves ? String(EarnedLeave.taken_yearly_leaves) : '0'}</Text>
                  </View>
                </View>
              </View>
              <View style={[styles.box,{flex:1}]}>
                <View style={styles.boxContent}>
                  <Image source={require('../Image/HR-C.L-days.png')} style={styles.Icon}/>
                  <View style={styles.content}>
                    <Text style={styles.text}>C.L Days</Text>
                   <Text style={styles.textValue}>{CompensationLeave?.yearly_leaves ? String(CompensationLeave.yearly_leaves) : '0'}</Text>
                  </View>
                </View>
                <View style={styles.boxContent}>
                  <Image source={require('../Image/HR-Taken-C.L-days.png')} style={styles.Icon}/>
                  <View style={styles.content}>
                    <Text style={styles.text}>Taken C.L</Text>
                   <Text style={styles.textValue}>{CompensationLeave?.taken_yearly_leaves ? String(CompensationLeave.taken_yearly_leaves) : '0'} </Text>
                  </View>
                </View>
              </View>
            </View>
          </Card>
          <Card containerStyle ={styles.permissionCard}>
            <View style={styles.permission}>
              <Text style={styles.permissionText}>Permission</Text>
               <View style={styles.horizontalLine} />
            </View>
            <View style={styles.permissionContent}>
              <View style={styles.percontent}>
                <Text style={styles.perAvailable}>Available :</Text>
                <Text style={styles.perValue}>{PermissionDays?.total_permissions?.toString() || '0'}</Text>
                <Text style={styles.perAvailable}>Taken :</Text>
                <Text style={styles.perValue}>{PermissionDays?.taken_permissions?.toString() || '0'}</Text>
                <Text style={styles.perAvailable}>Balance :</Text>
                <Text style={styles.perValue}>{PermissionDays?.available?.toString() || '0'}</Text>
              </View>
            </View>
          </Card>
        </View>
    </ScrollView>
  </View>
);
}
const styles = StyleSheet.create({
  container: {flex: 1,backgroundColor:'#FFF'},
  headerContent:{flex:1,marginBottom:70,},
  arrow:{width:24,height:24},
  boxes:{flexDirection:'row',borderRadius:10},
  pldays:{flexDirection:'row'},
  permissionIcon:{width:34,marginTop:10,marginBottom:4,height:34},
  text:{color:colors.primary,fontWeight:'bold',fontFamily: 'serif',fontSize:13},
  horizontalLine: {height: 1,backgroundColor: colors.primary,marginVertical: 8},
  cardContentDetails:{flexDirection:'row'},
  timeIcon:{height:40,width:40},
  textBalance:{fontSize:11,fontFamily:'Poppins-Regular',paddingTop:6,marginTop:2,color: '#333'},
  overview:{marginLeft:20},
  leaveText:{fontSize:14,fontWeight:'bold',color:colors.primary,fontFamily: 'serif'},
  clContent:{borderRadius:10,padding:6,width:130,height:70},
  ClContent:{borderRadius:10,padding:6,width:130,height:70,marginTop:14},
  contenttwo:{borderRadius:10,padding:6,width:130,height:70,marginTop:14},
  takenClText:{fontSize:16,fontFamily:'Poppins-Regular',paddingTop:6,fontStyle:'italic'},
  leaveContents:{flexDirection:'row',justifyContent:'space-between'},
  leaveCard:{borderRadius:10,elevation:0},
  moreDetails:{flexDirection:'row'},
  clockIcon:{height:24,width:28,marginLeft:6},
  image: {height: '100%',width: '100%'},
  overviewText:{fontSize:14,fontWeight:'bold',color:colors.primary,fontFamily: 'serif'},
  boxContent:{flexDirection:'row'},
  box:{padding:10},
  permissionCard:{borderRadius:10,padding:10,elevation:0},
  permissionContent:{padding:10},
  percontent:{flexDirection:'row'},
  perAvailable:{color:colors.primary,fontSize:13,fontWeight:'bold',marginTop:4,fontFamily: 'serif'},
  permissionText:{color:colors.primary,fontSize:14,fontWeight:'bold',marginLeft:6,fontFamily: 'serif'},
  perValue:{marginLeft:10,width:'14%',fontWeight:'bold',fontSize:18,color:'#2E0C7D'},
  plText:{fontSize:16,fontFamily:'Poppins-Regular',paddingTop:6},
  clText:{fontSize:16,fontFamily:'Poppins-Regular',paddingTop:6,fontStyle:'italic'},
  takenPlText:{fontSize:16,fontFamily:'Poppins-Regular',paddingTop:6,fontStyle:'italic'},
  textValue: {backgroundColor: '#f0f0f0',paddingHorizontal: 10,paddingVertical: 5,borderRadius: 5,fontWeight: 'bold',textAlign: 'center',color:'#2E0C7D',fontSize:18,alignSelf: 'flex-start',marginTop: 5,minWidth: 50},
  content: {flexDirection: 'column',alignItems: 'center',marginTop:10},
  timeContent: {flexDirection: 'row',justifyContent: 'space-between',backgroundColor: '#f3e3fa',borderRadius: 10,padding: 10,marginTop: 10},
  swipeButton: {flexDirection: 'row',backgroundColor: colors.primary,padding: 15,borderRadius: 40,alignItems: 'center',justifyContent: 'center',marginTop: 10,alignSelf: 'center'},
  swipeIcon: {width: 30,height: 30,marginRight: 10},
  Icon:{width: 46,height: 46,marginRight: 10,marginTop: 14},
  timeSection: {alignItems: 'center'},
  timeText: {fontSize: 14,color: '#360c96',fontWeight: 'bold',fontFamily: 'serif'},
  timeValue: {fontSize: 16,color: '#360c96',marginTop: 5,fontFamily:'Poppins-Regular'},
  title: {flexDirection: 'column',marginLeft: 10},
  user: {fontSize: 16,fontWeight: 'bold',color:colors.primary,fontFamily: 'serif'},
  userDetails: {fontSize: 14,marginLeft:4,fontWeight:'bold',fontFamily: 'serif',color:'#2E0C7D'},
  profile: {width: 55,height: 55,borderRadius: 55},
  header: {marginLeft: 20,marginTop: 20,marginBottom:10,flexDirection: 'row',alignItems: 'center'},
  headerdetails:{padding:10,marginLeft:10},
  headerdetailsText:{fontFamily: 'fantasy',fontSize: 14,color:'#2E0C7D'},
  card: {marginTop: 20,padding: 15,borderRadius: 10,elevation:0,backgroundColor: '#f9f9f9'},
  cardContent: {flexDirection: 'row',justifyContent: 'space-between'},
  dateText: {fontSize: 16,fontFamily:'Poppins-Regular',color:'#2E0C7D',fontWeight:'bold'},
  time: {fontSize: 16,fontWeight: 'bold',color:'#2E0C7D'},
  buttonText: {color: 'white',fontSize: 16,fontWeight: 'bold'},
});
