// Server Component: no 'use client', no hooks, no GSAP.
// Renders to static HTML with zero JavaScript shipped to the browser.

import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from 'react';
import styles from './FooterWordmarkRise.module.css';

export type FooterSocialIcon = 'x' | 'instagram' | 'linkedin' | 'dribbble' | 'github';

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

export interface FooterSocial {
  label: string;
  href: string;
  icon: FooterSocialIcon;
}

export interface FooterWordmarkRiseProps extends ComponentPropsWithoutRef<'footer'> {
  brand?: string;
  logo?: ReactNode;
  description?: string;
  columns?: FooterColumn[];
  socials?: FooterSocial[];
  legal?: FooterLink[];
  copyright?: string;
}

const REPO = 'https://github.com/StaticMania/tween-ui';

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    heading: 'Components',
    links: [
      { label: 'All components', href: '/components' },
      { label: 'Icon Trail Button', href: '/component/icon-trail-button' },
      { label: 'Sliding Tabs', href: '/component/sliding-tabs' },
      { label: 'Number Counter', href: '/component/number-counter' },
    ],
  },
  {
    heading: 'Blocks',
    links: [
      { label: 'All blocks', href: '/components#blocks' },
      { label: 'Kinetic Type Ring', href: '/block/kinetic-type-ring' },
      { label: 'Pricing Plan Switch', href: '/block/pricing-plan-switch' },
      { label: 'Shutter Slider', href: '/block/shutter-slider' },
    ],
  },
  {
    heading: 'Community',
    links: [
      { label: 'GitHub', href: REPO },
      { label: 'Report an issue', href: `${REPO}/issues` },
    ],
  },
];

const DEFAULT_SOCIALS: FooterSocial[] = [{ label: 'GitHub', href: REPO, icon: 'github' }];

const DEFAULT_LEGAL: FooterLink[] = [
  { label: 'MIT License', href: `${REPO}/blob/main/LICENSE` },
  { label: 'Changelog', href: `${REPO}/blob/main/CHANGELOG.md` },
  { label: 'Contributing', href: `${REPO}/blob/main/CONTRIBUTING.md` },
];

const TWEEN_MARK = (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={styles.mark}>
    <rect width="24" height="24" rx="6" fill="#045f64" />
    <path
      d="M5 19 C 9.5 8.9, 5 5, 19 5"
      fill="none"
      stroke="#c6f56f"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="19" cy="5" r="1.8" fill="#c6f56f" />
  </svg>
);

const SOCIAL_PATHS: Record<FooterSocialIcon, ReactNode> = {
  x: (
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  ),
  instagram: (
    <>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </>
  ),
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  dribbble: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94" />
      <path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32" />
      <path d="M8.56 2.75c4.37 6 6 9.42 8 17.72" />
    </>
  ),
  github: (
    <>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </>
  ),
};

const cx = (...names: Array<string | false | null | undefined>) => names.filter(Boolean).join(' ');

const isExternal = (href: string) => /^https?:/.test(href);

const externalProps = (href: string) =>
  isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// Tiny reveal script (~400 bytes, no deps). Runs once, right after parse, as the
// footer's last child. Without it, the footer is fully visible. Static string only.
const REVEAL_SCRIPT =
  "(function(){var r=document.currentScript.parentElement;" +
  "if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;" +
  "r.setAttribute('data-fwr-js','');" +
  "var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.setAttribute('data-in','')}else{e.target.removeAttribute('data-in')}})},{rootMargin:'0px 0px -10% 0px'});" +
  "r.querySelectorAll('[data-reveal]').forEach(function(el){io.observe(el)})})();";

// Letter roll: pure CSS, the hover transform only exists on hover-capable devices.
const RollLabel = ({ label }: { label: string }) => (
  <>
    <span className={styles.srOnly}>{label}</span>
    <span aria-hidden="true" className={styles.roll}>
      {Array.from(label).map((char, index) => (
        <span
          key={index}
          className={styles.rollChar}
          style={{ '--i': index } as CSSProperties}
        >
          {char}
        </span>
      ))}
    </span>
  </>
);

const LinkGroup = ({ column }: { column: FooterColumn }) => {
  const headingId = `fwr-${slug(column.heading)}`;

  return (
    <div className={styles.group}>
      <p id={headingId} className={styles.groupHeading}>
        {column.heading}
      </p>
      <ul aria-labelledby={headingId} className={styles.groupList}>
        {column.links.map((link) => (
          <li key={`${link.label}-${link.href}`}>
            <a href={link.href} {...externalProps(link.href)} className={styles.link}>
              <RollLabel label={link.label} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default function FooterWordmarkRise({
  brand = 'Tween UI',
  logo = TWEEN_MARK,
  description = 'GSAP & CSS animated components for React. Copy the source, own the animation.',
  columns = DEFAULT_COLUMNS,
  socials = DEFAULT_SOCIALS,
  legal = DEFAULT_LEGAL,
  copyright,
  className,
  ...props
}: FooterWordmarkRiseProps) {
  const notice = copyright ?? `© ${new Date().getFullYear()} ${brand}`;

  return (
    <footer className={cx(styles.root, className)} {...props}>
      <div aria-hidden="true" className={styles.glow} data-reveal />

      <div className={styles.inner}>
        <div className={cx(styles.top, styles.rise)} data-reveal>
          <div className={styles.brandCol}>
            <a href="/" className={styles.brand}>
              {logo}
              <span className={styles.brandName}>{brand}</span>
            </a>
            <p className={styles.desc}>{description}</p>
            {socials.length > 0 ? (
              <ul aria-label="Social links" className={styles.socials}>
                {socials.map((social) => (
                  <li key={social.href}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${brand} on ${social.label}`}
                      className={styles.social}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={styles.socialIcon}
                      >
                        {SOCIAL_PATHS[social.icon]}
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav aria-label="Footer" className={styles.nav}>
            {columns.map((column) => (
              <LinkGroup key={column.heading} column={column} />
            ))}
          </nav>
        </div>

        <div className={styles.wordBox}>
          <p aria-hidden="true" className={styles.wordmark} data-reveal>
            {/*
              textLength stretches the word to exactly the box width in any font,
              so there is no JS measuring. Keep brand short; a very long brand
              makes the letter spacing tight.
            */}
            <svg className={styles.wordSvg} viewBox="0 0 1000 180" focusable="false">
              <defs>
                <linearGradient id="fwr-fade" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0.13" stopColor="#9fd4d6" stopOpacity="0" />
                  <stop offset="1" stopColor="#9fd4d6" stopOpacity="0.7" />
                </linearGradient>
                <linearGradient id="fwr-fade-m" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0.13" stopColor="#9fd4d6" stopOpacity="0.7" />
                  <stop offset="0.88" stopColor="#9fd4d6" stopOpacity="0" />
                </linearGradient>
              </defs>
              <text
                className={styles.wordText}
                x="0"
                y="150"
                textLength="1000"
                lengthAdjust="spacing"
              >
                {brand.toUpperCase()}
              </text>
            </svg>
          </p>
        </div>

        <div className={cx(styles.bottom, styles.riseLate)} data-reveal>
          <p className={styles.notice}>{notice}</p>
          <ul className={styles.legal}>
            {legal.map((link) => (
              <li key={`${link.label}-${link.href}`}>
                <a
                  href={link.href}
                  {...externalProps(link.href)}
                  className={styles.legalLink}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <script dangerouslySetInnerHTML={{ __html: REVEAL_SCRIPT }} />
    </footer>
  );
}
