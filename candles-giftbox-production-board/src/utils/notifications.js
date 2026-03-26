import { monday } from "../api/mondaySdk.js";

export const showError = (message) => {
  monday.execute("notice", { message, type: "error" });
};

export const showSuccess = (message) => {
  monday.execute("notice", { message, type: "success" });
};
