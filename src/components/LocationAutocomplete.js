// src/components/LocationAutocomplete.js
import React from 'react';
import Autocomplete from 'react-google-autocomplete';
import ColorPalette from './common/ColorPalette';

export default function LocationAutocomplete({ onSelect, defaultValue = '' }) {
  const handlePlaceSelected = (place) => {
    if (!place || !place.address_components) {
      return;
    }

    const getComponent = (types) => {
      const component = place.address_components.find(component =>
        types.some(type => component.types.includes(type))
      );
      return component ? component.long_name : '';
    };

    const getShortComponent = (types) => {
      const component = place.address_components.find(component =>
        types.some(type => component.types.includes(type))
      );
      return component ? component.short_name : '';
    };

    // Extract location components
    const address = place.formatted_address || '';
    const city = getComponent(['locality', 'administrative_area_level_2', 'sublocality']);
    const province = getComponent(['administrative_area_level_1']) || getShortComponent(['administrative_area_level_1']);
    const country = getComponent(['country']);

    // Call the onSelect callback with the location data
    onSelect({
      address,
      city,
      province,
      country
    });
  };

  return (
    <Autocomplete
      apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY}
      onPlaceSelected={handlePlaceSelected}
      defaultValue={defaultValue}
      options={{
        types: ['(cities)'],
        componentRestrictions: { country: ['ca', 'us'] }, // Restrict to Canada and US
      }}
      placeholder="Search job location"
      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-300"
      style={{
        borderColor: ColorPalette.gray300 || '#d1d5db',
        backgroundColor: ColorPalette.background || '#ffffff',
        color: ColorPalette.text || '#1f2937',
        fontSize: '16px',
        outline: 'none'
      }}
    />
  );
}