import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTerminalTheme } from "../../../terminal-theme";
import TuiBox from "../../TuiBox";
import TuiSectionHeader from "../../TuiSectionHeader";
import styles from "./SpeakingCarousel.module.css";

type Talk = {
	event: string;
	title: string;
	description: string;
	url: string;
	action: string;
	slides: { src: string; alt: string }[];
};

const tedx: Talk = {
	event: "TEDxSreyasInstitute",
	title: "The Big Transition From Ants to Skynet",
	description: "A talk I gave at 17 about what science fiction gets right about fears of AI.",
	url: "https://www.youtube.com/watch?v=0XXque5QdHg",
	action: "Watch on YouTube",
	slides: [
		{
			src: "/assets/video-bg.jpg",
			alt: "Sushrit on the TEDxSreyasInstitute stage in front of a Terminator slide",
		},
		{
			src: "/assets/tedx-sreyas/on-stage.webp",
			alt: "Sushrit speaking on stage in the TEDx recording",
		},
	],
};

const devfest: Talk = {
	event: "GDG DevFest Hyderabad 2026",
	title: "GDG Talk: Running Fast, Explainable and Governed AI with Lyric AI",
	description: "Demonstrated how Lyric’s AI solutions support healthcare chart audits with explainable recommendations and human review.",
	url: "https://www.linkedin.com/posts/sushritpasupuleti_devfest-aiengineering-productionai-activity-7523408424894611458-TlXH",
	action: "View LinkedIn post",
	slides: [
		"Sushrit presenting the chart audit workflow at the DevFest lectern",
		"Wide view of the DevFest stage and the Lyric AI presentation",
		"Sushrit speaking at the DevFest AI track lectern",
		"Sushrit and Ravi on stage together at DevFest Hyderabad",
	].map((alt, index) => ({
		src: `/assets/devfest-hyderabad-2026/${index + 1}.webp`,
		alt,
	})),
};

const intervalMs = 6000;

function advance(index: number, direction: number, count: number) {
	const next = (index + direction + count) % count;
	return { index: next, animate: Math.abs(next - index) === 1 };
}

function SpeakingCarousel({ talk }: { talk: Talk }) {
	const { c } = useTerminalTheme();
	const { slides } = talk;
	const viewport = useRef<HTMLDivElement>(null);
	const [{ index, animate }, setSlide] = useState({ index: 0, animate: false });
	const [rotationEnabled, setRotationEnabled] = useState(false);
	const [hovered, setHovered] = useState(false);
	const [visible, setVisible] = useState(false);
	const count = slides.length;
	const rotating = rotationEnabled && visible && !hovered;

	useEffect(() => {
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const updateMotion = () => setRotationEnabled(!reducedMotion.matches);
		updateMotion();
		reducedMotion.addEventListener("change", updateMotion);
		return () => reducedMotion.removeEventListener("change", updateMotion);
	}, []);

	useEffect(() => {
		const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
		if (viewport.current) observer.observe(viewport.current);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (!rotating) return;
		const timer = window.setTimeout(() => {
			setSlide(({ index }) => advance(index, 1, count));
		}, intervalMs);
		return () => window.clearTimeout(timer);
	}, [count, index, rotating]);

	const move = (direction: number) => {
		setRotationEnabled(false);
		setSlide(({ index }) => advance(index, direction, count));
	};

	return (
		<div
			className={styles.carousel}
			role="region"
			aria-roledescription="carousel"
			aria-label={talk.event}
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			onFocusCapture={(event) => {
				if (event.relatedTarget && event.currentTarget.contains(event.relatedTarget)) return;
				// Pointer clicks on the rotation button should act on its current state.
				if (!event.target.matches(":focus-visible")) return;
				setRotationEnabled(false);
			}}
			style={{
				"--carousel-border": c.border,
				"--carousel-panel": c.titleBar,
				"--carousel-surface": c.surface,
				"--carousel-bright": c.textBright,
				"--carousel-muted": c.muted,
				"--carousel-accent": c.green,
			} as CSSProperties}
		>
			<TuiBox c={c} title={talk.event} style={{ marginBottom: 0 }}>
				<div className={styles.controls}>
					<button type="button" onClick={() => setRotationEnabled((enabled) => !enabled)}>
						{rotationEnabled ? "[ Pause ]" : "[ Play ]"}
					</button>
					<div className={styles.navigation}>
						<button type="button" aria-label="Previous slide" onClick={() => move(-1)}>[ ← ]</button>
						<span aria-live={rotating ? "off" : "polite"}>{index + 1}/{count}</span>
						<button type="button" aria-label="Next slide" onClick={() => move(1)}>[ → ]</button>
					</div>
				</div>
				<div ref={viewport} className={styles.viewport}>
					<div
						className={styles.track}
						data-animate={animate}
						style={{ transform: `translateX(-${index * 100}%)` }}
					>
						{slides.map((slide, position) => (
							<div
								key={slide.src}
								className={styles.frame}
								aria-hidden={position !== index}
							>
								<Image
									src={slide.src}
									alt={slide.alt}
									fill
									sizes="(min-width: 820px) 400px, 100vw"
									className={styles.photo}
								/>
							</div>
						))}
					</div>
				</div>
				<div className={styles.details}>
					<div>
						<h3>{talk.title}</h3>
						<p>{talk.description}</p>
					</div>
					<a href={talk.url} target="_blank" rel="noopener noreferrer">[ {talk.action} ↗ ]</a>
				</div>
			</TuiBox>
		</div>
	);
}

export default function FeaturedTalks() {
	const { c } = useTerminalTheme();
	return (
		<section id="tedx" className={styles.featured} aria-label="Featured talks">
			<TuiSectionHeader c={c} command="ls ~/talks/" output="Featured talks" />
			<div className={styles.cards}>
				<SpeakingCarousel talk={tedx} />
				<SpeakingCarousel talk={devfest} />
			</div>
		</section>
	);
}
