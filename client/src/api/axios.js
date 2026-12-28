import axios from "axios";
import { trackServerResponse } from "./serverWakeup";

const adapter = axios.getAdapter(axios.defaults.adapter);

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 30000,
    adapter: (config) => trackServerResponse(adapter(config))
});

export default api;
