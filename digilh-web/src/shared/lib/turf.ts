import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import { point, polygon } from '@turf/helpers';

export const LEMBATA_GEOJSON: {
	type: 'FeatureCollection';
	features: Array<{
		type: 'Feature';
		properties: Record<string, unknown>;
		geometry: { coordinates: Array<Array<Array<number>>>; type: string };
	}>;
} = {
	type: 'FeatureCollection',
	features: [
		{
			type: 'Feature',
			properties: {},
			geometry: {
				coordinates: [
					[
						[123.35092422074246, -8.270746372022586],
						[123.3251881189276, -8.313270948516745],
						[123.36191608178916, -8.343772817296085],
						[123.1916353155737, -8.492272606677687],
						[123.19038767417413, -8.559750893758405],
						[123.22756621758538, -8.601340116012054],
						[123.39587841368444, -8.633501114840428],
						[123.55496160430465, -8.584996053591325],
						[123.69424391086852, -8.45402867349],
						[123.75820063860914, -8.365503802008362],
						[123.78789222027211, -8.318443764696383],
						[123.84399595952385, -8.299521630431371],
						[123.93383255130209, -8.269817713334405],
						[123.93995984424583, -8.223327554214947],
						[123.79086238262357, -8.151911185989704],
						[123.50287961428546, -8.229391797858852],
						[123.39258834130516, -8.244552000699741],
						[123.35092422074246, -8.270746372022586]
					]
				],
				type: 'Polygon'
			}
		}
	]
};

export const isInsideArea = (lat: number, lng: number) => {
	const coords = LEMBATA_GEOJSON.features[0].geometry.coordinates;

	const pt = point([lng, lat]);
	const poly = polygon(coords);

	return booleanPointInPolygon(pt, poly);
};
