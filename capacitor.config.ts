import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.qurany.app",
  appName: "Alqurany",
  webDir: "dist",
  backgroundColor: "#f7f7f1",
  plugins: {
    CapacitorSQLite: {
      androidIsEncryption: false,
    },
  },
};

export default config;
