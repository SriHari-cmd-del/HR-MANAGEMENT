import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity,TextInput} from 'react-native';

export default function Notification() {
  return(
    <View style={styles.container} />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
