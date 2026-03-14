import { useState, useCallback, useRef } from 'react';

export interface BLEDevice {
  id: string;
  name: string;
  connected: boolean;
  battery: number | null;
  heartRate: number | null;
  signal: 'Strong' | 'Medium' | 'Weak' | 'None';
  lastUpdated: Date;
}

// Web Bluetooth types for environments without lib.dom bluetooth typings
declare global {
  interface Navigator {
    bluetooth?: {
      requestDevice(options: any): Promise<any>;
    };
  }
}

export function useBluetooth() {
  const [devices, setDevices] = useState<BLEDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const serversRef = useRef<Map<string, any>>(new Map());
  const characteristicsRef = useRef<Map<string, any>>(new Map());

  const isSupported = typeof navigator !== 'undefined' && 'bluetooth' in navigator;

  const scanForDevices = useCallback(async () => {
    if (!isSupported || !navigator.bluetooth) {
      setError('Web Bluetooth is not supported in this browser. Use Chrome or Edge on desktop.');
      return;
    }

    setIsScanning(true);
    setError(null);

    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['heart_rate'] }],
        optionalServices: ['battery_service', 'device_information'],
      });

      if (!device.gatt) {
        setError('GATT not available on this device');
        setIsScanning(false);
        return;
      }

      const server = await device.gatt.connect();
      serversRef.current.set(device.id, server);

      const newDevice: BLEDevice = {
        id: device.id,
        name: device.name || 'Unknown Device',
        connected: true,
        battery: null,
        heartRate: null,
        signal: 'Strong',
        lastUpdated: new Date(),
      };

      // Try reading battery level
      try {
        const batteryService = await server.getPrimaryService('battery_service');
        const batteryChar = await batteryService.getCharacteristic('battery_level');
        const batteryValue = await batteryChar.readValue();
        newDevice.battery = batteryValue.getUint8(0);
      } catch {
        newDevice.battery = null;
      }

      // Subscribe to heart rate notifications
      try {
        const hrService = await server.getPrimaryService('heart_rate');
        const hrChar = await hrService.getCharacteristic('heart_rate_measurement');
        characteristicsRef.current.set(device.id, hrChar);

        await hrChar.startNotifications();
        hrChar.addEventListener('characteristicvaluechanged', (event: Event) => {
          const target = event.target as any;
          const value = target.value;
          if (!value) return;

          const flags = value.getUint8(0);
          let hr: number;
          if (flags & 0x01) {
            hr = value.getUint16(1, true);
          } else {
            hr = value.getUint8(1);
          }

          setDevices(prev =>
            prev.map(d =>
              d.id === device.id
                ? { ...d, heartRate: hr, lastUpdated: new Date() }
                : d
            )
          );
        });
      } catch {
        // Heart rate service not available
      }

      setDevices(prev => [...prev.filter(d => d.id !== device.id), newDevice]);

      device.addEventListener('gattserverdisconnected', () => {
        setDevices(prev =>
          prev.map(d =>
            d.id === device.id ? { ...d, connected: false, signal: 'None' } : d
          )
        );
        serversRef.current.delete(device.id);
        characteristicsRef.current.delete(device.id);
      });
    } catch (err: any) {
      if (err.name !== 'NotFoundError') {
        setError(err?.message || 'Failed to scan for devices');
      }
    } finally {
      setIsScanning(false);
    }
  }, [isSupported]);

  const disconnectDevice = useCallback(async (deviceId: string) => {
    const server = serversRef.current.get(deviceId);
    if (server?.connected) {
      server.disconnect();
    }
    serversRef.current.delete(deviceId);
    characteristicsRef.current.delete(deviceId);
    setDevices(prev => prev.filter(d => d.id !== deviceId));
  }, []);

  const reconnectDevice = useCallback(async (deviceId: string) => {
    const server = serversRef.current.get(deviceId);
    if (server) {
      try {
        await server.connect();
        setDevices(prev =>
          prev.map(d =>
            d.id === deviceId ? { ...d, connected: true, signal: 'Strong', lastUpdated: new Date() } : d
          )
        );
      } catch (err: any) {
        setError(err?.message || 'Failed to reconnect');
      }
    }
  }, []);

  return {
    devices,
    isScanning,
    error,
    isSupported,
    scanForDevices,
    disconnectDevice,
    reconnectDevice,
  };
}
