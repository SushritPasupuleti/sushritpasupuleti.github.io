import React from "react";
import { useTheme } from "next-themes";
import { FiCheck, FiRss } from "react-icons/fi";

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
    ? { bg: "#0a0a0a", surface: "#0d0d0d", titleBar: "#1a1a2e", border: "#2a2a2a", green: "#00ff41", cyan: "#00bfff", text: "#b0b0b0", textBright: "#e0e0e0", dim: "#666", tagBg: "rgba(0,255,65,0.05)" }
    : { bg: "#f5f5f0", surface: "#ffffff", titleBar: "#e8e8e0", border: "#d0d0c8", green: "#1a7a2e", cyan: "#0055a0", text: "#222222", textBright: "#111111", dim: "#777", tagBg: "rgba(26,122,46,0.08)" };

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
          gap: "0.4rem",
          padding: "0.35rem 0.55rem",
          border: `1px solid ${c.border}`,
          borderRadius: "2px",
          background: c.surface,
          color: c.green,
          cursor: "pointer",
          font: "inherit",
          fontSize: "0.7rem",
          textTransform: "uppercase",
          letterSpacing: "0.04em",
        }}
      >
        <FiRss size={12} /> feed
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
      className="rss-subscribe-panel"
      style={{
        margin: "1.25rem 0",
        border: `1px solid ${c.border}`,
        borderLeft: `3px solid ${c.green}`,
        borderRadius: "3px",
        background: c.surface,
        fontFamily: "'JetBrains Mono', monospace",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.45rem",
          padding: "0.45rem 0.7rem",
          background: c.titleBar,
          borderBottom: `1px solid ${c.border}`,
          color: c.dim,
          fontSize: "0.68rem",
        }}
      >
        <span aria-hidden="true" style={{ display: "flex", gap: "0.25rem", marginRight: "0.25rem" }}>
          <i style={{ width: 7, height: 7, borderRadius: "50%", background: "#ff5f57" }} />
          <i style={{ width: 7, height: 7, borderRadius: "50%", background: "#febc2e" }} />
          <i style={{ width: 7, height: 7, borderRadius: "50%", background: "#28c840" }} />
        </span>
        <span style={{ color: c.cyan }}>~/blogs/feed.xml</span>
        <span style={{ marginLeft: "auto", color: c.green, fontSize: "0.62rem" }}>RSS · READY</span>
      </div>
      <div style={{ padding: "0.85rem 1rem 0.8rem" }}>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
          <div
            aria-hidden="true"
            style={{ display: "grid", placeItems: "center", width: 34, height: 34, flex: "0 0 34px", border: `1px solid ${c.green}`, borderRadius: "2px", color: c.green, background: c.tagBg }}
          >
            <FiRss size={17} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ color: c.green, fontSize: "0.82rem", fontWeight: 700 }}>Follow new posts</div>
            <p style={{ color: c.text, fontSize: "0.72rem", lineHeight: 1.55, margin: "0.2rem 0 0" }}>
              Delivered to your reader. No inbox, no algorithm.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.55rem", marginTop: "0.8rem" }}>
          <a
            className="rss-subscribe__primary"
            href="/feed.xml"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: c.bg, background: c.green, border: `1px solid ${c.green}`, borderRadius: "2px", padding: "0.42rem 0.65rem", textDecoration: "none", fontSize: "0.7rem", fontWeight: 700 }}
          >
            <FiRss size={13} aria-hidden="true" /> Add to reader <span aria-hidden="true">↗</span>
          </a>
          <button
            className="rss-subscribe__confirm"
            type="button"
            onClick={togglePreference}
            aria-expanded="true"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", border: `1px solid ${c.border}`, borderRadius: "2px", padding: "0.42rem 0.55rem", background: "transparent", color: c.dim, cursor: "pointer", fontFamily: "inherit", fontSize: "0.68rem" }}
          >
            <FiCheck size={12} aria-hidden="true" /> Already subscribed? Hide this
          </button>
        </div>

        <details className="rss-subscribe-help" style={{ marginTop: "0.65rem", color: c.dim, fontSize: "0.68rem" }}>
          <summary style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", color: c.cyan, cursor: "pointer", padding: "0.15rem 0" }}>
            <span aria-hidden="true" className="rss-subscribe-help__marker" />
            Reader setup
          </summary>
          <p style={{ color: c.text, lineHeight: 1.6, margin: "0.3rem 0 0", overflowWrap: "anywhere" }}>
            Choose <strong style={{ color: c.textBright }}>Add feed</strong> in your reader and paste{" "}
            <a href="https://sushritpasupuleti.github.io/feed.xml" style={{ color: c.cyan, textDecoration: "underline", textDecorationStyle: "dashed" }}>https://sushritpasupuleti.github.io/feed.xml</a>.
          </p>
        </details>
      </div>
    </section>
  );
};

export default RssSubscribe;
