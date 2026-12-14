import type React from 'react';

interface MonthPickerProps {
	selectedMonths: number;
	onToggleMonth: (month: number) => void;
}

export const MonthPicker: React.FC<MonthPickerProps> = ({ selectedMonths, onToggleMonth }) => {
	const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

	return (
		<div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
			<span style={{ fontWeight: 'bold', minWidth: '120px', marginTop: '0.2rem' }}>Pilih Bulan:</span>
			<div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
				{months.map((m) => (
					<button
						key={m}
						type='button'
						onClick={() => onToggleMonth(m)}
						style={{
							padding: '0.3rem 0.6rem',
							borderRadius: '4px',
							border: '1px solid #334155',
							background: selectedMonths === m ? '#3b82f6' : '#1e293b',
							color: '#fff',
							cursor: 'pointer',
							fontSize: '0.8rem'
						}}
					>
						Bulan {m}
					</button>
				))}
			</div>
		</div>
	);
};
