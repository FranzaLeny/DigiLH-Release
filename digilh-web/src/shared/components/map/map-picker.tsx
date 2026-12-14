'use client';

import type { GeoJsonObject } from 'geojson';
import L from 'leaflet';
import { useEffect, useRef } from 'react';

import { cn } from '@/shared/utils/css';
import 'leaflet/dist/leaflet.css';
import 'leaflet-defaulticon-compatibility';
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css';

const createPinIcon = (color: string) => {
	return L.divIcon({
		html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32" height="32" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="white"/></svg>`,
		className: 'custom-pin-icon',
		iconSize: [32, 32],
		iconAnchor: [16, 32],
		popupAnchor: [0, -32]
	});
};

const redPinIcon = createPinIcon('#EF4444');
const LEMBATA_CENTER = { lat: -8.359505492355517, lng: 123.45914821525913 };

export type MapPickerProps = {
	value?: { lat: number; lng: number };
	onChange: (value: { lat: number; lng: number }) => void;
	radius?: number;
	geoJsonObject?: GeoJsonObject;
	disabled?: boolean;
	className?: string;
	zoom?: number;
};

export const MapPicker = ({
	value,
	onChange,
	radius,
	geoJsonObject,
	disabled = false,
	className,
	zoom = 13
}: MapPickerProps) => {
	const containerRef = useRef<HTMLDivElement | null>(null);
	const mapRef = useRef<L.Map | null>(null);
	const markerRef = useRef<L.Marker | null>(null);
	const circleRef = useRef<L.Circle | null>(null);
	const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);
	const onChangeRef = useRef(onChange);
	const disabledRef = useRef(disabled);

	onChangeRef.current = onChange;
	const initialPosRef = useRef(value || LEMBATA_CENTER);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		// Bersihkan _leaflet_id jika elemen container di-cache/reused oleh React 19 / router Next.js
		if ((container as unknown as { _leaflet_id?: number })._leaflet_id) {
			delete (container as unknown as { _leaflet_id?: number })._leaflet_id;
		}

		const initialPos = initialPosRef.current;
		const map = L.map(container, {
			center: [initialPos.lat, initialPos.lng],
			zoom,
			scrollWheelZoom: false
		});
		mapRef.current = map;

		L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			attribution:
				'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
		}).addTo(map);

		const marker = L.marker([initialPos.lat, initialPos.lng], {
			icon: redPinIcon,
			draggable: !disabledRef.current
		}).addTo(map);
		marker.bindPopup('Lokasi');
		markerRef.current = marker;

		marker.on('dragend', () => {
			if (disabledRef.current) return;
			const latlng = marker.getLatLng();
			onChangeRef.current({ lat: latlng.lat, lng: latlng.lng });
		});

		map.on('click', (e: L.LeafletMouseEvent) => {
			if (disabledRef.current) return;
			marker.setLatLng(e.latlng);
			circleRef.current?.setLatLng(e.latlng);
			onChangeRef.current({ lat: e.latlng.lat, lng: e.latlng.lng });
		});

		map.on('click', () => {
			if (!disabledRef.current) map.scrollWheelZoom.enable();
		});
		map.on('mouseout', () => {
			map.scrollWheelZoom.disable();
		});

		return () => {
			map.remove();
			mapRef.current = null;
			markerRef.current = null;
			circleRef.current = null;
			geoJsonLayerRef.current = null;
			if ((container as unknown as { _leaflet_id?: number })._leaflet_id) {
				delete (container as unknown as { _leaflet_id?: number })._leaflet_id;
			}
		};
	}, [zoom]);

	useEffect(() => {
		if (!value || !mapRef.current || !markerRef.current) return;
		const currentMarkerPos = markerRef.current.getLatLng();
		if (
			Math.abs(currentMarkerPos.lat - value.lat) > 0.000001 ||
			Math.abs(currentMarkerPos.lng - value.lng) > 0.000001
		) {
			markerRef.current.setLatLng([value.lat, value.lng]);
			circleRef.current?.setLatLng([value.lat, value.lng]);
			mapRef.current.setView([value.lat, value.lng]);
		}
	}, [value]);

	useEffect(() => {
		if (!mapRef.current) return;
		if (radius !== undefined && radius > 0) {
			const pos = value || LEMBATA_CENTER;
			if (circleRef.current) {
				circleRef.current.setRadius(radius);
				circleRef.current.setLatLng([pos.lat, pos.lng]);
			} else {
				circleRef.current = L.circle([pos.lat, pos.lng], {
					radius,
					color: '#EF4444',
					fillColor: '#EF4444',
					fillOpacity: 0.15
				}).addTo(mapRef.current);
			}
		} else if (circleRef.current) {
			circleRef.current.remove();
			circleRef.current = null;
		}
	}, [radius, value]);

	useEffect(() => {
		if (!mapRef.current) return;
		if (geoJsonLayerRef.current) {
			geoJsonLayerRef.current.remove();
			geoJsonLayerRef.current = null;
		}
		if (geoJsonObject) {
			geoJsonLayerRef.current = L.geoJSON(geoJsonObject).addTo(mapRef.current);
		}
	}, [geoJsonObject]);

	useEffect(() => {
		if (markerRef.current) {
			if (disabled) {
				markerRef.current.dragging?.disable();
			} else {
				markerRef.current.dragging?.enable();
			}
		}
	}, [disabled]);

	return (
		<div className={cn('relative z-0 h-62.5 w-full overflow-hidden rounded-lg border', className)}>
			<div className='h-full w-full' ref={containerRef} />
		</div>
	);
};
