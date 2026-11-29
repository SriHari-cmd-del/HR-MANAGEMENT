/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import {View, Text, TouchableOpacity, FlatList, StyleSheet,ActivityIndicator, Alert,Image} from 'react-native';
import { FAB } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import colors from '../colors/colors';
import { BottomSheet } from 'react-native-elements';
import { useFocusEffect } from '@react-navigation/native';
import { DrawerActions } from '@react-navigation/native';
import { useIsFocused } from '@react-navigation/native';
import { IP } from '../Common/Common';

export default function PermissionMain({navigate}) {
  const navigation = useNavigation();
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [localIpAddress, setLocalIpAddress] = useState('');
  const [userDetails, setUserDetails] = useState(null);
  const [selectedPermission, setSelectedPermission] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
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
    React.useCallback(() => {
      navigation.dispatch(DrawerActions.closeDrawer());
    }, [navigation])
  );
  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const storedUserDetails = await AsyncStorage.getItem('UserDetails');
        console.log('Raw UserDetails from AsyncStorage:', storedUserDetails);

        if (storedUserDetails) {
          const parsedDetails = JSON.parse(storedUserDetails);
          setUserDetails(parsedDetails);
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

  useEffect(() => {
    if (selectedStatus !== 'All') {
      fetchData();
    } else {
      setData([]);
    }
  }, [selectedStatus, IP]);

  const fetchData = async () => {
    if (!IP) {
      console.log('Server IP not set yet.');
      return;
    }

    if (!userDetails || !userDetails.EmpNo) {
      console.log('User details not available yet.');
      return;
    }

    try {
      const empNo = String(userDetails.EmpNo);
      const apiUrls = {
        Accepted: `${IP}/permission-main-approvedhr?EmpNo=${empNo}`,
        Submitted: `${IP}/permission-main-pendinghr?EmpNo=${empNo}`,
        Rejected: `${IP}/permission-main-rejectionhr?EmpNo=${empNo}`,
      };

      const API_URL = apiUrls[selectedStatus];
      setLoading(true);
      const response = await fetch(API_URL);
      const text = await response.text();
      const result = JSON.parse(text);
      const leaveData = result.data || [];

      if (!Array.isArray(leaveData)) {
        console.error('Invalid API response format:', result);
        setData([]);
        return;
      }

      setData(leaveData);
    } catch (error) {
      console.error('Error fetching data:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (IP && userDetails) {
      setSelectedStatus('Submitted');
    }
  }, [IP, userDetails]);
  useEffect(() => {
    if (isFocused) {
      fetchData();
    }
  }, [isFocused]);

  useEffect(() => {
    if (selectedStatus !== 'All' && IP && userDetails) {
      fetchData();
    }
  }, [selectedStatus, IP, userDetails]);


  const openBottomSheet = (leave) => {
    setSelectedPermission(leave);
    setIsVisible(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Submitted': return '#FFA500';
      case 'Accepted': return '#28A745';
      case 'Rejected': return '#DC3545';
      default: return '#777';
    }
  };
  const mapStatus = (status) => {
    switch (String(status)) {
      case '0': return 'Pending';
      case '1': return 'Accepted';
      case '-1': return 'Rejected';
      default: return 'submitted';
    }
  };
  return (
    <View style={styles.container}>
      <View style = {styles.headerContent}>
        <View style={styles.tabContainer}>
          {[  'Submitted', 'Accepted','Rejected'].map((status) => (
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
          keyExtractor={(item) => item.Auto_ID.toString()}
          renderItem={({ item }) => {
          const borderColor = selectedStatus === 'Submitted' ? 'orange' : selectedStatus === 'Accepted' ? 'green' : 'red';
          return (
            <TouchableOpacity onPress={() => openBottomSheet(item)}>
              <View style={[styles.cardContainer, { borderLeftColor: borderColor, borderRightColor: borderColor, borderLeftWidth: 6, borderRightWidth: 6 }]}>
                <View style={styles.cardHeader}>
                  <Text style={styles.leaveType}>
                    Permission <Text style={styles.blueText}>{item.LeaveType}</Text>
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: borderColor }]}>
                    <Text style={[styles.statusText, { color: 'white' }]}>{mapStatus(item.Status)}</Text>
                  </View>
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.dateReasonRow}>
                    <View style={styles.dateSection}>
                      <View style={styles.dateColumn}>
                        <Text style={styles.dateLabel}>From</Text>
                        <Text style={styles.date}>{item.FromDate}</Text>
                      </View>
                      <View style={styles.dateColumn}>
                        <Text style={styles.dateLabel}>To</Text>
                        <Text style={styles.date}>{item.ToDate}</Text>
                      </View>
                    </View>
                    <View style={styles.reasonSection}>
                      <View style={styles.dateColumn}>
                        <Text style={styles.dateLabel}>Reason</Text>
                        <Text style={styles.reasonText}>{item.Perm_Reason}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
          }}
        />
        )}
        <FAB
          style={styles.fab}
          icon={() => <Image source={require('../Image/iconsplus.png')} style={{ tintColor: 'white', width: 24, height: 24 }} />}
          onPress={() => {
            navigation.openDrawer();
            navigation.navigate('Apply Permission');
          }}
        />
      </View>
      <BottomSheet isVisible={isVisible} onBackdropPress={() => setIsVisible(false)}>
        <View style={styles.bottomSheetContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={() => setIsVisible(false)}>
            <Text style={styles.closeButtonText}>⬇ Close</Text>
          </TouchableOpacity>
          <Text style={styles.sheetTitle}>Permission Details</Text>
          <View style={styles.separator} />
          <View style={styles.infoRow}>
            <View style={styles.infoBox}>
              <Text style={styles.label}>📅 From Time</Text>
              <Text style={styles.value}>{selectedPermission?.FromDate}</Text>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.label}>📅 To Time</Text>
              <Text style={styles.value}>{selectedPermission?.ToDate}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoBox}>
              <Text style={styles.label}>📌 Status</Text>
              <Text style={[styles.statusValue, { color: getStatusColor(selectedStatus) }]}>
                {selectedStatus}
              </Text>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.label}>✍️ Reason</Text>
              <Text style={styles.value}>{selectedPermission?.Reason || 'N/A'}</Text>
            </View>
          </View>
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB' },
  headerContent:{flex:1,paddingRight:10,paddingLeft:10,paddingTop:10,marginTop:60},
  tabContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
  tab: { paddingVertical: 8, paddingHorizontal: 25, borderRadius: 20, backgroundColor: '#E0E0E0' },
  activeTab: { backgroundColor: colors.primary },
  tabText: { fontSize: 14, color: '#333' },
  activeTabText: { color: '#f9f9f9',fontWeight:'bold' },
  noData: { textAlign: 'center', fontSize: 16, color: '#888', marginTop: 20 },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: colors.primary },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  leaveType: { fontSize: 14, fontWeight: 'bold', color: colors.primary,fontFamily: 'serif' },
  blueText: { color: colors.primary },
  statusBadge: { backgroundColor: '#FCEECF', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10 },
  statusText: { fontSize: 12, color: '#E6A100', fontWeight: 'bold' },bottomSheetContainer: {backgroundColor: '#f3e1f7',padding: 20,borderTopLeftRadius: 25,borderTopRightRadius: 25,shadowColor: '#000',shadowOpacity: 0.2,shadowOffset: { width: 0, height: -2 },shadowRadius: 10,elevation: 6},
  closeButton: {alignSelf: 'flex-end',padding: 12,paddingHorizontal: 16,backgroundColor: colors.primary,borderRadius: 10,marginBottom: 10},
  closeButtonText: {fontSize: 14,color: 'white',fontWeight: 'bold'},
  sheetTitle: {fontSize: 20,fontWeight: 'bold',color: colors.primary,textAlign: 'center',marginBottom: 10,fontFamily: 'serif'},
  separator: {height: 2,backgroundColor: colors.primary,marginVertical: 10},
  infoRow: {flexDirection: 'row',justifyContent: 'space-between',marginBottom: 15},
  infoBox: {flex: 1,marginHorizontal: 5,padding: 12,backgroundColor: '#f9f9f9',borderRadius: 12,elevation: 1},
  label: {fontSize: 14,color: '#2E0C7D',marginBottom: 4,fontWeight: 'bold'},
  value: {fontSize: 16,fontWeight: 'bold',color: 'green'},
  statusValue: {fontSize: 16,fontWeight: '700'},
  cardBody: { backgroundColor: '#f3e1f7', borderRadius: 8, padding: 10,marginTop: 4 },
  dateReasonRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateSection: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  reasonSection: { flex: 1 },
  dateColumn: { alignItems: 'center'},
  dateLabel: { fontSize: 14, color:'#2E0C7D',fontWeight:'bold' },
  date: { fontSize: 14, color: '#282D3C',marginTop:4,marginLeft:10 },
  reasonText: { fontSize: 14, color: '#282D3C',marginTop:4},
  cardContainer: {backgroundColor: '#FFF',borderRadius: 12,padding: 12,marginVertical: 8,elevation: 3,shadowColor: '#000',shadowOffset: { width: 0, height: 2 },shadowOpacity: 0.1,shadowRadius: 4,borderLeftWidth: 6,borderRightWidth: 6},
});


