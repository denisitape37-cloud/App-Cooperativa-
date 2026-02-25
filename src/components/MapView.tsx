import React, { useState, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { Deposit, Location } from '../types';
import { Loader2 } from 'lucide-react';

const containerStyle = {
  width: '100%',
  height: '100%'
};

const defaultCenter = {
  lat: -23.6417, // Sarapuí, SP approximate center
  lng: -47.8250
};

interface MapViewProps {
  deposits: Deposit[];
  userLocation: Location | null;
}

export const MapView: React.FC<MapViewProps> = ({ deposits, userLocation }) => {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: (import.meta as any).env.VITE_GOOGLE_MAPS_API_KEY || ""
  });

  const [map, setMap] = React.useState<google.maps.Map | null>(null);
  const [selectedDeposit, setSelectedDeposit] = useState<Deposit | null>(null);

  const onLoad = React.useCallback(function callback(map: google.maps.Map) {
    setMap(map);
  }, []);

  const onUnmount = React.useCallback(function callback(map: google.maps.Map) {
    setMap(null);
  }, []);

  useEffect(() => {
    if (map && userLocation) {
      map.panTo(userLocation);
    }
  }, [map, userLocation]);

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={userLocation || defaultCenter}
      zoom={15}
      onLoad={onLoad}
      onUnmount={onUnmount}
      options={{
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
      }}
    >
      {userLocation && (
        <Marker
          position={userLocation}
          icon={{
            url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
          }}
          title="Sua Localização"
        />
      )}

      {deposits.map((deposit) => (
        <Marker
          key={deposit.id}
          position={{ lat: deposit.latitude, lng: deposit.longitude }}
          icon={{
            url: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png'
          }}
          onClick={() => setSelectedDeposit(deposit)}
        />
      ))}

      {selectedDeposit && (
        <InfoWindow
          position={{ lat: selectedDeposit.latitude, lng: selectedDeposit.longitude }}
          onCloseClick={() => setSelectedDeposit(null)}
        >
          <div className="p-2">
            <p className="text-sm font-semibold text-emerald-800">Ponto de Reciclagem</p>
            <p className="text-xs text-slate-500">
              Registrado em: {new Date(selectedDeposit.timestamp).toLocaleString('pt-BR')}
            </p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};
