'use client';

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

export const MapInteractionController = ({ disabled = false }: { disabled?: boolean }) => {
	const map = useMap();

	useEffect(() => {
		if (!map) return;

		// Disable scroll zoom initially
		map.scrollWheelZoom.disable();

		if (disabled) return;

		const enableScroll = () => {
			map.scrollWheelZoom.enable();
		};

		const disableScroll = () => {
			map.scrollWheelZoom.disable();
		};

		map.on('click', enableScroll);
		map.on('mouseout', disableScroll);

		return () => {
			map.off('click', enableScroll);
			map.off('mouseout', disableScroll);
		};
	}, [map, disabled]);

	return null;
};
