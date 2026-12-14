interface Coordinate {
	latitude: number | string;
	longitude: number | string;
}

export const calculateHaversineDistance = (pointA: Coordinate, pointB: Coordinate): number => {
	const EARTH_RADIUS_METERS = 6371000;

	const toRadians = (degree: number) => (degree * Math.PI) / 180;

	const lat1 = toRadians(Number(pointA.latitude));
	const lat2 = toRadians(Number(pointB.latitude));

	const deltaLat = toRadians(Number(pointB.latitude) - Number(pointA.latitude));
	const deltaLon = toRadians(Number(pointB.longitude) - Number(pointA.longitude));

	const a = Math.min(
		1,
		Math.max(
			0,
			Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2
		)
	);

	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));

	return EARTH_RADIUS_METERS * c;
};
