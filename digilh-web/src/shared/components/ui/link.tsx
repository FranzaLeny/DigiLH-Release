import NextLink from 'next/link';

export const Link: React.FC<React.ComponentProps<typeof NextLink>> = (props) => {
	return <NextLink scroll={false} {...props} />;
};
