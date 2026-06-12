export type AuthMode = "login" | "register" | "forgot";

export type AuthFieldErrors = Partial<
  Record<
    "fullName" | "account" | "email" | "nationalId" | "password" | "confirmPassword",
    string
  >
>;
