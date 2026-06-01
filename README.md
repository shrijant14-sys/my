# Tamra Metal Works — Corporate Website

A fully responsive, heritage-inspired corporate website for **Tamra Metal Works**, specializing in traditional Newari handcrafted metal works.

## Pages

| Page | File | Description |
|------|------|-------------|
| Home | `index.html` | Hero slider, heritage, services, gallery |
| About | `about.html` | Founder message, timeline, process, projects |
| Products | `products.html` | Filterable catalogue with detail modal |
| Contact | `contact.html` | Contact info, form, Google Maps |

## Project Structure

```
tamra-metal-works/
├── index.html
├── about.html
├── products.html
├── contact.html
├── css/
│   ├── variables.css    # Design tokens
│   ├── base.css         # Reset & typography
│   ├── components.css   # Buttons, forms, lightbox
│   ├── layout.css       # Nav & footer
│   └── pages/           # Page-specific styles
├── js/
│   ├── main.js          # Nav, scroll reveal, newsletter
│   ├── slider.js        # Hero slider
│   ├── lightbox.js      # Gallery lightbox
│   ├── products.js      # Product filters & modal
│   └── contact.js       # Form validation
└── README.md
```

## Getting Started

Open `index.html` in a browser, or serve locally:

```bash
# Python
python -m http.server 8080

# Node (npx)
npx serve .

# Node backend + admin panel
node server.js
```

Then visit `http://localhost:8080`

## Next.js migration

A Next.js version of this site has been scaffolded in the workspace root. After installing Node and dependencies, run:

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Sanity Studio

A Sanity admin studio is available in `studio/`. To run it locally:

```bash
cd studio
npm install
npm run dev
```

Then open `http://localhost:3333`.

For admin product management with backend storage:

- Website: `http://localhost:5500` (or your `PORT`)
- Admin panel: `http://localhost:5500/admin.html`

## Customization

- Replace Unsplash placeholder images with your own product/workshop photos
- Update contact details in all HTML files and the Google Maps embed in `contact.html`
- Add your founder photo in `about.html` (replace the placeholder div)
- Update social media links in footer sections

## Features

- Fixed glassmorphism navigation with mobile hamburger menu
- Cinematic hero image slider (3 slides, autoplay)
- Scroll reveal animations with reduced-motion support
- Masonry-style gallery with lightbox
- Animated product category filters
- Product detail modal
- Contact form with client-side validation
- SEO meta tags and semantic HTML5
- Accessible skip links, ARIA labels, keyboard navigation

## Browser Support

Chrome, Firefox, Safari, Edge (latest versions)
