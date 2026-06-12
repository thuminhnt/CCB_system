import { CONNECTION_TYPES } from "@/features/admin/connections/connection.types";

export type ConnectionStatusForm = {
  status: string;
  veteran1Name: string;
  veteran2Name: string;
  connectionType: string;
};

export type ConnectionCreateForm = {
  veteranId1: string;
  veteranId2: string;
  connectionType: string;
};

export const emptyConnectionStatusForm: ConnectionStatusForm = {
  status: "pending",
  veteran1Name: "",
  veteran2Name: "",
  connectionType: "",
};

export const emptyConnectionCreateForm: ConnectionCreateForm = {
  veteranId1: "",
  veteranId2: "",
  connectionType: CONNECTION_TYPES[0],
};
