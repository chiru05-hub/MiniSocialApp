import axios from "axios";

const API = axios.create({
  baseURL: "https://minisocialapp-mmuo.onrender.com/api"
});

export default API;