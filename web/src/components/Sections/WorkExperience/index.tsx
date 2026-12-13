import * as React from 'react'
import WorkExperienceList from './WorkExperience';
import { useTerminalTheme } from "../../../terminal-theme";
import TuiSectionHeader from "../../TuiSectionHeader";

const workExperience: any = [
	{
		organization: 'Lyric',
		position: 'Senior Manager',
		description: 'I lead a team of engineers integrating AI and machine learning into Lyric’s healthcare products.',
		keywords: [
			'Helped build Lyric’s AI-Assisted Chart Audit to surface evidence and support expert review of healthcare payment recommendations.',
			'Designed for production with grounded recommendations, citations, evaluations, observability, and explicit points for human review.',
		],
		start: 'Dec 2025',
		end: 'Present',
		location: 'Hyderabad, Telangana, India (Hybrid)',
	},
	{
		organization: 'ClaimShark',
		position: 'Technical Solutions Manager',
		description: 'Led technical solution design and implementation for enterprise clients, focusing on AI/ML and scalable systems.',
		keywords: [
			'Designed scalable systems in Go, Rust, and Python.',
			'Oversaw full-stack development and architecture for enterprise applications.',
			'Worked with engineering and business teams to deliver technical solutions.',
		],
		start: 'May 2025',
		end: 'Dec 2025',
		location: 'Telangana, India',
	},
	{
		organization: 'ClaimShark',
		position: 'Senior Principal Architect - Technical',
		description: 'Drove technical strategy and architecture for core products.',
		keywords: [
			'Designed and implemented AI/ML pipelines and full-stack applications using Go, Rust, Python, and Node.js.',
		],
		start: 'Apr 2024',
		end: 'Jun 2025',
		location: 'Hyderabad, Telangana, India (Hybrid)',
	},
	{
		organization: 'skillShack(⚡);',
		position: 'Founding Engineer',
		description: 'Built a social network where software professionals can share projects, get feedback, and learn from each other.',
		keywords: [
			'Led product design and development, using user feedback to prioritize improvements.',
			'Grew the community to users in more than 130 countries and joined the Microsoft for Startups program.',
		],
		start: 'Feb 2021',
		end: 'Apr 2024',
		location: 'Telangana, India',
	},
	{
		organization: 'Braggi Solutions',
		position: 'Founding Engineer',
		description: 'Built custom information systems, AI-powered help desks, and analytics tools for clients.',
		keywords: [
			'Led cross-functional teams and worked with customers on requirements, roadmaps, releases, and ongoing support.',
			'Built and scaled an election management platform to handle countrywide voter data and multiple national parties.',
			'Built a booking platform for local shops and adapted it for hospital appointments based on user research.',
			'Built and tested machine learning and natural language processing pipelines for Braggi’s chatbot platform and open-sourced a community version.',
		],
		start: 'Jun 2014',
		end: 'Apr 2024',
		location: 'Greater Hyderabad Area',
	},
]

function WorkExperience() {
	const { c } = useTerminalTheme();
	return (
		<div>
			<TuiSectionHeader c={c} command="cat experience.log" output={`${workExperience.length} entries found`} />
			<WorkExperienceList workExperienceList={workExperience} />
		</div>
	)
}

export default WorkExperience
