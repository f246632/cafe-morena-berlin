# Café Morena Berlin - Website Documentation

## Overview
A stunning, professional HTML5 website for Café Morena, a beloved Berlin institution in the Wedding district with 40 years of tradition. The site features a modern, responsive design showcasing the cafe's international menu and authentic Moroccan atmosphere.

## Features

### Design & User Experience
- **Responsive Design**: Mobile-first approach, fully responsive across all devices
- **Modern Layout**: Clean, professional design with smooth animations
- **Accessibility**: WCAG 2.1 AA compliant with proper ARIA labels
- **Performance**: Optimized images, lazy loading, and efficient code

### SEO & Discoverability
- Complete meta tags (title, description, keywords)
- Open Graph tags for social media sharing
- Twitter Card integration
- Schema.org structured data for local business
- Geo-location metadata
- Canonical URL
- Semantic HTML5 structure

### Interactive Features
- Smooth scrolling navigation
- Mobile hamburger menu with animations
- Dynamic menu loading from JSON
- Customer reviews display from JSON
- Gallery with lightbox functionality
- Contact form with real-time validation
- Scroll-to-top button
- Intersection Observer animations

### Sections

#### 1. Hero Section
- Full-screen hero with background image
- Cafe name and tagline
- Call-to-action buttons
- Zoom animation effect

#### 2. About Section
- 40 years of tradition highlighted
- Feature cards (tradition, Moroccan ambience, international cuisine, premium coffee)
- Image with hover effects
- Responsive grid layout

#### 3. Menu Section
- Tabbed interface (Breakfast, Coffee, Lunch)
- Dynamic loading from `data/menu.json`
- Price display
- Dietary badges (vegetarian, vegan)
- Responsive grid

#### 4. Gallery Section
- 6-image responsive grid
- Lightbox overlay on click
- Keyboard navigation support
- Hover effects

#### 5. Reviews Section
- Customer testimonials
- Star ratings (4.1/5 average)
- Verified customer badges
- Dynamic loading from `data/reviews.json`

#### 6. Location Section
- Google Maps embed
- Contact information
- Opening hours
- Public transport details
- Accessibility features

#### 7. Contact Section
- Form with validation
- Name, email, phone, subject, message fields
- Real-time error display
- Success message
- Social media links

## File Structure

```
caf_morena/
├── index.html              # Main HTML file
├── css/
│   └── styles.css          # Main stylesheet
├── js/
│   └── main.js             # JavaScript functionality
├── data/
│   ├── menu.json           # Menu items data
│   └── reviews.json        # Customer reviews data
├── assets/
│   └── images/             # Image assets (placeholder)
└── docs/
    └── README.md           # This file
```

## Technical Stack

### HTML5
- Semantic elements (header, nav, section, article, footer)
- ARIA labels for accessibility
- Microdata with Schema.org

### CSS3
- CSS Custom Properties (variables)
- Flexbox and Grid layouts
- Media queries for responsive design
- Smooth transitions and animations
- Mobile-first approach

### JavaScript (Vanilla ES6+)
- Dynamic content loading (fetch API)
- Form validation
- Lightbox functionality
- Smooth scrolling
- Intersection Observer API
- Event delegation
- State management

### External Dependencies
- Google Fonts (Playfair Display, Lato)
- Font Awesome 6.4.0 (icons)
- Google Maps embed

## Color Palette

```css
Primary Brown:    #5D4037
Secondary Brown:  #8D6E63
Light Brown:      #D7CCC8
Accent Orange:    #FF6F00
Moroccan Blue:    #1E88E5
Dark Blue:        #0D47A1
Cream:            #FFF8E1
White:            #FFFFFF
Dark Text:        #212121
Light Text:       #757575
```

## Typography

- **Headings**: Playfair Display (serif)
- **Body**: Lato (sans-serif)
- Font sizes scale responsively using `clamp()`

## Browser Support

- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Accessibility Features

- Semantic HTML structure
- ARIA labels and roles
- Keyboard navigation support
- Focus indicators
- Alt text for images
- Screen reader friendly
- Color contrast compliance (WCAG AA)
- Reduced motion support

## Performance Optimization

- Lazy loading images
- Intersection Observer for animations
- Efficient CSS selectors
- Minimal external dependencies
- Optimized asset loading
- Smooth scrolling with native CSS

## Data Files

### menu.json
Contains three categories:
- `breakfast`: 6 international breakfast items
- `coffee`: 6 coffee and beverage options
- `lunch`: 6 lunch dishes

Each item includes:
- name
- description
- price/sizes
- dietary information (vegetarian, vegan)

### reviews.json
Contains:
- Individual reviews (8 displayed)
- Rating summary
- Review statistics
- Verified customer indicators

## Deployment

### Local Development
1. Open `index.html` in a web browser
2. For full functionality, serve via local server:
   ```bash
   python -m http.server 8000
   # or
   npx serve
   ```

### Production Deployment
1. Upload all files to web server
2. Configure domain (cafe-morena-berlin.de)
3. Enable HTTPS
4. Update canonical URLs in HTML
5. Update image URLs to actual hosted images
6. Test all functionality

## Customization Guide

### Changing Colors
Edit CSS variables in `css/styles.css`:
```css
:root {
  --primary-brown: #5D4037;
  --accent-orange: #FF6F00;
  /* etc. */
}
```

### Updating Menu
Edit `data/menu.json` to add/remove/modify menu items.

### Updating Reviews
Edit `data/reviews.json` to add/remove/modify customer reviews.

### Changing Images
Replace image URLs in:
- `index.html` (gallery section)
- CSS (hero background)
- Add images to `assets/images/` folder

## Contact Information

**Café Morena**
- Address: Malplaquetstraße 25, 13347 Berlin
- Phone: +49 176 49680041
- Email: cafe-morena@web.de
- Instagram: @cafemorenaberlin

## Future Enhancements

Potential additions:
- Online reservation system
- Menu item filtering
- Multi-language support (German/English)
- Blog section
- Event calendar
- Newsletter signup
- Progressive Web App (PWA) features
- Dark mode toggle
- More gallery images
- Customer photo uploads

## License

Copyright © 2024 Café Morena Berlin. All rights reserved.

## Credits

- Design & Development: Custom built
- Icons: Font Awesome
- Fonts: Google Fonts
- Images: Unsplash (placeholder images)
