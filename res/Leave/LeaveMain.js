/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect,useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Alert, BackHandler,Image } from 'react-native';
import { FAB } from 'react-native-paper';
import { BottomSheet } from 'react-native-elements';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import colors from '../colors/colors';
import { useIsFocused } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import { DrawerActions } from '@react-navigation/native';
import { IP } from '../Common/Common';

export default function LeaveMain ({navigate}) {
  const navigation = useNavigation();
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [localIpAddress, setLocalIpAddress] = useState('');
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [userDetails, setUserDetails] = useState(null);
  const isFocused = useIsFocused();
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
    if (isFocused) {
      fetchData ();
    }
  }, [isFocused]);

  useEffect(() => {
    if (selectedStatus !== 'All') {
      fetchData();
    } else {
      setData([]);
    }
  }, [selectedStatus, IP]);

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
    if (!IP) {
      console.log('Server IP not set yet.');
      return;
    }
    // if (!userDetails || !userDetails?.EmpNo) {
    //   Alert.alert('Error', 'User details are missing.');
    //   return;
    // }
    try {
      console.log('Employee IDDD:', userDetails?.EmpNo);
      const apiUrls = {
        Accepted: `${IP}/leave-main-approvedhr?EmpNo=${userDetails?.EmpNo}`,
        Submitted: `${IP}/leave-main-pendinghr?EmpNo=${userDetails?.EmpNo}`,
        Rejected: `${IP}/leave-main-rejectionhr?EmpNo=${userDetails?.EmpNo}`,
      };
      const API_URL = apiUrls[selectedStatus];
      setLoading(true);
      const response = await fetch(API_URL);
      const result = await response.json();

      const leaveData = result.data || [];
      if (!Array.isArray(leaveData)) {
        Alert.alert('Error', 'Invalid API response format.');
        setData([]);
        return;
      }
      setData(leaveData);
    } catch (error) {
      // Alert.alert('Error', 'Failed to fetch leave data.');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
  }};

  const openBottomSheet = (leave) => {
    setSelectedLeave(leave);
    setIsVisible(true);
  };

  useEffect(() => {
    setSelectedStatus('Submitted');
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      navigation.dispatch(DrawerActions.closeDrawer());
    }, [navigation])
  );

  useEffect(() => {
    if (selectedStatus !== 'All' && IP) {
      fetchData();
    }
  }, [selectedStatus, IP, userDetails]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Submitted': return '#FFA500';
      case 'Accepted': return '#28A745';
      case 'Rejected': return '#DC3545';
      default: return '#777';
    }
  };
  return (
    <View style={styles.container}>
      <View style={styles.headerContent}>
        <View style={styles.tabContainer}>
          {[  'Submitted','Accepted','Rejected'].map((status) => (
            <TouchableOpacity
              key={status}
              style={[styles.tab, selectedStatus === status && styles.activeTab]}
              onPress={() => setSelectedStatus(status)}>
              <Text style={[styles.tabText, selectedStatus === status && styles.activeTabText]}>
                  {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {loading ? (
            <ActivityIndicator size="large" color="#007BFF" />
          ) : data.length === 0 ? (
            <Text style={styles.noData}>No leave records found.</Text>
          ) : (
          <FlatList
            data={data}
            keyExtractor={(item, index) => item.Auto_ID.toString()}
            renderItem={({ item }) => {
              const borderColor =
              selectedStatus === 'Submitted' ? 'orange' :
              selectedStatus === 'Accepted' ? 'green' : 'red';
              return (
                <TouchableOpacity onPress={() => openBottomSheet(item)}>
                  <View style={[styles.leaveCard, { borderLeftColor: borderColor, borderRightColor: borderColor, borderRightWidth: 6 }]}>
                    <View style={styles.dateContainer}>
                      <Text style={styles.date}>{item.FromDate}</Text>
                      <Text style={styles.dates}> - </Text>
                      <Text style={styles.date}>{item.ToDate}</Text>
                    </View>
                    <Text style={styles.type}>{item.LeaveType}</Text>
                     <View style={[styles.statusBadge, { backgroundColor: borderColor }]}>
                                     <Text style={[styles.statusText, { color: 'white' }]}>{selectedStatus}</Text>
                                   </View>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        )}
        <FAB style={styles.fab}
          icon={() => <Image source={require('../Image/iconsplus.png')} style={{ tintColor: 'white', width: 24, height: 24 }} />}   onPress={() => {
          navigation.openDrawer();
          navigation.navigate('Apply Leave');
          }}
        />
        <BottomSheet isVisible={isVisible} onBackdropPress={() => setIsVisible(false)}>
          <View style={styles.bottomSheetContainer}>
            <TouchableOpacity style={styles.closeButton} onPress={() => setIsVisible(false)}>
              <Text style={styles.closeButtonText}>⬇ Down</Text>
            </TouchableOpacity>
            <Text style={styles.sheetTitle}>{selectedLeave?.LeaveType || 'Leave Info'}</Text>
            <View style={styles.separator} />
            <View style={styles.infoRow}>
              <View style={styles.infoBox}>
                <Text style={styles.label}>📅 From</Text>
                <Text style={styles.value}>{selectedLeave?.FromDate || 'N/A'}</Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.label}>📅 To</Text>
                <Text style={styles.value}>{selectedLeave?.ToDate || 'N/A'}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoBox}>
                <Text style={styles.label}>📌 Status</Text>
                <Text style={[styles.statusValue, { color: getStatusColor(selectedStatus) }]}>
                  {selectedStatus || 'N/A'}
                </Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.label}>✍️ Reason</Text>
                <Text style={styles.value}>{selectedLeave?.Reason || 'N/A'}</Text>
              </View>
            </View>
          </View>
        </BottomSheet>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F8F9FB'},
  headerContent:{flex: 1,padding: 10,paddingBottom:0,marginTop: 60},
  tabContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
  tab: {paddingVertical: 8, paddingHorizontal: 25, borderRadius: 20, backgroundColor: '#E0E0E0'},
  activeTab: {backgroundColor: colors.primary},
  tabText: { fontSize: 14, color: '#333' },
  activeTabText: {color: '#FFF',fontWeight: 'bold'},
  leaveCard: {flexDirection: 'row',alignItems: 'center',backgroundColor: '#FFF',borderRadius: 10,padding: 12,marginBottom: 10,elevation: 3,shadowColor: '#711A75',shadowOffset: { width: 0, height: 2 },shadowOpacity: 0.1,shadowRadius: 4,borderLeftWidth: 6},
  horizontalLine: {height: 2,backgroundColor: colors.primary,marginVertical: 8},
  dateContainer: { flex: 1, alignItems: 'flex-start' },
  dates: { fontSize: 12, color: '#444', textAlign: 'center'},
  date: { fontSize: 14, fontWeight: 'bold' ,color: '#2E0C7D'},
  type: { flex: 1,fontSize: 16, fontWeight: 'bold', color: colors.primary },
  status: { fontSize: 14, fontWeight: 'bold' ,marginRight:10},
  accepted: { color: 'green' },
  submitted: { color: 'orange' },
  rejected: { color: 'red' },
  statusBadge: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: colors.primary },
  noData: { textAlign: 'center', fontSize: 16, color: '#888', marginTop: 20 },
  bottomSheetContainer: {backgroundColor: '#f3e1f7',padding: 20,borderTopLeftRadius: 25,borderTopRightRadius: 25,shadowColor: '#000',shadowOpacity: 0.2,shadowOffset: { width: 0, height: -2 },shadowRadius: 10,elevation: 6},
  closeButton: {alignSelf: 'flex-end',padding: 12,paddingHorizontal: 16,backgroundColor: colors.primary,borderRadius: 10,marginBottom: 10},
  closeButtonText: {fontSize: 14,color: 'white',fontWeight: 'bold'},
  sheetTitle: {fontSize: 20,fontWeight: '700',color: colors.primary,textAlign: 'center',marginBottom: 10,fontFamily: 'serif'},
  separator: {height: 2,backgroundColor: colors.primary,marginVertical: 10},
  infoRow: {flexDirection: 'row',justifyContent: 'space-between',marginBottom: 15},
  infoBox: {flex: 1,marginHorizontal: 5,padding: 12,backgroundColor: '#f9f9f9',borderRadius: 12,elevation: 1},
  label: {fontSize: 16,color: '#2E0C7D',marginBottom: 4,fontWeight: 'bold'},
  value: {fontSize: 14,fontWeight: 'bold',color: 'green'},
  statusValue: {fontSize: 16,fontWeight: '700'},
});

