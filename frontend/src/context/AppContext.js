import React, { createContext, useContext, useState, useCallback } from 'react';
import API from '../utils/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchStudents = useCallback(async (filters = {}) => {
    setLoading(true);
    try {
      const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([,v]) => v));
      const params = new URLSearchParams(cleanFilters).toString();
      const { data } = await API.get(`/students?${params}`);
      setStudents(data.data);
      return data.data;
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <AppContext.Provider value={{ students, setStudents, loading, setLoading, fetchStudents }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
