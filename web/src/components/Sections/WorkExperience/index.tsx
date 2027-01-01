import * as React from 'react'
import WorkExperienceList from './WorkExperience';
import { useTerminalTheme } from "../../../terminal-theme";
import TuiSectionHeader from "../../TuiSectionHeader";
import portfolioContent from "../../../data/portfolio-content.json";

const workExperience = portfolioContent.workExperience;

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
