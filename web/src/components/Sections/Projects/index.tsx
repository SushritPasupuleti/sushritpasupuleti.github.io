import * as React from 'react'
import ProjectsList from './ProjectsList';
import { BsGithub } from "react-icons/bs";
import { useTerminalTheme, mono } from "../../../terminal-theme";
import TuiSectionHeader from "../../TuiSectionHeader";
import portfolioContent from "../../../data/portfolio-content.json";

const projectsList = portfolioContent.projects;

function Projects() {
	const { c } = useTerminalTheme();
	const linkStyle: React.CSSProperties = {
		color: c.cyan,
		fontFamily: mono,
		fontSize: "0.85rem",
		border: `1px solid ${c.border}`,
		padding: "0.35rem 0.75rem",
		borderRadius: "3px",
		textDecoration: "none",
		display: "inline-flex",
		alignItems: "center",
		gap: "0.4rem",
	};
	return (
		<div>
			<TuiSectionHeader c={c} command="ls -la ~/projects/" output={`total ${projectsList.length} — showing all entries`} />
			<p style={{ color: c.text, fontFamily: mono, fontSize: "0.85rem", margin: "0 0 0.5rem 0" }}>
				<span style={{ color: c.dim }}>{'# '}</span>
				<b style={{ color: c.textBright }}>Note: </b>
				I work on a lot of projects, and listing all of them here would make this page too long. So if you&apos;re interested in seeing more of my work, check out my GitHub profile.
			</p>
			<p style={{ color: c.text, fontFamily: mono, fontSize: "0.85rem", margin: "0 0 0.75rem 0" }}>
				<span style={{ color: c.dim }}>{'# '}</span>
				The most recent repositories should show you where most of my efforts are going, as well as my experiments with new languages/technologies. Some repositories may also be private, as such, feel free to contact me to learn more!
			</p>
			<a href="https://github.com/SushritPasupuleti?tab=repositories" style={linkStyle}>
				<BsGithub /> Visit GitHub
			</a>
			<div style={{ borderTop: `1px dashed ${c.separator}`, margin: "1rem 0" }} />
			<ProjectsList projectsList={projectsList} />
		</div>
	)
}

export default Projects
