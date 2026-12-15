import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.qurany.app",
  appName: "Qurany",
  webDir: "dist",
  backgroundColor: "#f2ebdd",
  plugins: {
    CapacitorSQLite: {
      androidIsEncryption: false,
    },
  },
};

export default config;
