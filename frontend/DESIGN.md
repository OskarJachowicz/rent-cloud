---
name: RentCloud
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#424754'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#727785'
  outline-variant: '#c2c6d6'
  surface-tint: '#005ac2'
  primary: '#0058be'
  on-primary: '#ffffff'
  primary-container: '#2170e4'
  on-primary-container: '#fefcff'
  inverse-primary: '#adc6ff'
  secondary: '#545f73'
  on-secondary: '#ffffff'
  secondary-container: '#d5e0f8'
  on-secondary-container: '#586377'
  tertiary: '#595c5e'
  on-tertiary: '#ffffff'
  tertiary-container: '#727577'
  on-tertiary-container: '#fbfdff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#d8e3fb'
  secondary-fixed-dim: '#bcc7de'
  on-secondary-fixed: '#111c2d'
  on-secondary-fixed-variant: '#3c475a'
  tertiary-fixed: '#e0e3e5'
  tertiary-fixed-dim: '#c4c7c9'
  on-tertiary-fixed: '#191c1e'
  on-tertiary-fixed-variant: '#444749'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 16px
  max-width: 1280px
---

## Brand & Style

The brand personality for RentCloud is centered on **Elevated Hospitality**. It balances the efficiency of a high-end property management tool with the welcoming nature of a luxury concierge. The target audience includes property owners and travelers who value precision, reliability, and modern aesthetics.

This design system utilizes a **Minimalist Corporate** style. It prioritizes clarity and high-quality whitespace to reduce cognitive load during complex tasks. The interface should feel expensive yet accessible, utilizing a restrained color palette and precise typography to evoke a sense of calm authority and professional warmth.

## Colors

The color palette is led by a fresh, professional **Light Blue (#3b82f6)**, serving as the primary driver for interaction and brand recognition. This is supported by a deep **Slate Secondary (#1e293b)** which provides the necessary weight and contrast for navigation and high-level hierarchy.

The background system relies on a tiered neutral palette. Pure white is reserved for high-elevation components like cards, while the Tertiary light gray is used for page backgrounds to provide a soft, "hospitality-grade" canvas that prevents screen glare.

## Typography

The design system exclusively uses **Inter** to achieve a systematic, utilitarian, yet modern feel. The typography follows a strict hierarchical structure to ensure legibility in data-heavy property management screens.

Headlines use tighter letter spacing and heavier weights to create impact and professional grounding. Body copy is optimized for readability with generous line heights. Labels are intentionally distinct, using medium weights and slight tracking adjustments to differentiate them from standard body text.

## Layout & Spacing

The layout is built on a **12-column fixed grid** for desktop, ensuring that content feels contained and curated. On mobile, the system transitions to a fluid single-column layout with 16px side margins.

A strict **8px spacing scale** governs all internal padding and margins, creating a rhythmic and predictable flow. Content is grouped into logical modules, with generous vertical spacing (typically 48px to 64px) between major sections to maintain the high-end "hospitality" feel and prevent the interface from feeling cluttered or "cheap."

## Elevation & Depth

Depth in this design system is achieved through **Tonal Layering** supplemented by **Ambient Shadows**. Instead of heavy, dark shadows, we use high-diffusion, low-opacity shadows with a subtle tint of the primary blue to create a sense of light and air.

- **Level 0 (Base):** Used for background surfaces. No shadow.
- **Level 1 (Cards/Inputs):** Used for standard interactive containers. Subtle 4px blur shadow.
- **Level 2 (Modals/Dropdowns):** Used for floating elements. 12px blur shadow with a 5% opacity blue tint to emphasize the "Cloud" aspect of the brand.

## Shapes

The shape language for the design system is defined as **Rounded**, utilizing an 8px base radius for standard components. This specific level of roundedness (0.5rem) strikes a balance between professional geometry and approachable warmth.

- **Standard (8px):** Applied to buttons, input fields, and small cards.
- **Large (16px):** Applied to property image containers and major content sections.
- **X-Large (24px):** Used for promotional banners or featured property spotlights.

## Components

### Buttons
Primary buttons use the Light Blue (#3b82f6) with white text. Secondary buttons use a subtle slate-gray outline or a ghost-style appearance to maintain hierarchy. Buttons always feature the 8px corner radius and a medium font weight.

### Input Fields
Inputs are designed with high-contrast borders (Slate-200) that transition to the Primary Blue on focus. Clear labels sit above the field, and placeholder text is rendered in a soft neutral gray.

### Property Cards
Cards are the cornerstone of the RentCloud experience. They utilize a white background, the Level 1 shadow, and 16px corner radius for image containers. Information is strictly categorized: price is highlighted in bold, while secondary details (location, amenities) use the Label-MD style.

### Navigation
The navigation system is clean and persistent, using a white background with a subtle bottom border. Active states are indicated by a 2px blue underline or a weighted primary-color text shift.

### Search & Filters
The search interface mimics a "Concierge Desk"—highly visible, centralized, and utilizing Level 2 elevation to appear "ready for use" above the background content.