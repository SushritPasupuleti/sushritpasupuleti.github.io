import * as React from 'react'
import { useTerminalTheme, mono } from "../../../terminal-theme";
import TuiSectionHeader from "../../TuiSectionHeader";
import FeaturedTalks from "./SpeakingCarousel";
import portfolioContent from "../../../data/portfolio-content.json";

const extra = portfolioContent.extra;

function ExtraSection() {
	const { c } = useTerminalTheme();
	return (
		<div>
			<FeaturedTalks />
			<TuiSectionHeader c={c} command="cat -n extras.log" output={`${extra.length + 1} lines`} />
			<div style={{
				border: `1px solid ${c.border}`,
				borderRadius: "2px",
				overflow: "hidden",
			}}>
				<div style={{
					background: c.titleBar,
					borderBottom: `1px solid ${c.border}`,
					padding: "0.3rem 0.6rem",
					fontSize: "0.75rem",
					fontFamily: mono,
				}}>
					<span style={{ color: c.dim }}>┌─── </span>
					<span style={{ color: c.green, fontWeight: 600 }}>Accomplishments, Brags & Hobbies!</span>
				</div>
				<div style={{ padding: "0.5rem 0" }}>
					{extra.map((item: any, index: number) => (
						<div
							key={index}
							style={{
								display: "flex",
								fontFamily: mono,
								fontSize: "0.82rem",
								lineHeight: 1.7,
								padding: "0.15rem 0.75rem",
								transition: "background 0.1s",
							}}
							onMouseEnter={(e) => {
								(e.currentTarget as HTMLDivElement).style.background = c.hoverBg ?? c.titleBar;
							}}
							onMouseLeave={(e) => {
								(e.currentTarget as HTMLDivElement).style.background = "transparent";
							}}
						>
							<span style={{
								color: c.dim,
								minWidth: "2.5rem",
								textAlign: "right",
								marginRight: "1rem",
								userSelect: "none",
								flexShrink: 0,
								borderRight: `1px solid ${c.border}`,
								paddingRight: "0.75rem",
							}}>
								{String(index + 1).padStart(2, " ")}
							</span>
							<span style={{ color: c.text }}>{item}</span>
						</div>
					))}
					<div
						style={{
							display: "flex",
							fontFamily: mono,
							fontSize: "0.82rem",
							lineHeight: 1.7,
							padding: "0.15rem 0.75rem",
						}}
					>
						<span style={{
							color: c.dim,
							minWidth: "2.5rem",
							textAlign: "right",
							marginRight: "1rem",
							userSelect: "none",
							flexShrink: 0,
							borderRight: `1px solid ${c.border}`,
							paddingRight: "0.75rem",
						}}>
							{String(extra.length + 1).padStart(2, " ")}
						</span>
						<a
							href="https://knowyourmeme.com/memes/btw-i-use-arch"
							target="_blank"
							rel="noreferrer"
							style={{ color: c.green, textDecoration: "none", fontWeight: 700 }}
						>
							I use Arch btw
						</a>
					</div>
				</div>
			</div>
		</div>
	)
}

export default ExtraSection
