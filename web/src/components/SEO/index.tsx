import { NextSeo } from 'next-seo';
import portfolioContent from '../../data/portfolio-content.json';

const description = portfolioContent.profile.resume.text;

const HomeSEO = () => (
	<>
		<NextSeo
			title="Sushrit Pasupuleti - Resume"
			description={description}
			canonical="https://sushritpasupuleti.github.io/#"
			openGraph={{
				url: 'https://sushritpasupuleti.github.io/#',
				title: 'Sushrit Pasupuleti - Resume',
				description,
				images: [
					{
						url: '/assets/hero-2.jpg',
						width: 800,
						height: 800,
						alt: 'Sushrit Pasupuleti',
						type: 'image/jpeg',
					},
				],
				site_name: 'Sushrit Pasupuleti - Resume',
			}}
			// twitter={{
			// 	handle: '@sushrit_lawliet',
			// 	site: '@sushrit_lawliet',
			// 	cardType: 'summary_large_image',
			// }}
		/>
	</>
);

export default HomeSEO;

