/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback ,useRef} from 'react';
import { Image,View,Text,TouchableOpacity,FlatList,StyleSheet,ActivityIndicator,Alert,BackHandler,RefreshControl,Animated,Dimensions} from 'react-native';
import { FAB } from 'react-native-paper';
import { BottomSheet } from 'react-native-elements';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { color } from 'react-native-elements/dist/helpers';
import colors from '../colors/colors';
import { IP } from '../Common/Common';


import { useIsFocused } from '@react-navigation/native';
  const screenWidth = Dimensions.get('window').width;

  const TaskSheetMain = () => {

  const navigation = useNavigation();
  const [selectedStatus, setSelectedStatus] = useState('Pending');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [localIpAddress, setLocalIpAddress] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [userDetails, setUserDetails] = useState(null);
  const tabAnim = useRef(new Animated.Value(0)).current;
  const [isExpanded, setIsExpanded] = useState(false);
  const fabOneAnim = useRef(new Animated.Value(0)).current;
  const fabTwoAnim = useRef(new Animated.Value(0)).current;
const isFocused = useIsFocused();
  const toggleFAB = () => {
    if (isExpanded) {
      Animated.timing(fabOneAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
      Animated.timing(fabTwoAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setIsExpanded(false);
      });
    } else {
      setIsExpanded(true);
      Animated.timing(fabOneAnim, { toValue: -70, duration: 200, useNativeDriver: true }).start();
      Animated.timing(fabTwoAnim, { toValue: -140, duration: 200, useNativeDriver: true }).start();
    }
  };

  const handleTabChange = (status) => {
    setSelectedStatus(status);
    Animated.timing(tabAnim, {
      toValue: status === 'Pending' ? 0 : screenWidth / 2,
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
        if (storedUserDetails) {
          const parsedDetails = JSON.parse(storedUserDetails);
          setUserDetails(parsedDetails);
        }
      }catch (error) {
        console.error('Error fetching user details:', error);
      }
    };
    fetchUserDetails();
  }, []);

  useEffect(() => {
    if (userDetails && IP) {
      fetchData();
    }
  }, [selectedStatus, IP, userDetails]);

  useEffect(() => {
    const backAction = () => {
      if (isVisible) {
        setIsVisible(false);
        return true;
      }
      return false;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [isVisible]);

  const fetchData = async () => {

    try {
      if (!userDetails?.EmpNo) {
        return;
      }
      const empno = String(userDetails.EmpNo);
       const statusValue =
      selectedStatus === 'Pending'
      ? 0
      : selectedStatus === 'Approved'
      ? 1
      : selectedStatus === 'Rejected'
      ? -1
      : null;
      const API_URL = `${IP}/reimbursement_list?emp_id=${empno}&status=${statusValue}`;
      setLoading(true);
      const response = await fetch(API_URL);
      const result = await response.json();
      console.log('API Response:', result);
      if (response.ok) {
        setData(result.data || []);
      }else {
        Alert.alert('Error', result.message || 'Failed to fetch task data.');
        setData([]);
      }
    }catch (error) {
      Alert.alert('Error', 'Failed to fetch task data.');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

    useEffect(() => {
      fetchData();
  }, [selectedStatus, IP, userDetails]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, [selectedStatus]);

  const openBottomSheet = (task) => {
    setSelectedTask(task);
    setIsVisible(true);
  };
 useEffect(() => {
    if (isFocused) {
      fetchData();
    }
  }, [isFocused]);
return (
  <View style={styles.container}>
    <View style={styles.toolbar}>
      <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
        <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
      </TouchableOpacity>
      <Text style={styles.toolbarTitle}>Reimbursement Details</Text>
    </View>
    <View style={styles.header}>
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
            <TouchableOpacity onPress={() => openBottomSheet(item)}>
              <View style={[styles.taskCard,{ borderLeftColor: borderColor, borderRightColor: borderColor }]}>
                <View style={styles.taskInfo}>
                  <Text style={styles.taskTitle}>{item.TransOrRequestNo}</Text>
                  <Text style={styles.taskDesc}>{item.ClientName ? item.ClientName : 'No description available'}</Text>
                  <Text
                    style={[
                    styles.taskDate,
                    item.DescStatus === 'Advance'
                    ? { color: 'green' }
                    : item.DescStatus === 'Request'
                    ? { color: '#e06e10' }
                    : { color: 'gray' },
                    ]}
                  >
                  {item.DescStatus || 'N/A'}
                  </Text>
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
    <View style={styles.fabContainer}>
      {isExpanded && (
        <>
          <Animated.View style={[styles.fabWrapper, { transform: [{ translateY: fabTwoAnim }] }]}>
            <FAB
              style={styles.fab}
              icon={() => <Image source={require('../Image/HR-TaskSheet-(W).png')} style={styles.fabIcon} />}
              onPress={() => navigation.navigate('BalanceRequest')}
            />
          </Animated.View>
          <Animated.View style={[styles.fabWrapper, { transform: [{ translateY: fabOneAnim }] }]}>
            <FAB
              style={styles.fab}
              icon={() => <Image source={require('../Image/HR-TaskSheet-(W).png')} style={styles.fabIcon} />}
              onPress={() => navigation.navigate('AdvanceAmount')}
            />
          </Animated.View>
        </>
      )}
      <FAB
        style={styles.mainFab}
        icon={() => <Image source={require('../Image/iconsplus.png')} style={styles.fabIcon} />}
        onPress={toggleFAB}
      />
    </View>
    <BottomSheet isVisible={isVisible} onBackdropPress={() => setIsVisible(false)}>
      <View style={styles.bottomSheetContainer}>
        <TouchableOpacity style={styles.closeButton} onPress={() => setIsVisible(false)}>
          <Text style={styles.closeButtonText}>⬇ Close</Text>
        </TouchableOpacity>
        {selectedTask ? (
          <>
            <View><Text style={styles.sheetTitle}>Reimbursement Info</Text></View>
            <View style={styles.separator} />
            <View style={styles.infoRow}>
              <View style={styles.infoBox}>
                <Text style={styles.label}>🧑 ClientName</Text>
                <Text style={styles.value}>{selectedTask.ClientName || 'N/A'}</Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.label}>📅 Description</Text>
                <Text style={styles.value}>{selectedTask.Description || 'N/A'}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoBox}>
                <Text style={styles.label}>📌 Status</Text>
                <Text style={[styles.statusValue, { color: selectedStatus === 'Pending' ? 'orange' : 'green' }]}>
                  {selectedStatus || 'N/A'}
                </Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.label}>⏳ Assigned </Text>
                <Text style={styles.value}>{selectedTask.FromDate || 'N/A'}</Text>
              </View>
            </View>
          </>
        ) : (
          <Text style={styles.noData}>No task selected.</Text>
        )}
      </View>
    </BottomSheet>
  </View>
);
};

const styles = StyleSheet.create({
  header:{flex: 1, backgroundColor: '#fff', padding: 10,marginBottom: 50},
  toolbar: {height: 60,width: '100%',backgroundColor: colors.primary,flexDirection: 'row',alignItems:'center'},
  toolbarTitle: {color: '#fff',fontSize: 16,marginStart:10,fontWeight: 'bold'},
  backIcon:{width: 10,height: 18,marginLeft: 13,marginRight:10},
  container: { flex: 1 },
  taskCard: {flexDirection: 'row',alignItems: 'center',backgroundColor: 'white',borderRadius: 10,padding: 10,marginHorizontal: 3,marginVertical: 5,elevation: 4,borderLeftWidth: 6,borderRightWidth: 6,shadowColor: '#000',shadowOffset: { width: 0, height: 2 },shadowOpacity: 0.1,shadowRadius: 4},
  taskInfo: {flex: 1,padding: 0},
  taskTitle: { fontSize: 16, fontWeight: 'bold', color: colors.primary },
  taskDesc: { fontSize: 16, color: '#2E0C7D',fontWeight: 'bold' },
  taskDate: { fontSize: 14, color: '#1a5e36',width:70,paddingVertical:6,borderRadius:10,fontWeight:'bold'},
  status: { fontSize: 14, fontWeight: 'bold',padding: 8,borderRadius: 8 },
  bottomSheetContainer: {backgroundColor: '#f3e1f7',padding: 20,borderTopLeftRadius: 25,borderTopRightRadius: 25,shadowColor: '#000',shadowOpacity: 0.2,shadowOffset: { width: 0, height: -2 },shadowRadius: 10,elevation: 10},
  closeButton: {alignSelf: 'flex-end',padding: 12,paddingHorizontal: 16,backgroundColor: colors.primary,borderRadius: 10,marginBottom: 10},
  closeButtonText: {fontSize: 14,color: 'white',fontWeight: 'bold'},
  sheetTitle: {fontSize: 20,fontWeight: '700',color: colors.primary,textAlign: 'center',marginBottom: 10},
  separator: {height: 1,backgroundColor: colors.primary,marginVertical: 10},
  infoRow: {flexDirection: 'row',justifyContent: 'space-between',marginBottom: 15},
  infoBox: {flex: 1,marginHorizontal: 5,padding: 12,backgroundColor: '#f9f9f9',borderRadius: 12,elevation: 2},
  label: {fontSize: 16,color: '#2E0C7D',marginBottom: 4,fontWeight: 'bold'},
  value: {fontSize: 14,fontWeight: 'bold',color: 'green'},
  statusValue: {fontSize: 16,fontWeight: '700'},
  noData: {fontSize: 16,color: '#999',textAlign: 'center',marginTop: 20},
  fabContainer: { position: 'absolute', right: 20, bottom: 70, alignItems: 'center' },
  fabWrapper: { position: 'absolute' },
  mainFab: { backgroundColor: colors.primary },
  fab: { backgroundColor: colors.primary },
  fabIcon: { tintColor: 'white', width: 24, height: 24 },
  tabContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
  tab: { paddingVertical: 8, paddingHorizontal: 26, borderRadius: 20, backgroundColor: '#E0E0E0' },
  activeTab: { backgroundColor: colors.primary},
  tabText: { fontSize: 14, color: '#333' },
  activeTabText: { color: '#FFF',fontWeight:'bold' },
  rejection: {backgroundColor: '#f8d7da',color:'#e74c3c',fontWeight: 'bold'},
  pending: {backgroundColor: '#fff3e0',color: '#f39c12'},
  approved: {backgroundColor: '#e8f5e9',color: '#27ae60'},
});
export default TaskSheetMain;
