# STYLE.md

# Product Design Philosophy

Tradie Quote AI should feel like:

* Linear
* Raycast
* Stripe Dashboard
* Notion Mobile

The product must look premium, modern, and trustworthy.

Users should feel:

* Professional
* Organized
* Efficient

Never feel:

* Cheap
* Cluttered
* Corporate
* Old-fashioned

---

# Design Principles

## Simplicity First

Every screen should answer:

"What is the one thing the user needs to do here?"

Remove everything else.

---

## Speed First

A tradie is often:

* Standing outside a property
* In a van
* Wearing gloves
* Busy

The interface must be usable in under 3 seconds.

---

## One Primary Action

Every screen gets:

* One primary CTA

Example:

Create Quote Screen

Primary:
Generate Quote

Secondary:
Save Draft

Nothing else.

---

# Visual Style

## Layout

Use:

* Large spacing
* Clean alignment
* Generous padding

Spacing scale:

* 4
* 8
* 12
* 16
* 24
* 32

Never random spacing values.

---

## Cards

All major content should live inside cards.

Cards should have:

* Rounded corners
* Subtle borders
* Soft shadows

Avoid heavy shadows.

---

## Border Radius

Small Components:
8px

Cards:
16px

Modals:
20px

Bottom Sheets:
24px

---

# Color System

## Light Mode

Background:
#FAFAFA

Surface:
#FFFFFF

Primary:
#2563EB

Success:
#16A34A

Warning:
#F59E0B

Danger:
#DC2626

Text Primary:
#111827

Text Secondary:
#6B7280

Border:
#E5E7EB

---

## Dark Mode

Background:
#0F172A

Surface:
#111827

Primary:
#3B82F6

Text Primary:
#F9FAFB

Text Secondary:
#94A3B8

Border:
#1F2937

---

# Typography

Font:
Inter

Fallback:
System

---

## Heading

Weight:
700

Size:
24-32

---

## Section Title

Weight:
600

Size:
18-20

---

## Body

Weight:
400

Size:
14-16

---

## Caption

Weight:
500

Size:
12

Color:
Secondary Text

---

# Components

## Buttons

Primary Button:

* Full width
* 52px height
* Rounded corners
* Strong contrast

Avoid:

* Tiny buttons
* Multiple button colors

---

## Inputs

Style:

* Clean border
* No gradients
* No heavy outlines

Focus State:

* Primary blue border

---

## Status Pills

Pending:
Amber

In Progress:
Blue

Completed:
Green

---

# Animations

Animations should be subtle.

Allowed:

* Fade
* Slide
* Scale

Duration:
150ms - 250ms

Avoid:

* Bouncing
* Spinning
* Fancy transitions

---

# Icons

Use:

* Lucide Icons

Style:

* Outline only

Avoid:

* Filled icons
* Mixed icon packs

---

# Dashboard Design

Show only:

* Active Quotes
* Draft Quotes
* Completed Quotes

Large numbers.

Minimal distractions.

---

# Quote Creation Screen

Single-column layout.

Progressive disclosure.

Don't show everything at once.

---

# Premium Feel Checklist

Before shipping any screen ask:

1. Would this look normal in Linear?
2. Would Stripe ship this?
3. Is there unnecessary UI?
4. Can the screen be simplified further?

If yes, simplify.

---

# Design Goal

The app should look expensive even if the user pays $9.99/month.

The experience should communicate:

Fast.
Modern.
Professional.
Reliable.

