// Capacitor Mobile Packaging Configuration for Muscle Repair
// Usage after installing @capacitor/core @capacitor/cli:
//   npx cap add android && npx cap add ios
//   CAPACITOR_SERVER_URL=https://your-deployed-url.com npx cap sync

const config = {
  appId: "com.musclerepair.ops",
  appName: "Muscle Repair",
  webDir: "public",
  server: {
    url: process.env.CAPACITOR_SERVER_URL || "http://10.0.2.2:3000",
    cleartext: !process.env.CAPACITOR_SERVER_URL,
  },
  android: {
    backgroundColor: "#090B0E",
  },
  ios: {
    backgroundColor: "#090B0E",
    contentInset: "automatic",
  },
};

export default config;
