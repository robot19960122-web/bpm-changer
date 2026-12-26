import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import AccountPage from './AccountPage';
import FinderPage from './FinderPage';
import PricingPage from './PricingPage';
import HomePage from "./HomePage";
import AboutPage from "./AboutPage";
import ContactPage from "./ContactPage";
import CookiesPage from "./CookiesPage";
import PrivacyPage from "./PrivacyPage";
import TermsPage from "./TermsPage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/account": AccountPage,
  "/bpm-finder": FinderPage,
  "/pricing": PricingPage,
  "/about": AboutPage,
  "/contact": ContactPage,
  "/cookies": CookiesPage,
  "/privacy": PrivacyPage,
  "/terms": TermsPage,
};

