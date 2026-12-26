import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, Settings, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { readDay, saveCorrections, saveLook } from './day';
import page from './page.html.js';
import { savePictures, showDays } from './widget';

// The first language on the iPhone's list: "es-MX"
const LANGUAGE = String(Settings.get('AppleLanguages')?.[0] || 'en');

// The page draws and decides; this file only connects it with the iPhone.
export default function App() {
  const web = useRef(null);
  const [bar, setBar] = useState({ light: false, color: '#dfe6c8' });

  // When you come back to the app, read the calendar and the weather again
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') web.current?.injectJavaScript('typeof showDay === "function" && !trying && showDay(); true;');
    });
    return () => listener.remove();
  }, []);

  async function answer({ nativeEvent }) {
    const { id, what, payload } = JSON.parse(nativeEvent.data);
    let value = null;
    try {
      value = await answerTo(what, payload);
    } catch {
      // the page gets null and carries on
    }
    web.current?.injectJavaScript(`phone.answer(${Number(id)}, ${JSON.stringify(value)}); true;`);
  }

  async function answerTo(what, payload) {
    if (what === 'day') return readDay(payload);
    if (what === 'save') await saveCorrections(payload);
    if (what === 'look') await saveLook(payload);
    if (what === 'settings') await Linking.openSettings();
    if (what === 'bar') setBar(payload);
    if (what === 'picture') return savePictures(payload);
    if (what === 'widget') showDays(payload);
    return true;
  }

  // Links open in Safari, not inside the app
  function onlyThePage({ url }) {
    if (!/^https?:/.test(url)) return true;
    Linking.openURL(url);
    return false;
  }

  return (
    <View style={[styles.screen, { backgroundColor: bar.color }]}>
      <WebView
        ref={web}
        source={{ html: page }}
        injectedJavaScriptBeforeContentLoaded={`window.LANGUAGE = ${JSON.stringify(LANGUAGE)}; true;`}
        originWhitelist={['*']}
        onMessage={answer}
        onShouldStartLoadWithRequest={onlyThePage}
        onContentProcessDidTerminate={() => web.current?.reload()}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        showsVerticalScrollIndicator={false}
        style={styles.page}
      />
      <StatusBar style={bar.light ? 'light' : 'dark'} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  page: { flex: 1, backgroundColor: 'transparent' },
});
