// FlipCard, pure version: no client JavaScript, no GSAP, no hooks.
// Flips on tap or click (not on hover). A visually hidden checkbox holds the
// state, and the transparent label over the card toggles it, so touch, mouse
// and the keyboard (Space on the focused card) all work without a script.
// Server Component: no 'use client'.

import type { ComponentPropsWithoutRef, CSSProperties } from 'react';
import styles from './FlipCard.module.css';

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

// CSS delay slot for the stagger: the Nth element starts Nth steps after the flip.
const slot = (index: number) => ({ '--i': index }) as CSSProperties;

const Arrow = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export interface FlipCardProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  /** Card heading, shown on both faces. */
  title: string;
  /** Small eyebrow / index above the title, e.g. "(01)". */
  eyebrow?: string;
  /** Front-face supporting line under the title. */
  subtitle?: string;
  /** Back-face body text revealed on flip. */
  description?: string;
  /** Front-face image URL. */
  image?: string;
  /** Alt text for the image (defaults to the title). */
  imageAlt?: string;
  /** Bulleted points revealed on the back, staggered in. */
  features?: string[];
  /** CTA link on the back. Omit to hide the CTA. */
  href?: string;
  /** CTA label. */
  ctaText?: string;
  /** Start on the back face. Taps toggle it after that. */
  defaultFlipped?: boolean;
}

export default function FlipCard({
  title,
  eyebrow,
  subtitle,
  description,
  image,
  imageAlt,
  features = [],
  href,
  ctaText = 'Learn more',
  defaultFlipped = false,
  className,
  ...props
}: FlipCardProps) {
  // Stagger slots on the back: eyebrow 0, title 1, description 2, features 3…, CTA last.
  const firstFeature = 3;
  const ctaSlot = firstFeature + features.length;

  return (
    <div {...props} className={cx(styles.root, className)}>
      <label className={styles.hit}>
        <input
          type="checkbox"
          className={styles.toggle}
          defaultChecked={defaultFlipped}
          aria-label={`Show details: ${title}`}
        />
      </label>

      <div className={styles.card}>
        <div className={cx(styles.face, styles.front)}>
          <div className={styles.frontBody}>
            {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
            <h3 className={styles.title}>{title}</h3>
            {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
          </div>
          {image ? (
            <figure className={styles.figure}>
              <img src={image} alt={imageAlt ?? title} className={styles.image} />
            </figure>
          ) : null}
        </div>

        <div className={cx(styles.face, styles.back)}>
          <div className={styles.backBody}>
            <div className={styles.heading}>
              {eyebrow ? (
                <span className={cx(styles.eyebrow, styles.item)} style={slot(0)}>
                  {eyebrow}
                </span>
              ) : null}
              <h3 className={cx(styles.title, styles.item)} style={slot(1)}>
                {title}
              </h3>
              {description ? (
                <p className={cx(styles.subtitle, styles.item)} style={slot(2)}>
                  {description}
                </p>
              ) : null}
            </div>

            {features.length > 0 ? (
              <ul className={styles.list}>
                {features.map((feature, i) => (
                  <li
                    key={feature}
                    className={cx(styles.listItem, styles.item)}
                    style={slot(firstFeature + i)}
                  >
                    <Arrow className={styles.arrow} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>

      {href ? (
        // Outside the card and above the tap layer, so the link can be clicked.
        // It is shown only while the card is flipped.
        <a href={href} className={styles.cta} style={slot(ctaSlot)}>
          <span>{ctaText}</span>
          <Arrow className={styles.ctaArrow} />
        </a>
      ) : null}
    </div>
  );
}
