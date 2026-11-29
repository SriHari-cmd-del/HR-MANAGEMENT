/* eslint-disable react-hooks/exhaustive-deps */
import React, {useState,useEffect} from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions,Image,TouchableOpacity,Alert } from 'react-native';
import { Card } from 'react-native-paper';
import { LineChart, PieChart, BarChart } from 'react-native-chart-kit';
import colors from '../colors/colors';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { IP } from '../Common/Common';
const EmployeeOverView = () => {
    const navigation = useNavigation();
    const [localipaddress, setLocalIpAddress] = useState('');
    const [userDetails, setUserDetails] = useState(null);
    const [attendanceChartData, setAttendanceChartData] = useState({
    labels: [],
    datasets: [{ data: [] }],
    });
    const [weeklyAttendanceChartData, setWeeklyAttendanceChartData] = useState({
    labels: [],
    datasets: [{ data: [] }],
    });
    const [loading, setLoading] = useState(false);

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
      if (IP && userDetails ) {
        fetchAttendanceChart();
        fetchWeeklyAttendanceChart();
      }
    }, [IP, userDetails]);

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
          const response = await axios.post(`${IP}/attendance-monthly-chart`, {
              emp_id,
          });

          console.log('API Response:', response.data);

          if (response.data && response.data.data.length > 0) {
            const labels = response.data.data.map((item) => item.MonthName || 'Unknown');
            const data = response.data.data.map((item) => {
                console.log(`Processing ${item.MonthName}: ${item.Total_Working_Hours_Decimal}`);
                return item.Total_Working_Hours_Decimal ?? 0;
            });

            console.log('Processed Labels:', labels);
            console.log('Processed Data:', data);

            setAttendanceChartData({
                labels: labels.length > 0 ? labels : ['No Data'],
                datasets: [{ data: data.length > 0 ? data : [0] }],
            });
        } else {
            console.log('No data received from API');
        }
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
        const response = await axios.post(`${IP}/attendance-weekly-chart`, {
            emp_id,
        });

        console.log('Weekly API Response:', response.data);

        if (response.data && response.data.data.length > 0) {
            const labels = response.data.data.map((item) => item.DayName || 'Unknown');
            const data = response.data.data.map((item) => {
                console.log(`Processing ${item.DayName}: ${item.Total_Working_Hours_Decimal}`);
                return item.Total_Working_Hours_Decimal ?? 0;
            });

            console.log('Processed Weekly Labels:', labels);
            console.log('Processed Weekly Data:', data);

            setWeeklyAttendanceChartData({
                labels: labels.length > 0 ? labels : ['No Data'],
                datasets: [{ data: data.length > 0 ? data : [0] }],
            });
        } else {
            console.log('No weekly data received from API');
        }

    } catch (error) {
        console.error('Axios Weekly API Error:', error);
    } finally {
        setLoading(false);
    }
    };
    const projectData = [
        {name: 'Completed',population: 15,color: '#00b894',legendFontColor: '#7F7F7F'},
        {name: 'In Progress',population: 3,color: '#0984e3',legendFontColor: '#7F7F7F'},
        {name: 'Pending',population: 2,color: '#ffeaa7',legendFontColor: '#7F7F7F'}];
        return(
        <View style={styles.container}>
            <View style={styles.toolbar}>
                <TouchableOpacity onPress={()  => navigation.goBack()} style={styles.backButton}>
                    <Image source={require('../Image/HR-Back-(W).png')} style={styles.backIcon} />
                </TouchableOpacity>
                <Text style={styles.toolbarTitle}>Overview</Text>
            </View>
            <ScrollView style={styles.scrollContainer}>
            <View style={styles.cardContainer}>
 <Card style={styles.card}>
                    <Card.Title title="Monthly Work Hours" subtitle="Last 6 Months" titleStyle={{ color: colors.primary,fontWeight:'bold',fontFamily: 'serif',fontSize:14 }}         // Change title color
                    subtitleStyle={{ color: '#2E0C7D',fontWeight:'bold'}}   />
                    <Card.Content>
                        {loading ? (
                            <Text style={styles.loadingText}>Loading Chart...</Text>
                            ) : (
                              <ScrollView horizontal={true} showsHorizontalScrollIndicator={true}>
                              {attendanceChartData.labels.length > 0 && attendanceChartData.datasets[0].data.length > 0 ? (
                                <LineChart
                                    data={{
                                        labels: attendanceChartData.labels,
                                        datasets: [{ data: attendanceChartData.datasets[0].data.length ? attendanceChartData.datasets[0].data : [0] }],
                                    }}
                                    width={Dimensions.get('window').width - 50}
                                    height={220}
                                    chartConfig={{
                                        backgroundColor: '#ffffff',
                                        backgroundGradientFrom: '#858562ff',
                                        backgroundGradientTo: '#856666ff',
                                        decimalPlaces: 2,
                                        color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                                        labelColor: (opacity = 1) => `rgba(25, 25, 112, ${opacity})`,
                                        style: { borderRadius: 16 },
                                    }}
                                    bezier
                                />
                            ) : (
                                <Text>No Chart Data Available</Text>
                            )}

                           </ScrollView>
                        )}
                    </Card.Content>
                </Card>
                {/* <View style={styles.statsContainer}>
                    <Card style={styles.statCard}>
                        <Card.Content>
                            <Text style={styles.statValue}>92%</Text>
                            <Text style={styles.statLabel}>Monthly Attendance</Text>
                        </Card.Content>
                    </Card>
                    <Card style={styles.statCard}>
                        <Card.Content>
                            <Text style={styles.statValue}>15</Text>
                            <Text style={styles.statLabel}>Tasks Completed</Text>
                        </Card.Content>
                    </Card>
                    <Card style={styles.statCard}>
                        <Card.Content>
                            <Text style={styles.statValue}>3</Text>
                            <Text style={styles.statLabel}>In Progress</Text>
                        </Card.Content>
                    </Card>
                </View> */}
                <Card style={styles.card}>
                    <Card.Title title="Weekly Hours" subtitle="Current Week" titleStyle={{ color: colors.primary,fontWeight:'bold',fontFamily: 'serif',fontSize:14 }} subtitleStyle={{ color: '#2E0C7D',fontWeight:'bold'}} />
                    <Card.Content>
                        {loading ? (
                            <Text style={styles.loadingText}>Loading Bar Chart...</Text>
                        ) : (
                            weeklyAttendanceChartData.labels.length > 0 && weeklyAttendanceChartData.datasets[0].data.length > 0 ? (
                                <BarChart
                                    data={{
                                        labels: weeklyAttendanceChartData.labels,
                                        datasets: [{ data: weeklyAttendanceChartData.datasets[0].data }],
                                    }}
                                    width={Dimensions.get('window').width - 50}
                                    height={220}
                                    fromZero={true}  
                                    withCustomBarColorFromData={true}
                                    flatColor={true}                                    
                                    chartConfig={{
                                        backgroundColor: '#ffffff',
                                        backgroundGradientFrom: '#ffffff',
                                        backgroundGradientTo: '#b14141ff',
                                        decimalPlaces: 0,
                                        color: (opacity = 1) => `rgba(0, 0, 0,  ${opacity})`,
                                        labelColor: (opacity = 1) => `rgba(25, 25, 112, ${opacity})`,
        
                                    }}
                                    style={styles.chart}
                                    showValuesOnTopOfBars
                                />
                            ) : (
                                <Text>No Weekly Data Available</Text>
                            )
                        )}
                    </Card.Content>
                </Card>
                {/* <Card style={styles.card}>
                    <Card.Title title="Project Distribution" titleStyle={{ color: colors.primary,fontWeight:'bold',fontFamily: 'serif',fontSize:14 }} />
                    <Card.Content>
                        <PieChart
                            data={projectData}
                            width={Dimensions.get('window').width - 50}
                            height={200}
                            chartConfig={{
                                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                            }}
                            accessor="population"
                            backgroundColor="transparent"
                            paddingLeft="15"
                        />
                    </Card.Content>
                </Card> */}
            </View>

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {flex: 1,backgroundColor: '#fff'},
    scrollContainer: {flex: 1,padding: 16,backgroundColor: '#fff'},
    cardContainer:{marginBottom:80},
    loadingText:{color:'green',alignSelf:'center'},
    card: {marginBottom: 16,elevation: 4,backgroundColor:'#d4c8c8ff'},
    chart: {marginVertical: 8,borderRadius: 16},
    statsContainer: {flexDirection: 'row',justifyContent: 'space-between',marginBottom: 16},
    toolbar:{flexDirection:'row',backgroundColor:colors.primary,height:60,alignItems:'center'},
    toolbarTitle:{color:'white',fontSize:16,fontWeight:'bold'},
    statCard: {flex: 1,marginHorizontal: 4,elevation: 4},
    statValue: {fontSize: 20,fontWeight: 'bold',textAlign: 'center',color: '#0984e3'},
    statLabel: {fontSize: 12,textAlign: 'center',color: '#666'},
    backIcon:{height:18,width:10,marginLeft:13,marginRight:10},
});
export default EmployeeOverView;
