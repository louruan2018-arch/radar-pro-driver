const { withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const SERVICE = 'com.radarprodriver.app.RadarOfferAccessibilityService';

module.exports = function withRadarAccessibility(config) {
  config = withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    manifest['uses-permission'] = manifest['uses-permission'] || [];
    for (const name of ['android.permission.POST_NOTIFICATIONS']) {
      if (!manifest['uses-permission'].some((p) => p.$['android:name'] === name)) {
        manifest['uses-permission'].push({ $: { 'android:name': name } });
      }
    }
    const app = manifest.application[0];
    app.service = app.service || [];
    if (!app.service.some((s) => s.$['android:name'] === SERVICE)) {
      app.service.push({
        $: {
          'android:name': SERVICE,
          'android:label': 'Radar Pro Driver - leitura de ofertas',
          'android:permission': 'android.permission.BIND_ACCESSIBILITY_SERVICE',
          'android:exported': 'true'
        },
        'intent-filter': [{ action: [{ $: { 'android:name': 'android.accessibilityservice.AccessibilityService' } }] }],
        'meta-data': [{ $: { 'android:name': 'android.accessibilityservice', 'android:resource': '@xml/radar_accessibility_service' } }]
      });
    }
    return config;
  });

  return withDangerousMod(config, ['android', async (config) => {
    const root = config.modRequest.platformProjectRoot;
    const javaDir = path.join(root, 'app/src/main/java/com/radarprodriver/app');
    const xmlDir = path.join(root, 'app/src/main/res/xml');
    fs.mkdirSync(javaDir, { recursive: true });
    fs.mkdirSync(xmlDir, { recursive: true });
    fs.copyFileSync(path.join(config.modRequest.projectRoot, 'plugins/RadarOfferAccessibilityService.java'), path.join(javaDir, 'RadarOfferAccessibilityService.java'));
    fs.copyFileSync(path.join(config.modRequest.projectRoot, 'plugins/radar_accessibility_service.xml'), path.join(xmlDir, 'radar_accessibility_service.xml'));
    return config;
  }]);
};
