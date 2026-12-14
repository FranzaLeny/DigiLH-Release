'use client';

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

const officeIcon = createPinIcon('#EF4444');
const checkInIcon = createPinIcon('#3B82F6');

const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
	const R = 6371e3;
	const phi1 = (lat1 * Math.PI) / 180;
	const phi2 = (lat2 * Math.PI) / 180;
	const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
	const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

	const a =
		Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
		Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

	return R * c;
};

export type MapViewProps = {
	position: { lat: number; lng: number };
	radius?: number;
	checkInPosition?: { lat: number; lng: number } | null;
	title?: string;
	subtitle?: string;
	className?: string;
	zoom?: number;
};

export const MapView = ({
	position,
	radius,
	checkInPosition,
	title = 'Lokasi',
	subtitle,
	className,
	zoom = 15
}: MapViewProps) => {
	const containerRef = useRef<HTMLDivElement | null>(null);
	const mapRef = useRef<L.Map | null>(null);

	const checkInDistance = checkInPosition
		? Math.round(getDistance(checkInPosition.lat, checkInPosition.lng, position.lat, position.lng))
		: null;

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		// Bersihkan _leaflet_id jika elemen container di-cache/reused oleh React 19 / router Next.js
		if ((container as unknown as { _leaflet_id?: number })._leaflet_id) {
			delete (container as unknown as { _leaflet_id?: number })._leaflet_id;
		}

		const map = L.map(container, {
			center: [position.lat, position.lng],
			zoom,
			scrollWheelZoom: false
		});
		mapRef.current = map;

		L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			attribution:
				'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
		}).addTo(map);

		if (radius !== undefined && radius > 0) {
			L.circle([position.lat, position.lng], {
				radius,
				color: '#EF4444',
				fillColor: '#EF4444',
				fillOpacity: 0.15
			}).addTo(map);
		}

		const officeMarker = L.marker([position.lat, position.lng], { icon: officeIcon }).addTo(map);
		officeMarker.bindPopup(
			`<div class="font-semibold text-xs">${title}</div>${subtitle ? `<div class="text-[10px] text-muted-foreground">${subtitle}</div>` : ''}`
		);

		if (checkInPosition) {
			const checkInMarker = L.marker([checkInPosition.lat, checkInPosition.lng], {
				icon: checkInIcon
			}).addTo(map);
			checkInMarker.bindPopup(
				`<div class="font-semibold text-blue-600 text-xs">Presensi Masuk</div><div class="text-[10px]">Jarak: ${checkInDistance} m dari target</div><div class="text-[10px] text-muted-foreground">(${checkInPosition.lat.toFixed(6)}, ${checkInPosition.lng.toFixed(6)})</div>`
			);
		}

		map.on('click', () => map.scrollWheelZoom.enable());
		map.on('mouseout', () => map.scrollWheelZoom.disable());

		return () => {
			map.remove();
			mapRef.current = null;
			if ((container as unknown as { _leaflet_id?: number })._leaflet_id) {
				delete (container as unknown as { _leaflet_id?: number })._leaflet_id;
			}
		};
	}, [position.lat, position.lng, radius, checkInPosition, title, subtitle, zoom, checkInDistance]);

	return (
		<div className={cn('relative z-0 h-75 w-full overflow-hidden rounded-lg border', className)}>
			<div className='h-full w-full' ref={containerRef} />
		</div>
	);
};
