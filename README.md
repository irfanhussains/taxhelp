# taxhelp — Pakistani FBR Tax Filing Frontend Template

## Folder Structure (WordPress-Ready)
```text
taxhelp-theme/
├── index.html                  # Main responsive Bootstrap 5.3 template
├── README.md                   # Integration & WordPress migration guide
└── assets/
    ├── css/
    │   └── style.css           # Brand colors, Light/Dark mode variables, parallax & animations
    ├── js/
    │   └── app.js              # Theme switcher, parallax engine, PKR tax calculator & ATL checker
    └── images/
        ├── logo-light.svg      # Vector brand logo for Light Mode
        ├── logo-dark.svg       # Vector brand logo for Dark Mode
        ├── logo.png            # Transparent PNG raster logo
        └── logo-full.jpg       # Original high-res brand artwork
```

## Features Included
- **Bootstrap 5.3 Responsive Grid:** Mobile-first layout with sticky glassmorphism navigation.
- **Light / Dark Theme Switcher:** Toggle button in the navbar (`#themeToggleBtn`) persisting user preference via `localStorage` and respecting system color schemes.
- **Smooth Parallax & Scroll Animations:** Hardware-accelerated `requestAnimationFrame` parallax orbs/grids (`data-parallax-speed`) and `IntersectionObserver` reveal transitions.
- **Live Pakistani Tax Estimator:** Real-time calculation for Salaried (Form 181), PSEB IT Exporters (0.25%), Non-PSEB Freelancers (1%), and Business/AOP slabs.
- **FBR ATL Status Verifier & Multi-Step Filing Wizard:** Interactive CNIC formatting, ATL status lookup, and modal onboarding wizard.

## Converting to WordPress Later
1. Split `index.html` into `header.php` (everything up to `<main>`), `front-page.php` (`<main>` content), and `footer.php` (`<footer>`, modal, and scripts).
2. Enqueue Bootstrap 5, `assets/css/style.css`, and `assets/js/app.js` in `functions.php` using `wp_enqueue_style()` and `wp_enqueue_script()`.
3. Replace static asset paths with `<?php echo esc_url( get_template_directory_uri() ); ?>/assets/...`.
