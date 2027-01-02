import { NextUIProvider } from '@nextui-org/react';
import type { AppProps } from 'next/app'
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import '../styles/globals.css';
import { lightTheme, darkTheme } from '../src/theme';
import { useEffect } from 'react';
import Router from 'next/router';
import { initializeAnalytics, trackPageView, trackInteraction, trackContactCopy, trackSectionView, trackScrollDepth } from '../src/analytics';

function MyApp({ Component, pageProps }: AppProps) {
       useEffect(() => {
               initializeAnalytics();
               trackPageView(window.location.pathname);

               const onRouteChange = (url: string) => {
                       const path = url.split(/[?#]/, 1)[0] || '/';
                       trackPageView(path);
                       scrollDepths.clear();
                       seenSections.clear();
                       observeSections();
               };
               const onClick = (event: MouseEvent) => {
                       const target = event.target;
                       if (!(target instanceof HTMLElement)) return;
                       const element = target.closest('a, button, [role="button"]');
                       if (!element || element.closest('input, textarea, select, [contenteditable="true"]')) return;
                       trackInteraction(element as HTMLElement);
               };
               const onCopy = () => {
                       trackContactCopy(window.getSelection()?.toString() || '');
               };

               Router.events.on('routeChangeComplete', onRouteChange);
               document.addEventListener('click', onClick, true);
               document.addEventListener('copy', onCopy, true);

               const seenSections = new Set<string>();
               const scrollDepths = new Set<number>();
               const onScroll = () => {
                       const scrollable = document.documentElement.scrollHeight - window.innerHeight;
                       if (scrollable <= 0) return;
                       const depth = Math.round((window.scrollY / scrollable) * 100);
                       for (const threshold of [25, 50, 75, 90, 100]) {
                               if (depth >= threshold && !scrollDepths.has(threshold)) {
                                       scrollDepths.add(threshold);
                                       trackScrollDepth(threshold);
                               }
                       }
               };
               let scrollTimer: number | undefined;
               const onScrollThrottled = () => {
                       if (scrollTimer !== undefined) return;
                       scrollTimer = window.setTimeout(() => {
                               scrollTimer = undefined;
                               onScroll();
                       }, 250);
               };
               const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((entries) => {
                       for (const entry of entries) {
                               if (!entry.isIntersecting) continue;
                               const section = entry.target as HTMLElement;
                               const id = section.id;
                               if (!id || seenSections.has(id)) continue;
                               seenSections.add(id);
                               trackSectionView(id);
                       }
               }, { threshold: 0.35 });
               const observeSections = () => {
                       observer?.disconnect();
                       document.querySelectorAll<HTMLElement>('header[id], section[id], [data-analytics-section]').forEach((section) => observer?.observe(section));
               };
               observeSections();
               window.addEventListener('scroll', onScrollThrottled, { passive: true });

               return () => {
                       Router.events.off('routeChangeComplete', onRouteChange);
                       document.removeEventListener('click', onClick, true);
                       document.removeEventListener('copy', onCopy, true);
                       window.removeEventListener('scroll', onScrollThrottled);
                       if (scrollTimer !== undefined) window.clearTimeout(scrollTimer);
                       observer?.disconnect();
               };
       }, []);

       return (
	       <NextThemesProvider
		       defaultTheme="system"
		       attribute="class"
		       value={{
			       light: lightTheme.className,
			       dark: darkTheme.className
		       }}
	       >
		       <NextUIProvider>
			       <Component
				       {...pageProps}
			       />
		       </NextUIProvider>
	       </NextThemesProvider>
       );
}

export default MyApp;
