/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Alert, RefreshControl,Image} from 'react-native';
import { FAB } from 'react-native-paper';
import { BottomSheet } from 'react-native-elements';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import colors from '../colors/colors';
import { useFocusEffect } from '@react-navigation/native';
import { useIsFocused } from '@react-navigation/native';
import { DrawerActions } from '@react-navigation/native';
import { IP } from '../Common/Common';

const OndutyMain = () => {

  const navigation = useNavigation();
  const [selectedStatus, setSelectedStatus] = useState('Submitted');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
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
          setLocalIpAddress(JSON.parse(serverDetails).localipaddress);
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
          setUserDetails(JSON.parse(storedUserDetails));
        }
      }catch (error) {
        console.error('Error fetching user details:', error);
      }
    };
    fetchUserDetails();
  }, []);

  useEffect(() => {
    if (IP && userDetails) {
      fetchData();
    }
  }, [selectedStatus, IP, userDetails]);

  const fetchData = async () => {
    if (!IP) {
      // Alert.alert('Error', 'Server IP not set.');
      return;
    }
    // if (!userDetails?.EmpNo) {
    //   Alert.alert('Error', 'Employee Number is missing.');
    //   return;
    // }
    console.log('empno',userDetails.EmpNo);
    try {
      const empNo = String(userDetails?.EmpNo);
      const apiUrls = {
        Accepted: `${IP}/onduty-mainhr?tokenNo=${empNo}&status=1`,
        Submitted: `${IP}/onduty-mainhr?tokenNo=${empNo}&status=0`,
        Rejected: `${IP}/onduty-mainhr?tokenNo=${empNo}&status=-1`,
      };
      setLoading(true);
      const response = await fetch(apiUrls[selectedStatus]);
      const text = await response.text();
      const result = JSON.parse(text);
      setData(result.data || []);
    }catch (error) {
      // Alert.alert('Error', 'Failed to fetch Onduty data.');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  useEffect(() => {
    if (isFocused) {
      fetchData ();
    }
  }, [isFocused]);
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
  };
  useFocusEffect(
    React.useCallback(() => {
      navigation.dispatch(DrawerActions.closeDrawer());
    }, [navigation])
  );
  const openBottomSheet = (leave) => {
    setSelectedLeave(leave);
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

return (
  <View style={styles.container}>
    <View style={styles.tabContainer}>
      {['Submitted', 'Accepted', 'Rejected'].map((status) => (
        <TouchableOpacity
          key={status}
          style={[styles.tab, selectedStatus === status && styles.activeTab]}
          onPress={() => {
            setSelectedStatus(status);
            // fetchData();
          }}
          disabled={loading}
        >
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
      const borderColor =
      selectedStatus === 'Submitted' ? 'orange' :
      selectedStatus === 'Accepted' ? 'green' : 'red';

      return (
        <TouchableOpacity onPress={() => openBottomSheet(item)}>
          <View style={[styles.cardContainer, { borderLeftColor: borderColor, borderRightColor: borderColor, borderLeftWidth: 6, borderRightWidth: 6 }]}>
            <View style={styles.cardHeader}>
              <Text style={styles.leaveType}>
                On Duty<Text style={styles.blueText}>{''}</Text>
              </Text>
              <View style={[styles.statusBadge, { backgroundColor: borderColor }]}>
                <Text style={[styles.statusText, { color: 'white' }]}>{selectedStatus}</Text>
              </View>
            </View>

            <View style={styles.cardBody}>
              <View style={styles.dateReasonRow}>
                <View style={styles.equalColumn}>
                  <Text style={styles.dateLabel}>From</Text>
                  <Text style={styles.date}>{item.ONDutyFromDate}</Text>
                </View>
                <View style={styles.equalColumn}>
                  <Text style={styles.dateLabel}>To</Text>
                  <Text style={styles.date}>{item.ONDutyToDate}</Text>
                </View>
                <View style={styles.equalColumn}>
                  <Text style={styles.dateLabel}>Reason</Text>
                  <Text style={styles.reasonText}>{item.Reason}</Text>
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      );
    }}
    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    />
    )}
    <FAB style={styles.fab}
      icon={() => <Image source={require('../Image/iconsplus.png')} style={{ tintColor: 'white', width: 24, height: 24 }} />}   onPress={() => {
      navigation.openDrawer();
      navigation.navigate('OnDuty');
      }}
    />
    <BottomSheet isVisible={isVisible} onBackdropPress={() => setIsVisible(false)}>
      <View style={styles.bottomSheetContainer}>
        <TouchableOpacity style={styles.closeButton} onPress={() => setIsVisible(false)}>
          <Text style={styles.closeButtonText}>⬇ Close</Text>
        </TouchableOpacity>
        <Text style={styles.sheetTitle}>On Duty Details</Text>
        <View style={styles.separator} />

        <View style={styles.infoRow}>
          <View style={styles.infoBox}>
            <Text style={styles.label}>📅 From</Text>
            <Text style={styles.value}>{selectedLeave?.ONDutyFromDate}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.label}>📅 To</Text>
            <Text style={styles.value}>{selectedLeave?.ONDutyToDate}</Text>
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
            <Text style={styles.value}>{selectedLeave?.Reason || 'N/A'}</Text>
          </View>
        </View>
      </View>
    </BottomSheet>
  </View>
);
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB', padding: 10 },
  tabContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10,marginTop:60 },
  tab: { paddingVertical: 8, paddingHorizontal: 25, borderRadius: 20, backgroundColor: '#E0E0E0' },
  activeTab: { backgroundColor: colors.primary},
  tabText: { fontSize: 14, color: '#333' },
  activeTabText: { color: '#FFF',fontWeight: 'bold' },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: colors.primary },
  bottomSheetContainer: {backgroundColor: '#f3e1f7',padding: 20,borderTopLeftRadius: 25,borderTopRightRadius: 25,shadowColor: '#000',shadowOpacity: 0.2,shadowOffset: { width: 0, height: -2 },shadowRadius: 10,elevation: 6},
  closeButton: {alignSelf: 'flex-end',padding: 12,paddingHorizontal: 16,backgroundColor: colors.primary,borderRadius: 10, marginBottom: 10},
  closeButtonText: {fontSize: 14,color: 'white',fontWeight: 'bold'},
  sheetTitle: {fontSize: 20,fontWeight: '700',color: colors.primary,textAlign: 'center',marginBottom: 10,fontFamily: 'serif'},
  separator: {height: 2,backgroundColor: colors.primary,marginVertical: 10},
  infoRow: {flexDirection: 'row',justifyContent: 'space-between',marginBottom: 15},
  infoBox: {flex: 1,marginHorizontal: 5,padding: 12,backgroundColor: '#f9f9f9',borderRadius: 12,elevation: 1},
  label: {fontSize: 16,color: '#2E0C7D',marginBottom: 4,fontWeight: 'bold'},
  value: {fontSize: 14,fontWeight: 'bold',color: 'green'},
  statusValue: {fontSize: 16,fontWeight: '700'},
  noData: { textAlign: 'center', fontSize: 16, color: '#888', marginTop: 20 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  leaveType: { fontSize: 14, fontWeight: 'bold', color: colors.primary,fontFamily: 'serif' },
  blueText: { color: colors.primary },
  statusBadge: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10 },
  statusText: { fontSize: 12, color: '#E6A100', fontWeight: 'bold' },
  cardContainer: {backgroundColor: '#FFF',borderRadius: 12,padding: 10,marginVertical: 6,elevation: 1,shadowColor: '#000',shadowOffset: { width: 0, height: 2 },shadowOpacity: 0.1,shadowRadius: 4,borderLeftWidth: 6,borderRightWidth: 6},
  cardBody: {backgroundColor: '#fff'},
  dateReasonRow: {flexDirection: 'row',justifyContent: 'space-between',backgroundColor:'#f3e1f7',paddingVertical:14,borderRadius:10},
  equalColumn: {flex: 1,paddingHorizontal: 5},
  dateLabel: {fontSize: 14,color: '#2E0C7D',marginBottom: 4,fontWeight: 'bold'},
  date: {fontSize: 14,color: '#000'},
  reasonText: {fontSize: 14,color: '#000'},

});
export default OndutyMain;
