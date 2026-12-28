import React from "react";
import { useTheme } from "next-themes";
import { FiRss } from "react-icons/fi";

const PREFERENCE_COOKIE = "rss_notice_minimized";
const PREFERENCE_EVENT = "rss-notice-preference-change";

function readMinimizedPreference() {
  return typeof document !== "undefined" && document.cookie
    .split(";")
    .some((cookie) => cookie.trim() === `${PREFERENCE_COOKIE}=1`);
}

function saveMinimizedPreference(minimized: boolean) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = minimized
    ? `${PREFERENCE_COOKIE}=1; Max-Age=31536000; Path=/; SameSite=Lax${secure}`
    : `${PREFERENCE_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(PREFERENCE_EVENT));
}

interface RssSubscribeProps {
  compact?: boolean;
}

const RssSubscribe: React.FC<RssSubscribeProps> = ({ compact = false }) => {
  const { theme, resolvedTheme } = useTheme();
  const [ready, setReady] = React.useState(false);
  const [minimized, setMinimized] = React.useState(false);
  // `resolvedTheme` can briefly describe the system default while an explicit
  // saved theme is already active. Honor an explicit choice first so the card
  // doesn't flash with the opposite palette during hydration.
  const isDark = theme === "dark" || (theme !== "light" && resolvedTheme === "dark");
  const c = isDark
    ? { bg: "#0a0a0a", surface: "#0d0d0d", border: "#2a2a2a", green: "#00ff41", cyan: "#00bfff", text: "#b0b0b0", dim: "#666", tagBg: "rgba(0,255,65,0.05)" }
    : { bg: "#f5f5f0", surface: "#ffffff", border: "#d0d0c8", green: "#1a7a2e", cyan: "#0055a0", text: "#222222", dim: "#777", tagBg: "rgba(26,122,46,0.08)" };

  React.useEffect(() => {
    const syncPreference = () => {
      setMinimized(readMinimizedPreference());
      setReady(true);
    };
    syncPreference();
    window.addEventListener(PREFERENCE_EVENT, syncPreference);
    return () => window.removeEventListener(PREFERENCE_EVENT, syncPreference);
  }, []);

  const togglePreference = () => {
    const next = !minimized;
    setMinimized(next);
    saveMinimizedPreference(next);
  };

  if (ready && minimized) {
    if (compact) return null;
    return (
      <button
        type="button"
        onClick={togglePreference}
        aria-expanded="false"
        aria-label="Show RSS subscription options"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.35rem",
          padding: "0.25rem 0.45rem",
          border: `1px solid ${c.border}`,
          borderRadius: "2px",
          background: "transparent",
          color: c.dim,
          cursor: "pointer",
          font: "inherit",
          fontSize: "0.7rem",
        }}
      >
        <FiRss size={12} /> rss
      </button>
    );
  }

  if (compact) {
    return (
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.45rem",
          borderLeft: `2px solid ${c.green}`,
          paddingLeft: "0.55rem",
          color: c.dim,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "0.7rem",
        }}
      >
        <FiRss size={13} color={c.green} aria-hidden="true" />
        <a href="/feed.xml" target="_blank" rel="noopener noreferrer" style={{ color: c.green, textDecoration: "none", fontWeight: 700 }}>
          follow via RSS
        </a>
        <button
          type="button"
          onClick={togglePreference}
          aria-expanded="true"
          style={{ border: 0, padding: 0, background: "transparent", color: c.cyan, cursor: "pointer", font: "inherit" }}
        >
          I’m subscribed · hide
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Subscribe to the blog RSS feed"
      style={{
        margin: "1.25rem 0",
        padding: "0.9rem 1rem",
        border: `1px solid ${c.border}`,
        borderLeft: `3px solid ${c.green}`,
        borderRadius: "3px",
        background: c.tagBg,
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", color: c.green, fontSize: "0.8rem", fontWeight: 700 }}>
        <FiRss size={15} aria-hidden="true" />
        <span>$ subscribe --rss</span>
      </div>
      <p style={{ color: c.text, fontSize: "0.75rem", lineHeight: 1.6, margin: "0.4rem 0 0.65rem" }}>
        New posts in your reader, without email or an algorithm.
      </p>
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
        <a
          href="/feed.xml"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: c.bg, background: c.green, border: `1px solid ${c.green}`, borderRadius: "2px", padding: "0.35rem 0.55rem", textDecoration: "none", fontSize: "0.72rem", fontWeight: 700 }}
        >
          Add feed to reader ↗
        </a>
        <button
          type="button"
          onClick={togglePreference}
          aria-expanded="true"
          style={{ border: 0, padding: "0.2rem 0", background: "transparent", color: c.cyan, cursor: "pointer", fontFamily: "inherit", fontSize: "0.7rem" }}
        >
          I’ve subscribed · minimize this
        </button>
      </div>
      <details style={{ marginTop: "0.55rem", color: c.dim, fontSize: "0.7rem" }}>
        <summary style={{ color: c.cyan, cursor: "pointer" }}>How to add it</summary>
        <p style={{ color: c.text, lineHeight: 1.6, margin: "0.35rem 0 0" }}>
          In your RSS reader, choose <strong>Add feed</strong> and paste{" "}
          <a href="https://sushritpasupuleti.github.io/feed.xml" style={{ color: c.cyan }}>https://sushritpasupuleti.github.io/feed.xml</a>.
        </p>
      </details>
    </section>
  );
};

export default RssSubscribe;
