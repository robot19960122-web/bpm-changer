"use client";

import { useEffect, useState } from "react";

const preference = "optional-ga-v1";
type Choice = "allow" | "decline";
type GAWindow = Window & { dataLayer?: IArguments[]; gtag?: (...args: unknown[]) => void };

function blocked() {
  return navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

function start(id: string) {
  if (blocked() || document.querySelector("script[data-site-ga]")) return;
  const w = window as GAWindow;
  w.dataLayer ??= [];
  w.gtag ??= function () { w.dataLayer!.push(arguments); };
  w.gtag("consent", "default", {
    analytics_storage: "granted", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  });
  w.gtag("js", new Date());
  w.gtag("config", id, {
    cookie_expires: 90 * 86400, cookie_update: false, allow_google_signals: false,
    allow_ad_personalization_signals: false, page_location: location.origin + location.pathname,
    page_referrer: "", send_page_view: true,
  });
  const script = document.createElement("script");
  script.async = true;
  script.dataset.siteGa = id;
  script.referrerPolicy = "no-referrer";
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(script);
}

function stop(id: string) {
  Object.assign(window, { ["ga-disable-" + id]: true });
  for (const name of ["_ga", "_ga_" + id.slice(2)]) {
    for (const domain of ["", "; Domain=" + location.hostname]) {
      document.cookie = name + "=; Path=/; Max-Age=0; SameSite=Lax" + domain;
    }
  }
}

export function AnalyticsChoice({ id, host }: { id: string; host: string }) {
  const [show, setShow] = useState(false);
  const [choice, setChoice] = useState<Choice | null>(null);
  useEffect(() => {
    if (location.hostname !== host || blocked()) return;
    const settings = location.pathname.replace(/\/$/, "") === "/cookies";
    function sync() {
      let current: string | null = null;
      try { current = localStorage.getItem(preference); } catch { return; }
      const selected = current === "allow" || current === "decline" ? current : null;
      setChoice(selected);
      setShow(settings || !selected);
      if (selected === "allow") start(id);
      else if (selected === "decline") stop(id);
    }
    sync();
    function changed(e: StorageEvent) {
      if (e.key !== preference && e.key !== null) return;
      if (e.newValue !== "allow") stop(id);
      sync();
    }
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [host, id]);
  if (!show) return null;
  function select(next: Choice) {
    try { localStorage.setItem(preference, next); } catch { setShow(false); return; }
    setChoice(next);
    if (next === "decline") stop(id);
    else if (choice === "decline") { location.reload(); return; }
    else start(id);
    setShow(location.pathname.replace(/\/$/, "") === "/cookies");
  }
  return <aside aria-label="Analytics cookies" className="ga-choice">
    <span>{choice ? "Analytics cookies are " + (choice === "allow" ? "on." : "off.") : "Allow optional cookies to help us understand page visits?"} <a href="/cookies">Cookie settings</a></span>
    <div>
      <button type="button" disabled={choice==="decline"} onClick={()=>select("decline")}>Decline</button>
      <button type="button" disabled={choice==="allow"} onClick={()=>select("allow")}>Allow</button>
    </div>
  </aside>;
}
