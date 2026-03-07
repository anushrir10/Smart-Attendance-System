import axios from "axios"

const API = axios.create({
 baseURL: "http://localhost:5000"
})

export const saveAttendance = (data) => API.post("/attendance", data)

export const getAttendance = (date) => API.get(`/attendance/${date}`)
