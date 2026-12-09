'use client';

import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion, Variants } from 'framer-motion';

// Luxury cubic-bezier easing curve for smooth exponential deceleration
export const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface RevealOnScrollProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  yOffset?: number;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'span' | 'header' | 'footer';
  viewportMargin?: string;
  threshold?: number;
  once?: boolean;
  ready?: boolean;
}

export const RevealOnScroll: React.FC<RevealOnScrollProps> = ({
  children,
  delay = 0,
  duration = 0.75,
  yOffset = 24,
  className = '',
  as = 'div',
  viewportMargin = '-10% 0px',
  threshold = 0.15,
  once = true,
  ready = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(ref, {
    // Cast margin for framer-motion compatibility
    margin: viewportMargin as any,
    amount: threshold,
    once,
  });

  const Component = motion[as] as any;
  const shouldAnimate = ready && isInView;

  return (
    <Component
      ref={ref}
      className={className}
      initial={
        shouldReduceMotion
          ? { opacity: 0 }
          : { opacity: 0, y: yOffset }
      }
      animate={
        shouldAnimate
          ? shouldReduceMotion
            ? { opacity: 1 }
            : { opacity: 1, y: 0 }
          : undefined
      }
      transition={{
        duration,
        delay,
        ease: LUXURY_EASE,
      }}
      style={{
        willChange: 'opacity, transform',
      }}
    >
      {children}
    </Component>
  );
};

export interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
  viewportMargin?: string;
  threshold?: number;
  once?: boolean;
  as?: 'div' | 'section' | 'ul' | 'ol';
}

export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  className = '',
  staggerDelay = 0.1,
  delayChildren = 0,
  viewportMargin = '-10% 0px',
  threshold = 0.15,
  once = true,
  as = 'div',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(ref, {
    margin: viewportMargin as any,
    amount: threshold,
    once,
  });

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : staggerDelay,
        delayChildren,
      },
    },
  };

  const Component = motion[as] as any;

  return (
    <Component
      ref={ref}
      className={className}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
    >
      {children}
    </Component>
  );
};

export interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
  duration?: number;
  yOffset?: number;
  as?: 'div' | 'li' | 'article';
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
  duration = 0.75,
  yOffset = 24,
  as = 'div',
}) => {
  const shouldReduceMotion = useReducedMotion();

  const itemVariants: Variants = {
    hidden: shouldReduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: yOffset },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration,
        ease: LUXURY_EASE,
      },
    },
  };

  const Component = motion[as] as any;

  return (
    <Component
      className={className}
      variants={itemVariants}
      style={{ willChange: 'opacity, transform' }}
    >
      {children}
    </Component>
  );
};

export const FadeInSection = RevealOnScroll;

export default RevealOnScroll;
