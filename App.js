import React from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { WebView } from 'react-native-webview';
import gameHtml from './gameHtml';
export default function App(){
  return (<View style={styles.root}><StatusBar hidden/>
    <WebView originWhitelist={['*']} source={{html:gameHtml, baseUrl:'https://localhost/'}}
      javaScriptEnabled domStorageEnabled allowFileAccess
      mediaPlaybackRequiresUserAction={false} setSupportMultipleWindows={false}
      androidLayerType="hardware" androidHardwareAccelerationDisabled={false}
      overScrollMode="never" nestedScrollEnabled={false}
      setBuiltInZoomControls={false} setDisplayZoomControls={false}
      textZoom={100} cacheEnabled
      style={styles.web}/></View>);
}
const styles=StyleSheet.create({root:{flex:1,backgroundColor:'#10142e'},web:{flex:1,backgroundColor:'transparent'}});
