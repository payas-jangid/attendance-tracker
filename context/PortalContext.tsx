import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { StyleSheet, View } from "react-native";

interface PortalEntry {
  name: string;
  node: React.ReactNode;
}

interface PortalContextValue {
  mountPortal: (name: string, node: React.ReactNode) => void;
  unmountPortal: (name: string) => void;
}

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [portals, setPortals] = useState<PortalEntry[]>([]);

  const mountPortal = useCallback((name: string, node: React.ReactNode) => {
    setPortals((prev) => {
      const existingIndex = prev.findIndex((item) => item.name === name);
      if (existingIndex === -1) {
        return [...prev, { name, node }];
      }
      const next = [...prev];
      next[existingIndex] = { name, node };
      return next;
    });
  }, []);

  const unmountPortal = useCallback((name: string) => {
    setPortals((prev) => prev.filter((item) => item.name !== name));
  }, []);

  return (
    <PortalContext.Provider value={{ mountPortal, unmountPortal }}>
      {children}
      {portals.length > 0 && (
        <View
          pointerEvents="box-none"
          style={[StyleSheet.absoluteFill, { zIndex: 999, elevation: 30 }]}
        >
          {portals.map((entry) => (
            <React.Fragment key={entry.name}>{entry.node}</React.Fragment>
          ))}
        </View>
      )}
    </PortalContext.Provider>
  );
}

export function Portal({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  const context = useContext(PortalContext);
  if (!context) {
    throw new Error("Portal must be used inside a PortalProvider");
  }

  const { mountPortal, unmountPortal } = context;

  useEffect(() => {
    mountPortal(name, children);
  }, [name, children, mountPortal]);

  useEffect(() => {
    return () => {
      unmountPortal(name);
    };
  }, [name, unmountPortal]);

  return null;
}
