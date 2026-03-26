/**
 * Parses monday.com dropdown column settings into options for a Dropdown component
 * @param {string} settingsStr - The settings_str from the column
 * @returns {Array<{value: string, label: string}>}
 */
export const parseDropdownOptions = (settingsStr) => {
  const settings = JSON.parse(settingsStr || "{}");
  return (settings.labels || []).map((option) => ({
    value: String(option.id),
    label: option.name,
  }));
};
