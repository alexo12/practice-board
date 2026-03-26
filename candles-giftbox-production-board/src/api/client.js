import { monday } from "./mondaySdk.js";
const SERVER_URL = "https://live1-service-34229516-e33a4ce9.us.monday.app";

export const apiFetch = async (method, path, body) => {
  const token = (await monday.get("sessionToken")).data;

  const res = await fetch(`${SERVER_URL}${path}`, {
    method,
    headers: { Authorization: token, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  // Handle 401 - redirect to OAuth with current URL as backToUrl
  if (res.status === 401) {
    console.log("[apiFetch] 401 - Redirecting to OAuth...");
    const currentUrl = encodeURIComponent(window.location.href);
    window.location.href = `${SERVER_URL}/auth?sessionToken=${token}&backToUrl=${currentUrl}`;
    return { needsAuth: true };
  }

  const data = res.status === 204 ? null : await res.json();

  if (res.ok) {
    console.log(`[apiFetch] ✓ ${method} ${path} - Status: ${res.status}`, data);
  } else {
    console.error(
      `[apiFetch] ✗ ${method} ${path} - Status: ${res.status}`,
      data,
    );
  }

  return data;
};
