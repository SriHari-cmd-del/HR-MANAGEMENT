import React, { useEffect, useState } from 'react';
import {
  View,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  Linking,
  ScrollView,
} from 'react-native';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import colors from '../colors/colors';
import { IP } from '../Common/Common';

export default function LeavePolicy() {
  const [localIpAddress, setLocalIpAddress] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLocalIP = async () => {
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
    fetchLocalIP();
  }, []);

  useEffect(() => {
    const fetchLeavePolicy = async () => {
      if (!IP) return;

      try {
        const response = await fetch(`${IP}/leave-policy`);
        const data = await response.json();

        if (data.status && data.pdfUrl) {
          setPdfUrl(data.pdfUrl);
        } else {
          Alert.alert('Notice', 'Leave policy not found');
        }
      } catch (error) {
        console.error('Error fetching leave policy:', error);
        Alert.alert('Error', 'Unable to fetch Leave Policy');
      } finally {
        setLoading(false);
      }
    };

    fetchLeavePolicy();
  }, [IP]);

  const handleDownload = () => {
    if (pdfUrl) {
      Linking.openURL(pdfUrl);
    } else {
      Alert.alert('Error', 'Download URL not available');
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (!pdfUrl) {
    return (
      <View style={styles.loader}>
        <Text style={{ color: 'red' }}>PDF URL not available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.title}>Leave Policy - HR Management</Text>

          <Text style={styles.description}>
            Welcome to the HR Leave Policy section of our HR Management System.

            {'\n\n'}
            This document outlines the company’s official policy on employee leave entitlements and usage. It ensures fairness, transparency, and consistency in leave approvals across all departments.

            {'\n\n'}
            📌 **Policy Highlights**:
            {'\n'}- **Casual Leave (CL)**: Short-term personal matters (max 8 days/year).
            {'\n'}- **Sick Leave (SL)**: For medical or health-related reasons.
            {'\n'}- **Earned Leave (EL)**: Accrued leave for extended time off.
            {'\n'}- **Maternity/Paternity Leave**: As per legal compliance.

            {'\n\n'}
            📍 **Applicability**:
            This policy is applicable to all full-time and contractual employees across all departments, including remote and field staff.

            {'\n\n'}
            ⚠️ **Important Notes**:
            - Leaves must be applied through the HR portal and approved by reporting managers.
            - Unauthorized absence may lead to disciplinary actions.
            - Employees are encouraged to plan leaves in advance where possible.

            {'\n\n'}
            For complete information, please download and review the detailed Leave Policy PDF below.
          </Text>

          <TouchableOpacity style={styles.button} onPress={handleDownload}>
            <Text style={styles.buttonText}>⬇️ Download Leave Policy</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.pdfContainer}>
        <WebView source={{ uri: pdfUrl }} style={styles.pdfView} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f4' },
  scroll: { flexGrow: 0 },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    margin: 9,
    padding: 15,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    marginTop:80,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    alignSelf:'center',
    color: colors.primary,
  },
  description: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
    marginBottom: 15,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  pdfContainer: {
    flex: 1,
    marginHorizontal: 10,
    marginBottom: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  pdfView: {
    flex: 1,
  },
});
