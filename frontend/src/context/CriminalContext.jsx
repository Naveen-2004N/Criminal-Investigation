import React, { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import {
  getCriminals as apiGetCriminals,
  registerCriminal as apiRegisterCriminal,
  detectCriminals as apiDetectCriminals,
  getCriminalById as apiGetCriminalById,
  updateCriminal as apiUpdateCriminal,
  deleteCriminal as apiDeleteCriminal,
} from '@/services/criminalService.js';

const CriminalContext = createContext();

export const useCriminals = () => useContext(CriminalContext);

const criminalReducer = (state, action) => {
  switch (action.type) {
    case 'FETCH_REQUEST':
    case 'REGISTER_REQUEST':
    case 'DETECT_REQUEST':
    case 'FETCH_ONE_REQUEST':
    case 'UPDATE_REQUEST':
    case 'DELETE_REQUEST':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, loading: false, criminals: action.payload };
    case 'FETCH_ONE_SUCCESS':
      return { ...state, loading: false };
    case 'REGISTER_SUCCESS':
      return {
        ...state,
        loading: false,
        criminals: [action.payload, ...state.criminals],
      };
    case 'UPDATE_SUCCESS':
      return {
        ...state,
        loading: false,
        criminals: state.criminals.map((c) =>
          (c.id ?? c._id) === (action.payload.id ?? action.payload._id) ? action.payload : c
        ),
      };
    case 'DELETE_SUCCESS':
      return {
        ...state,
        loading: false,
        criminals: state.criminals.filter((c) => String(c.id ?? c._id) !== String(action.payload)),
      };
    case 'DETECT_SUCCESS':
      return { ...state, loading: false, detections: action.payload };
    case 'REQUEST_FAIL':
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
};

export const CriminalProvider = ({ children }) => {
  const [state, dispatch] = useReducer(criminalReducer, {
    criminals: [],
    detections: [],
    loading: false,
    error: null,
  });

  const fetchCriminals = useCallback(async (search = '', status = '', riskLevel = '') => {
    dispatch({ type: 'FETCH_REQUEST' });
    try {
      const data = await apiGetCriminals(search, status, riskLevel);
      dispatch({ type: 'FETCH_SUCCESS', payload: data });
      return data;
    } catch (error) {
      dispatch({ type: 'REQUEST_FAIL', payload: error.response?.data?.message || error.message });
      throw error;
    }
  }, []);

  const fetchCriminalById = useCallback(async (id) => {
    dispatch({ type: 'FETCH_ONE_REQUEST' });
    try {
      const data = await apiGetCriminalById(id);
      dispatch({ type: 'FETCH_ONE_SUCCESS' });
      return data;
    } catch (error) {
      dispatch({ type: 'REQUEST_FAIL', payload: error.response?.data?.message || error.message });
      throw error;
    }
  }, []);

  const registerCriminal = useCallback(async (criminalData) => {
    dispatch({ type: 'REGISTER_REQUEST' });
    try {
      const data = await apiRegisterCriminal(criminalData);
      dispatch({ type: 'REGISTER_SUCCESS', payload: data });
      return data;
    } catch (error) {
      dispatch({ type: 'REQUEST_FAIL', payload: error.response?.data?.message || error.message });
      throw error;
    }
  }, []);

  const updateCriminal = useCallback(async (id, updates) => {
    dispatch({ type: 'UPDATE_REQUEST' });
    try {
      const data = await apiUpdateCriminal(id, updates);
      dispatch({ type: 'UPDATE_SUCCESS', payload: data });
      return data;
    } catch (error) {
      dispatch({ type: 'REQUEST_FAIL', payload: error.response?.data?.message || error.message });
      throw error;
    }
  }, []);

  const deleteCriminal = useCallback(async (id) => {
    dispatch({ type: 'DELETE_REQUEST' });
    try {
      await apiDeleteCriminal(id);
      dispatch({ type: 'DELETE_SUCCESS', payload: id });
    } catch (error) {
      dispatch({ type: 'REQUEST_FAIL', payload: error.response?.data?.message || error.message });
      throw error;
    }
  }, []);

  const detectCriminals = useCallback(async (base64Image) => {
    dispatch({ type: 'DETECT_REQUEST' });
    try {
      const data = await apiDetectCriminals(base64Image);
      dispatch({ type: 'DETECT_SUCCESS', payload: data });
      return data;
    } catch (error) {
      dispatch({ type: 'REQUEST_FAIL', payload: error.response?.data?.message || error.message });
      throw error;
    }
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      fetchCriminals,
      registerCriminal,
      updateCriminal,
      detectCriminals,
      fetchCriminalById,
      deleteCriminal,
    }),
    [state, fetchCriminals, registerCriminal, updateCriminal, detectCriminals, fetchCriminalById, deleteCriminal]
  );

  return <CriminalContext.Provider value={value}>{children}</CriminalContext.Provider>;
};
