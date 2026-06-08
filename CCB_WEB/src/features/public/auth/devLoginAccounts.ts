/** Dev-only quick login — remove before production. */
export type DevLoginAccount = {
  role: "admin" | "veteran" | "user";
  email: string;
  password: string;
};

export const DEV_LOGIN_ACCOUNTS: DevLoginAccount[] = [
  { role: "admin", email: "admin@ccb.vn", password: "123456" },
  { role: "veteran", email: "veteran@ccb.vn", password: "123456" },
  { role: "user", email: "user@ccb.vn", password: "123456" },
];
