import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' }
});

API.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.error || err.message || 'Something went wrong';
    return Promise.reject(new Error(msg));
  }
);

export default API;

export const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AIDS', 'AIML', 'CSD', 'Other'];
export const CLASSES = ['I', 'II', 'III', 'IV'];
export const SECTIONS = ['A', 'B', 'C', 'D', 'E'];
export const OD_REASONS = ['Workshop', 'Symposium', 'Sports Event', 'Placement Training', 'Hackathon', 'Conference', 'Industrial Visit', 'Other'];
