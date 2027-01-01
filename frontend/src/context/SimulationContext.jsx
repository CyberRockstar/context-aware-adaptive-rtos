import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';

const SimulationContext = createContext(null);

export function SimulationProvider({ children }) {
  const [simState, setSimState] = useState(null);
  const [connected, setConnected] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [error, setError] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    let active = true;
    api.getState().then((data) => {
      if (active) setSimState(data);
    }).catch((err) => {
      if (active) setError(err.message);
    });

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      if (active) {
        setConnected(true);
        setError(null);
      }
    };

    ws.onmessage = (event) => {
      if (active) {
        try {
          const data = JSON.parse(event.data);
          setSimState(data);
        } catch (e) {
          console.error('WS parse error', e);
        }
      }
    };

    ws.onclose = () => {
      if (active) setConnected(false);
    };

    ws.onerror = () => {
      if (active) setConnected(false);
    };

    return () => {
      active = false;
      ws.close();
    };
  }, []);

  const refreshState = async (promise) => {
    try {
      const data = await promise;
      if (data && data.status) setSimState(data);
      setError(null);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <SimulationContext.Provider
      value={{
        simState,
        connected,
        darkMode,
        setDarkMode,
        error,
        refreshState,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  return useContext(SimulationContext);
}
