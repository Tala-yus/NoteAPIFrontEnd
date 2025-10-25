import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:7217/api",
});

export default api;
