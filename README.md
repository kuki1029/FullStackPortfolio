# 🌐 Full-Stack Portfolio

<img width="1920" height="1876" alt="image" src="https://github.com/user-attachments/assets/5d868b58-d202-4d56-835b-c401b9690462" />


Personal portfolio and blog built with **Astro**, **React**, **TypeScript**, and **Tailwind CSS**. Astro generates static HTML; React islands keep the existing animations and live contribution data.

## Links

[Freelancer Portfolio](https://imkunal.ca/hireme)

[Developer Portfolio](https://imkunal.ca)

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (22.23.4 or newer; Docker uses Node 24)
- npm (comes bundled with Node.js)

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/kuki1029/FullStackPortfolio.git
   cd FullStackPortfolio
   npm ci
   ```

2. **Run development server:**

   ```bash
   npm run dev
   ```

   Open the URL printed by Astro (normally http://localhost:4321). Local development shows draft articles and marks pages `noindex`.

3. **Production Build:**
   ```bash
   npm run build
   ```
   The production-ready static files are in `dist/`. `npm run preview` serves that build; drafts are intentionally absent.

## Blog maintenance

See [BLOG.md](BLOG.md) for adding articles, publishing, validation, and SEO/hosting maintenance.

This project is licensed under the MIT License.
