/* eslint-disable react-hooks/exhaustive-deps */

import React, { useEffect, useState,useMemo } from 'react';
import 'react-native-reanimated';
import 'react-native-gesture-handler';
import { NavigationContainer, useRoute } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, Text, Image, StatusBar, StyleSheet, TouchableOpacity,Alert } from 'react-native';
import colors from './res/colors/colors.js';
import Svg, { Path } from 'react-native-svg';
import RegisterScreen from './res/login/Register';
import ServerAccessScreen from './res/login/ServerAccess';
import MobileLogin from './res/login/MobileLogin';
import VerifyOtp from './res/login/VerifyOtp';
import MainScreen from './res/Main/MainScreen';
import LeaveApply from './res/Leave/Leave';
import PermissionApply from './res/Permission/Permission';
import LeaveMain from './res/Leave/LeaveMain';
import PermissionMain from './res/Permission/PermissionMain';
import Attendance from './res/Attendance/Attendance';
import Profile from './res/Profile/Profile';
import SplashScreen from './res/SplashScreen/SplashScreen';
import OndutyMain from './res/OnDuty/OndutyMain.js';
import OnDuty from './res/OnDuty/OnDuty';
import TaskSheetMain from './res/TaskSheet/TaskSheetMain';
import TaskSheet from './res/TaskSheet/TaskSheet';
import EmployeeOverView from './res/OverView/EmployeeOverView';
import BalanceRequest from './res/TaskSheet/BalanceRequest.js';
import LeaveApproval from './res/AdminApprovals/LeaveApproval';
import Approval from './res/Approval/Approval.js';
import PermissionApproval from './res/AdminApprovals/PermissionApproval';
import OnDutyApproval from './res/AdminApprovals/OnDutyApproval';
import EmployeeList from './res/Employee/EmployeeList';
import LeftEmployeeList from './res/Employee/LeftEmployeeList';
import NewEmployeeList from './res/Employee/NewEmployeeList';
import ReimbursementAdvanceMain from './res/AdminApprovals/ReimbursementAdvanceMain.js';
import ReimbursementRequestMain from './res/AdminApprovals/ReimbursementRequestMain.js';
import ReimbursementRequestApproval from './res/Approval/ReimbursementRequestApproval.js';
import AdvanceApproved from './res/Approval/AdvanceApproved';
import EmployeeProfile from './res/Employee/EmployeeProfile';
import Notification from './res/Notification/Notification';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AdvanceAmount from './res/TaskSheet/AdvanceAmount';
import PermissionApprove from './res/Approval/PermissionApprove';
import OndutyApprove from './res/Approval/OndutyApprove';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { DrawerActions } from '@react-navigation/native';
import LeavePolicy from './res/Leave/LeavePolicy';
import EmployeeOverview from './res/Employee/EmployeeOverview';
import { IP } from './res/Common/Common.js';


const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

function CustomDrawerContent(props) {
  const [localIpAddress, setLocalIpAddress] = useState('');
  const [userDetails, setUserDetails] = useState(null);
  const [empDetails, setEmpDetails] = useState(null);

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
        const empNo = String(empDetails.EmpNo);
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
        // Alert.alert('Error', 'Failed to fetch profile data.');
      }
    };

    useEffect(() => {
      console.log('Updated userDetails:', userDetails);
    }, [userDetails]);
    const getImageUri = (photoPath) => {
        if (!photoPath) {return null;}
        const fileName = photoPath.split(/[\\/]/).pop();
        return `${IP}/images/${fileName}`;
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

    return (
    <DrawerContentScrollView {...props}>
      <View style={styles.drawerHeader}>
        <Image
          source={
          userData.Photo_Path && userData.Photo_Path !== ''
          ? { uri: getImageUri(userData.Photo_Path) }
          : userData.Gender === 'Female'
          ? require('./res/Image/women.png')
          : require('./res/Image/men.png')}
          style={styles.profileImage}
          resizeMode="cover"
        />
        <Text style={styles.username}>{userData.firstName}</Text>
        <Text style={styles.email}>{userData.email}</Text>
      </View>
      <DrawerItemList {...props} />
    </DrawerContentScrollView>
  );
}

function RightMenuIcon() {
  const navigation = useNavigation();
  return (
    <TouchableOpacity onPress={() => navigation.toggleDrawer()} style={styles.menuButton}>
      <Image source={require('./res/Image/menuii.png')} style={styles.menuicon} />
    </TouchableOpacity>
  );
}

function BackButton() {
  const navigation = useNavigation();
  return (
    <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
      <Image source={require('./res/Image/HR-Back-(W).png')} style={styles.backicon} />
    </TouchableOpacity>
  );
}

function CustomTabBar({ state, descriptors, navigation }) {
  return (
    <View style={styles.tabBarWrapper}>
      <Svg width={100} height={70} viewBox="0 0 100 70" style={styles.curveBackground}>
        <Path fill={colors.primary} d="M0,70 Q50,-20 100,70 Z" />
      </Svg>
      <View style={styles.tabBarContainer}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          if (route.name === 'CenterButton') {return null;}
          return (
            <TouchableOpacity
              key={index}
              onPress={() => navigation.navigate(route.name)}
              style={styles.tabButton}>
              <Image source={descriptors[route.key].options.tabBarIconSource}
              style={[styles.icon, isFocused && styles.iconActive]} />
            </TouchableOpacity>
          );
        })}
      </View>
      <TouchableOpacity style={styles.floatingButton} onPress={() => console.log('FAB Pressed!')}>
        <Image source={require('./res/Image/HR-App-Logo.png')} style={styles.centerIcon} />
      </TouchableOpacity>
    </View>
  );
}

 function BottomTabNavigator() {
  const [userDetails, setUserDetails] = useState(null);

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

  if (!userDetails) {
    return null;
  }  

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ tabBarShowLabel: false, headerShown: false }}
    >
    <Tab.Screen name="MainScreen" component={MainScreen} options={{ tabBarIconSource: require('./res/Image/HR-Home-(W).png') }} />
    <Tab.Screen name="TaskSheet" component={userDetails?.UserRole === 'Admin' ? TaskSheet : Attendance} options={{ tabBarIconSource: require('./res/Image/HR-TaskSheet-(W).png') }}/>
    {/* <Tab.Screen name="TaskSheetMain" component={TaskSheetMain} options={{ tabBarIconSource: require('./res/Image/HR-TaskSheet-(W).png') }} /> */}
    <Tab.Screen name="CenterButton" component={Attendance} options={{ tabBarIconSource: require('./res/Image/HR-App-Logo.png') }} />
    <Tab.Screen name="EmployeeOverView" component={EmployeeOverView} options={{ tabBarIconSource: require('./res/Image/HR-Overview-(W).png') }} />
    <Tab.Screen name="Profile" component={Profile} options={{ tabBarIconSource: require('./res/Image/HR-Profile-(W).png') }} />
    </Tab.Navigator>
  );
}

function DrawerNavigator() {
  const navigation = useNavigation();
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: () => navigation.replace('MobileLogin'),
        },
      ]
    );
  };
  useFocusEffect(
    React.useCallback(() => {
      const parentNavigation = navigation.getParent();
      if (parentNavigation) {
        parentNavigation.dispatch(DrawerActions.closeDrawer());
      }
    }, [navigation])
  );
  return (
    <Drawer.Navigator
      initialRouteName="MainScreen"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerPosition: 'right',
        drawerStyle: { backgroundColor: '#fff' },
        drawerActiveTintColor: colors.primary,
        drawerInactiveTintColor: colors.text,
        headerStyle: { backgroundColor: 'transparent', elevation: 0, shadowOpacity: 0 },
        headerTransparent: true,
        headerTitle: '',
        headerLeft: () => null,
        headerRight: () => <RightMenuIcon />,
      }}
    >
      <Drawer.Screen
        name="MainScreen"
        component={BottomTabNavigator}
        options={{ drawerIcon: () => <Image source={require('./res/Image/hr-resigned-employee.png')} style={styles.drawerIcon} /> }}
      />
      <Drawer.Screen
        name="Leave"
        component={LeaveMain}
        options={{
          headerTitle: 'Leave',
          headerLeft: () => <BackButton />,
          headerStyle: { backgroundColor: colors.primary},
          headerTitleStyle: { color: colors.drawertext,fontSize:18,fontWeight:'500'},
          drawerIcon: () => <Image source={require('./res/Image/hr-Leave-Apply.png')} style={styles.drawerIcon} />,
        }}
      />
      <Drawer.Screen
        name="Permission"
        component={PermissionMain}
        options={{
          headerTitle: 'Permission',
          headerLeft: () => <BackButton />,
          headerStyle: { backgroundColor: colors.primary },
          headerTitleStyle: { color: colors.drawertext,fontSize:18,fontWeight:'500'},
          drawerIcon: () => <Image source={require('./res/Image/hr-resigned-employee.png')} style={styles.drawerIcon} />,
        }}
      />
      <Drawer.Screen
        name="On Duty"
        component={OndutyMain}
        options={{
          headerTitle: 'On Duty',
          headerLeft: () => <BackButton />,
          headerStyle: { backgroundColor: colors.primary },
          headerTitleStyle: { color: colors.drawertext,fontSize:18,fontWeight:'500'},
          drawerIcon: () => <Image source={require('./res/Image/hr-ot-approval.png')} style={styles.drawerIcon} />,
        }}
      />
      <Drawer.Screen
        name="Attendance"
        component={Attendance}
        options={{
          headerTitle: 'Attendance',
          headerLeft: () => <BackButton />,
          headerStyle: { backgroundColor: colors.primary },
          headerTitleStyle: { color: colors.drawertext,fontSize:18,fontWeight:'500'},
          drawerIcon: () => <Image source={require('./res/Image/hr-resigned-employee.png')} style={styles.drawerIcon} />,
        }}
      />
      {/* <Drawer.Screen
        name="LeavePolicy"
        component={LeavePolicy}
        options={{
          headerTitle: 'LeavePolicy',
          headerLeft: () => <BackButton />,
          headerStyle: { backgroundColor: colors.primary },
          headerTitleStyle: { color: colors.drawertext,fontSize:18,fontWeight:'500'},
          drawerIcon: () => <Image source={require('./res/Image/hr-resigned-employee.png')} style={styles.drawerIcon} />,
        }}
      /> */}
      <Drawer.Screen
        name="Logout"
        component={EmptyComponent}
        listeners={{
          drawerItemPress: (e) => {
          e.preventDefault();
          handleLogout();
          },
        }}
        options={{
          headerTitle: 'Logout',
          headerLeft: () => <BackButton />,
          headerStyle: { backgroundColor: '#008080' },
          headerTitleStyle: { color: colors.drawertext,fontSize:18,fontWeight:'500' },
          drawerIcon: () => <Image source={require('./res/Image/hr-logout.png')} style={styles.drawerIcon} />,
        }}
      />
    </Drawer.Navigator>
  );
}
const EmptyComponent = () => null;
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
     <StatusBar backgroundColor='#284185ff' barStyle="light-content" />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="MobileLogin">
          <Stack.Screen name="SplashScreen" component={SplashScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ServerAccess" component={ServerAccessScreen} />
          <Stack.Screen name="MobileLogin" component={MobileLogin} />
          <Stack.Screen name="verifyotp" component={VerifyOtp} />
          <Stack.Screen name="LeaveMain" component={LeaveMain} />
          <Stack.Screen name="Apply Leave" component={LeaveApply} />
          <Stack.Screen name="Apply Permission" component={PermissionApply} />
          <Stack.Screen name="PermissionMain" component={PermissionMain} />
          <Stack.Screen name="OndutyMain" component={OndutyMain}/>
          <Stack.Screen name="Attendance" component={Attendance} />
          <Stack.Screen name="Profile" component={Profile} />
          <Stack.Screen name="OnDuty" component={OnDuty}/>
          <Stack.Screen name="EmployeeOverView" component={EmployeeOverView}/>
          <Stack.Screen name="MainScreen" component={DrawerNavigator} />
          <Stack.Screen name="TaskSheetMain" component={TaskSheetMain}/>
          <Stack.Screen name="TaskSheet" component={TaskSheet}/>
          <Stack.Screen name="BalanceRequest" component={BalanceRequest}/>
          <Stack.Screen name="LeaveApproval" component={LeaveApproval}/>
          <Stack.Screen name="Approval" component={Approval}/>
          <Stack.Screen name="PermissionApproval" component={PermissionApproval}/>
          <Stack.Screen name="OnDutyApproval" component={OnDutyApproval}/>
          <Stack.Screen name="EmployeeList" component={EmployeeList}/>
          <Stack.Screen name="ReimbursementRequestApproval" component={ReimbursementRequestApproval}/>
          <Stack.Screen name="ReimbursementAdvanceMain" component={ReimbursementAdvanceMain}/>
          <Stack.Screen name="ReimbursementRequestMain" component={ReimbursementRequestMain}/>
          <Stack.Screen name="AdvanceApproved" component={AdvanceApproved}/>
          <Stack.Screen name="AdvanceAmount" component={AdvanceAmount}/>
          <Stack.Screen name="EmployeeProfile" component={EmployeeProfile}/>
          <Stack.Screen name="Notification" component={Notification}/>
          <Stack.Screen name="PermissionApprove" component={PermissionApprove}/>
          <Stack.Screen name="OndutyApprove" component={OndutyApprove}/>
          <Stack.Screen name="NewEmployeeList" component={NewEmployeeList}/>
          <Stack.Screen name="LeftEmployeeList" component={LeftEmployeeList}/>
          <Stack.Screen name="LeavePolicy" component={LeavePolicy}/>
          <Stack.Screen name="EmployeeOverview" component={EmployeeOverview}/>
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {position: 'absolute',bottom: 0,width: '100%',alignItems: 'center',justifyContent: 'center'},
  icon: {width: 24,height: 24},
  menuicon:{width: 30,height: 30},
  iconActive: {tintColor: '#FFD700'},
  animatedTabContainer: {position: 'absolute',bottom: 0,left: 0,right: 0,borderRadius: 6,shadowRadius: 10,elevation: 0},
  tabBar: {flexDirection: 'row',justifyContent: 'space-around',paddingVertical: 14,backgroundColor: colors.primary,borderTopRightRadius:10,borderTopLeftRadius:10,elevation:0},
  tabItem: {flex: 1,alignItems: 'center'},
  backicon:{width: 10,height: 18,marginRight:14},
  activeIndicator: {width: 16,height: 10,backgroundColor: '#FFD700',borderRadius: 3,marginTop: 4},
  drawerHeader: {backgroundColor: colors.primary,padding: 10,borderRadius: 10,marginBottom: 10,alignItems: 'center'},
  profileImage: {width: 60,height: 60,borderRadius: 40,marginBottom: 10},
  username: {color: colors.drawertext,fontSize: 18,fontWeight: 'bold',fontFamily: 'serif'},
  email: {color: colors.drawertext,fontSize: 14,marginBottom: 10,fontFamily: 'serif'},
  menuButton: {marginRight: 15},
  backButton: {marginLeft: 10},
  tabBarWrapper: {position: 'absolute',bottom: 0,width: '100%',alignItems: 'center',justifyContent: 'center'},
  curveBackground: {position: 'absolute',bottom: 0,zIndex: -1},
  tabBarContainer: {flexDirection: 'row',justifyContent: 'space-around',width: '100%',backgroundColor: colors.primary,borderTopLeftRadius: 10,borderTopRightRadius: 10,paddingVertical: 16,elevation: 5},
  tabButton: {flex: 1,alignItems: 'center'},
  floatingButton: {position: 'absolute',bottom: 25,width: 60,height: 60,borderRadius: 35,backgroundColor: '#FFF',justifyContent: 'center',alignItems: 'center',elevation: 10,zIndex: 10},
  centerIcon: {width: 40,height: 40},
  drawerIcon: {width: 35,height: 35,},
});
