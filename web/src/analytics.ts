export const GA_MEASUREMENT_ID = "G-8V8BWLXJ19";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

const ATTRIBUTION_PARAMS = [
  "utm_id",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_source_platform",
  "utm_creative_format",
  "utm_marketing_tactic",
  "utm_content",
  "gclid",
  "dclid",
  "gbraid",
  "wbraid",
];

function pageLocation(path = window.location.pathname) {
  const location = new URL(path, window.location.origin);
  const currentParams = new URLSearchParams(window.location.search);
  for (const key of ATTRIBUTION_PARAMS) {
    const value = currentParams.get(key);
    if (!value) continue;
    if (/[/\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(value)) continue;
    if (/\+?\d[\d\s().-]{7,}\d/.test(value)) continue;
    location.searchParams.set(key, value.slice(0, 200));
  }
  return location.toString();
}

function pageReferrer() {
  if (!document.referrer) return "";
  try {
    return new URL(document.referrer).origin;
  } catch {
    return "";
  }
}

export function initializeAnalytics() {
  if (typeof window === "undefined") return;

  const analyticsWindow = window as AnalyticsWindow;
  analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
  analyticsWindow.gtag = analyticsWindow.gtag || function gtag(...args: unknown[]) {
    analyticsWindow.dataLayer?.push(args);
  };

  if (!document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}"]`)) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }

  analyticsWindow.gtag("js", new Date());
  analyticsWindow.gtag("config", GA_MEASUREMENT_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: pageLocation(),
    page_referrer: pageReferrer(),
  });
}

export function trackPageView(path: string) {
  const analyticsWindow = window as AnalyticsWindow;
  analyticsWindow.gtag?.("event", "page_view", {
    page_title: document.title,
    page_location: pageLocation(path),
    page_referrer: pageReferrer(),
    page_path: path,
  });
}

function safeLabel(value: string) {
  return value
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, "[email]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "[phone]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

type CustomEventValue = string | number | boolean;

export function trackCustomEvent(eventName: string, parameters: Record<string, CustomEventValue> = {}) {
  if (!/^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(eventName) || /^(ga|google|firebase)_/i.test(eventName)) return;

  const safeParameters: Record<string, CustomEventValue> = {};
  for (const [key, value] of Object.entries(parameters)) {
    if (!/^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(key)) continue;
    if (["page_location", "page_referrer", "page_path", "page_title"].includes(key)) continue;
    if (typeof value === "string") {
      const sanitized = safeLabel(value);
      if (!sanitized || sanitized.includes("[email]") || sanitized.includes("[phone]")) continue;
      safeParameters[key] = sanitized;
    } else if (typeof value === "number" && Number.isFinite(value)) {
      safeParameters[key] = value;
    } else if (typeof value === "boolean") {
      safeParameters[key] = value;
    }
  }

  (window as AnalyticsWindow).gtag?.("event", eventName, {
    ...safeParameters,
    page_location: pageLocation(),
    page_referrer: pageReferrer(),
    page_path: window.location.pathname,
  });
}

export function trackInteraction(element: HTMLElement) {
  const analyticsWindow = window as AnalyticsWindow;
  const link = element.closest("a");
  const action = element.getAttribute("data-analytics-event") ||
    safeLabel(element.getAttribute("aria-label") || element.textContent || "");
  if (!action) return;

  const params: Record<string, string> = {
    action,
    element_type: link ? "link" : element.tagName.toLowerCase(),
    page_location: pageLocation(),
    page_referrer: pageReferrer(),
    page_path: window.location.pathname,
  };
  let eventName = link ? "cta_click" : "ui_click";

  if (link?.href) {
    if (link.href.startsWith("mailto:")) {
      params.destination = "email";
      params.interaction_type = "contact";
    }
    else if (link.href.startsWith("tel:")) {
      params.destination = "phone";
      params.interaction_type = "contact";
    }
    else {
      try {
        const destination = new URL(link.href, window.location.href);
        const internal = destination.origin === window.location.origin;
        params.destination = internal ? destination.pathname : destination.hostname;
        params.interaction_type = internal ? "internal_link" : "outbound_link";
        if (internal && destination.pathname === "/feed.xml") {
          eventName = "rss_feed_click";
          params.feed_name = "portfolio_blog";
        }
        if (/\.pdf$/i.test(destination.pathname)) {
          eventName = "file_download";
          params.file_name = destination.pathname.split("/").pop() || "document.pdf";
          params.file_extension = "pdf";
        }
      } catch {
        // Ignore malformed destinations rather than sending their raw value.
      }
    }
  }

  analyticsWindow.gtag?.("event", eventName, params);
}

export function trackContactCopy(copiedText: string) {
  const text = copiedText.trim();
  const contactType = /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(text)
    ? "email"
    : /\+?\d[\d\s().-]{7,}\d/.test(text)
      ? "phone"
      : null;
  if (!contactType) return;

  (window as AnalyticsWindow).gtag?.("event", "contact_copy", {
    contact_type: contactType,
    page_location: pageLocation(),
    page_referrer: pageReferrer(),
    page_path: window.location.pathname,
  });
}

export function trackSectionView(sectionId: string) {
  (window as AnalyticsWindow).gtag?.("event", "section_view", {
    section_id: sectionId.slice(0, 80),
    page_location: pageLocation(),
    page_referrer: pageReferrer(),
    page_path: window.location.pathname,
  });
}

export function trackScrollDepth(percent: number) {
  (window as AnalyticsWindow).gtag?.("event", "scroll_depth", {
    percent_scrolled: percent,
    page_location: pageLocation(),
    page_referrer: pageReferrer(),
    page_path: window.location.pathname,
  });
}
