# 🧋 BOBA ROYAL - Quick Reference Guide

## Quick Navigation

### Main Entry Points
- **`index.html`** - Main homepage entry point
- **`src/pages/home.html`** - Full homepage template
- **`src/pages/shop.html`** - Product listing page
- **`src/pages/checkout.html`** - Checkout flow

### Key Files by Purpose

#### Styling & Design Tokens
- **`src/styles/variables.css`** - All CSS custom properties, colors, fonts, spacing
- **Tailwind CSS** - Via CDN for utility classes

#### Utilities
- **`src/utils/constants.js`** - Application constants (colors, categories, messages)
- **`src/utils/helpers.js`** - Helper functions (format, validate, storage)

#### Components
- **`src/components/navbar.html`** - Main navigation (reusable)
- **`src/components/footer.html`** - Global footer (reusable)
- **`src/components/product-card.html`** - Product display card (reusable)
- **`src/components/button.html`** - Flexible button component (reusable)

---

## 🎨 Design System Quick Reference

### Colors
```css
Primary: #ee2b6c (Pink)
Primary Alt: #ec9213 (Orange)
Success: #4CAF50
Warning: #F59E0B
Danger: #ef4444
```

### Typography
- **Display Font**: Plus Jakarta Sans
- **Body Font**: Noto Sans
- **Sizes**: XS (0.75rem) → 4XL (2.25rem)
- **Weights**: 400, 500, 600, 700, 800

### Spacing
- `xs: 0.25rem` | `sm: 0.5rem` | `md: 1rem` | `lg: 1.5rem` | `xl: 2rem`

---

## 💻 Common Code Patterns

### Using CSS Variables
```html
<!-- Access design tokens in any HTML/CSS -->
<div style="background-color: var(--color-primary); color: var(--color-text-white);">
  Uses primary color
</div>
```

### Component Template
```html
<template id="component-name">
  <div class="component">
    <span data-content>Default content</span>
  </div>
</template>

<script>
class ComponentName {
  constructor() {
    this.template = document.querySelector('#component-name');
    this.element = this.template.content.cloneNode(true);
  }
}
</script>
```

### Using Utilities
```javascript
import { formatPrice, storage, COLORS } from './utils/helpers.js';
import { PRODUCT_CATEGORIES } from './utils/constants.js';

// Format a price
console.log(formatPrice(29.99)); // $29.99

// Store data
storage.setItem('user', { name: 'John' });

// Retrieve data
const user = storage.getItem('user');
```

### Dark Mode Support
```html
<!-- Light mode class -->
<div class="bg-white text-black">Light only</div>

<!-- Light/Dark mode -->
<div class="bg-white dark:bg-surface-dark text-black dark:text-white">
  Adapts to theme
</div>

<!-- Accessing in CSS -->
<style>
  .element {
    color: var(--color-text-primary);
  }
  
  [class~="dark"] .element {
    color: var(--color-text-white);
  }
</style>
```

---

## 🔧 Common Tasks

### Add a New Component

1. Create file: `src/components/my-component.html`
2. Add template with unique ID
3. Create JavaScript class
4. Add to `README.md` documentation

```html
<!-- src/components/my-component.html -->
<template id="my-component">
  <div class="my-component">
    <!-- markup here -->
  </div>
</template>

<script>
class MyComponent {
  constructor(options = {}) {
    this.options = options;
    this.template = document.querySelector('#my-component');
  }
  
  render(container) {
    const element = this.template.content.cloneNode(true);
    container.appendChild(element);
  }
}
</script>
```

### Add a New Page

1. Create file: `src/pages/my-page.html`
2. Include Tailwind config and variables.css
3. Include navbar and footer
4. Add links in navigation

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Page</title>
  <link href="../styles/variables.css" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com?plugins=forms"></script>
  <!-- tailwind config -->
</head>
<body>
  <!-- navbar -->
  <!-- content -->
  <!-- footer -->
</body>
</html>
```

### Add a New Constant

Edit `src/utils/constants.js`:
```javascript
export const MY_CONSTANT = {
  VALUE_1: 'something',
  VALUE_2: 'something else',
};
```

Use it:
```javascript
import { MY_CONSTANT } from './utils/constants.js';
console.log(MY_CONSTANT.VALUE_1);
```

### Add a New Helper Function

Edit `src/utils/helpers.js`:
```javascript
/**
 * Description of what function does
 * @param {type} param - Parameter description
 * @returns {type} Return description
 */
export function myHelper(param) {
  // implementation
  return result;
}
```

---

## 📋 Checklist for New Features

- [ ] Choose appropriate location (component, page, utility)
- [ ] Follow naming conventions (kebab-case for files, camelCase for JS)
- [ ] Add JSDoc comments
- [ ] Support dark mode (use `dark:` classes)
- [ ] Test responsive design
- [ ] Update README.md if public API
- [ ] Use CSS variables for colors/spacing
- [ ] No duplicate styles
- [ ] Add to navigation/links if applicable

---

## 🚀 Performance Tips

### Optimize CSS
- Use Tailwind's built-in utilities (don't write custom CSS)
- Leverage CSS custom properties for theming
- Use CSS Grid/Flexbox instead of floats

### Optimize JavaScript
- Use `debounce()` for frequent events (scroll, resize, input)
- Use `throttle()` for performance-critical operations
- Cache DOM queries
- Use event delegation for dynamic content

### Optimize Images
- Use modern formats (WebP with fallbacks)
- Specify image dimensions
- Use background-image for decorative images
- Consider lazy loading

---

## 🐛 Common Issues & Fixes

### Styling not appearing
1. Check if Tailwind is loaded (browser console)
2. Verify CSS variable names match `variables.css`
3. Ensure `dark:` prefix is used correctly
4. Check specificity conflicts

### Components not showing
1. Verify template ID is correct
2. Check console for JavaScript errors
3. Ensure template HTML is valid
4. Test in different browsers

### Layout breaking on mobile
1. Use Tailwind responsive prefixes: `sm:`, `md:`, `lg:`, `xl:`
2. Test with device emulation tools
3. Ensure flexbox/grid is used
4. Check max-width constraints

---

## 📚 Resources

- **Tailwind CSS**: https://tailwindcss.com
- **CSS Custom Properties**: https://developer.mozilla.org/en-US/docs/Web/CSS/--*
- **Material Symbols**: https://fonts.google.com/icons
- **Web Standards**: https://developer.mozilla.org

---

## 🎯 Development Workflow

1. **Create** - Add new file in appropriate directory
2. **Style** - Use Tailwind classes and CSS variables
3. **Organize** - Keep related files together
4. **Document** - Add comments and JSDoc
5. **Test** - Check responsiveness and dark mode
6. **Update** - Modify README if needed
7. **Commit** - Push changes to version control

---

**Tip**: Use VS Code with extensions like Tailwind CSS IntelliSense and Prettier for better development experience!
