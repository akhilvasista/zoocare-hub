import axios from "axios";

const getApiBaseUrl = (): string => {
  const configuredUrl = process.env.REACT_APP_SERVER_URL?.trim();

  if (!configuredUrl) {
    throw new Error("REACT_APP_SERVER_URL must be configured before starting the client");
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(configuredUrl);
  } catch {
    throw new Error("REACT_APP_SERVER_URL must be a valid absolute URL");
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new Error("REACT_APP_SERVER_URL must use HTTP or HTTPS");
  }

  if (parsedUrl.username || parsedUrl.password || parsedUrl.search || parsedUrl.hash) {
    throw new Error("REACT_APP_SERVER_URL must not contain credentials, query parameters or a fragment");
  }

  return configuredUrl.replace(/\/+$/, "");
};

const apiBaseUrl = getApiBaseUrl();

const createApiClient = (servicePath: string) =>
  axios.create({
    baseURL: `${apiBaseUrl}/${servicePath}/api/`,
    withCredentials: true,
  });

const auth_api = createApiClient("auth");
const farmer_api = createApiClient("farmer");
const doctor_api = createApiClient("doctor");
const hospital_api = createApiClient("hospital");
const organization_api = createApiClient("organ");
const vendor_api = createApiClient("vendor");
const ae_api = createApiClient("animal_enth");
const admin_api = createApiClient("admin");
const payment_api = createApiClient("pay");

const apiClients = {
  auth_api,
  farmer_api,
  doctor_api,
  hospital_api,
  organization_api,
  vendor_api,
  ae_api,
  admin_api,
  payment_api,
};

export default apiClients;
