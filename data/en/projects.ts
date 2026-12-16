/* English copy for the projects. Keyed by slug; non-text fields (images, tech, urls) come from data/projects.ts. */

export interface ProjectCopy {
  title: string;
  description: string;
  learned: string[];
  story?: {title: string; text: string}[];
  /** Same order as `parts` in data/projects.ts; captions follow the screenshot order. */
  parts?: {title: string; text: string; points?: string[]; desktopCaptions?: string[]; mobileCaptions?: string[]}[];
  linkLabels: string[];
  imageCaptions?: string[];
  galleryCaptions?: string[];
  videoCaptions?: string[];
}

export const PROJECTS_EN: Record<string, ProjectCopy> = {
  "charm-arad": {
    title: "Arcadia Leather · Leather goods storefront",
    description: "A Persian, right-to-left storefront for leather bags, shoes, and accessories. An interactive 3D bag introduces the collection, followed by category pages, product details, color choices, and a cart that prepares an order message for Telegram.",
    learned: [
      "Built a guided 3D bag experience with texture views, camera changes, and color choices",
      "Statically generated category, product, and journal pages with Next.js",
    ],
    linkLabels: [],
    imageCaptions: ["Arcadia Leather homepage", "Product catalog and categories"],
    galleryCaptions: ["Arcadia catalog on mobile"],
  },
  "classic1store": {
    title: "Classic One · Beauty and personal care storefront",
    description: "A Persian demo storefront for beauty and personal care products, with a redesigned homepage, compact mobile navigation, and live product search. Visitors can filter the catalog by category, open individual product pages, and add items to a demo cart.",
    learned: [
      "Pre-rendered the catalog and loaded product data in the browser",
      "Managed cart and catalog state with Redux and built responsive storefront views",
    ],
    linkLabels: ["Visit Classic One"],
    imageCaptions: ["Classic One homepage on desktop", "Product catalog and category filters"],
    galleryCaptions: ["Classic One homepage and navigation on mobile", "Classic One catalog on mobile"],
  },
  "zhincollection": {
    title: "Zhin Collection · Cotton and linen clothing storefront",
    description: "A Persian, right-to-left storefront for Zhin Collection’s cotton and linen clothing. Shoppers can filter by category, color, size, and availability, browse product pages, and try the cart and demo checkout.",
    learned: [
      "Designed a responsive catalog with category, size, color, and availability filters",
      "Managed catalog and cart state with Redux Toolkit and built the Persian interface with Next.js",
    ],
    linkLabels: ["Visit Zhin Collection"],
    imageCaptions: ["Zhin Collection homepage on desktop", "Desktop clothing catalog and product filters"],
    galleryCaptions: ["Zhin Collection homepage on mobile", "Zhin Collection clothing catalog on mobile"],
  },
  "aura-shop": {
    title: "Aura Shop: a store for a keratin ventilation device",
    description: "Aura Shop is a single-product store for the Aura Vent keratin ventilation device, made for beauty salons. I built it myself from design to launch: Next.js 16 and TypeScript, a static export on GitHub Pages, Persian and right-to-left, with a dark glass theme and a light option. Orders go through phone and WhatsApp, so there is no cart or online payment.",
    learned: [
      "Building a full 3D model of a device in Three.js code alone, with a 7-second animated loading intro",
      "A full-screen hero of several clips played back to back, buffered during the intro",
      "Light scroll animations without a library, respecting the reduced-motion setting",
      "Full SEO for a static store: sitemap, canonical links and structured data",
    ],
    story: [
      {title: "A 3D loading intro with Three.js", text: "The site opens with a 3D model of the device itself: a black cabinet with a blue filter stripe, a corrugated hose and an LED ring, all built in code with no model file to download. The 7-second intro is not only decoration: the hero videos buffer during it, so they play without pauses afterwards."},
      {title: "Full-screen video and vapour", text: "The first screen is filled with salon clips that play one after another, colour-graded in CSS. Over them a canvas vapour layer lifts glowing particles into the device's light ring, as if the air is being pulled into it. The animation pauses when the page is not visible."},
      {title: "Word-by-word intro and scroll animation", text: "The intro text lights up word by word as it scrolls, and sections ease into view. All of these effects are a few lines of JavaScript with no library, and the content is complete without JavaScript too."},
      {title: "Product page and ordering", text: "The product page has an image gallery, features, the device video and an order section. Because sales go through a conversation, call and WhatsApp buttons take the place of a cart. One settings file holds the store name, number and products for every page."},
    ],
    linkLabels: ["Visit Aura Vent"],
    videoCaptions: ["The site on desktop: 3D intro, first screen and sections", "The site on a phone"],
  },
  "robot-market": {
    title: "Frontend for the Robot Market vending ecosystem",
    description: "At Robot Market I work on a set of products connected to vending machines. The shared problem is giving people a usable way to manage and work with a machine, both online and offline. My role is frontend development for several parts of this set, from the interface on the device to the panels and the main website.",
    learned: [
      "Building interfaces that respect offline and hardware limits",
      "Rewriting an old HTML/JavaScript interface in React while keeping it light enough for the ESP32",
      "Implementing pricing, user and wallet management flows",
      "Building an installable PWA with a local lock, biometric sign-in and encrypted device data",
      "Working on several related products with different runtime environments, from a hardware board to a 3D game and video",
    ],
    parts: [
      {
        title: "ESP32 interface, first version: plain HTML and JavaScript",
        text: "The first version of the device admin interface (ESP-DEFAULT-V1) was thirteen HTML pages with plain CSS and JavaScript, stored as strings inside the ESP32 firmware. The firmware filled in the labels and values when it served each page. The pages were simple and separate: login, the name, quantity and price of the product in each row, customer wallet balances, Wi-Fi and card reader settings, and a live log. This version was the starting point for the React rewrite.",
        desktopCaptions: ["First version: product, quantity and price per row", "First version: customer wallet balances"],
        mobileCaptions: ["First version: login page", "First version: settings menu"],
      },
      {
        title: "ESP32 interface, rewritten in React",
        text: "I rewrote the first version from scratch in React (robot-market-ui-offline-Esp32). It still runs on the ESP32 itself without internet, but it is now a full responsive panel with a sidebar on desktop and a drawer on mobile. The build output is deliberately one HTML, one JavaScript and one CSS file so the board's small memory can serve it easily. The project has reached version 2.4 with more than 140 commits.",
        points: [
          "Sign-in with a password or a one-time code, password recovery and a forced change on first login",
          "Dashboard for sales, transactions, inventory and device health",
          "Channel price and inventory management, users and wallets",
          "Wi-Fi, access point, date and time, card reader, MQTT and OTA update settings",
          "Pages and buttons follow the permissions the device sends",
          "A mock backend for development without a real device",
        ],
        desktopCaptions: ["Sales dashboard and device status", "Channel price and inventory management", "Hardware, firmware and network information"],
        mobileCaptions: ["Sign-in with a password or one-time code", "Dashboard on mobile", "Product management", "Network and device settings"],
      },
      {
        title: "Next-generation vending: Orange Pi",
        text: "In the new devices project I work on an Orange Pi board and an offline React app so the device's user interface runs locally.",
      },
      {
        title: "PWA launcher for managing devices",
        text: "An installable app that takes the admin to the online panel and to the offline panels of devices on the local network. It only runs when installed; in a normal browser tab it shows an install guide.",
        points: [
          "A 6-digit PIN stored as a SHA-256 hash, plus fingerprint, Face ID or Windows Hello sign-in",
          "Automatic lock after two minutes in the background",
          "Register local devices with DHCP/mDNS or a fixed IP and open their panel inside the app",
          "Device and online panel passwords encrypted with AES-GCM",
          "Persian and English, light and dark themes, Persian calendar and a real internet check",
        ],
        desktopCaptions: ["Hub: online panel and offline devices", "Install guide in a normal browser tab"],
        mobileCaptions: ["Start screen", "Setting the 6-digit PIN", "Device management hub", "Install guide"],
      },
      {
        title: "Online admin panel",
        text: "The frontend of the Robot Market admin panel with Next.js: login, dashboard, products and devices, orders, users and permissions, support tickets and settings. The code is split by feature and tested with Vitest and Playwright. The data is sample data until the backend is ready.",
        desktopCaptions: ["Admin dashboard", "Products and devices", "Support tickets", "Panel login"],
        mobileCaptions: ["Dashboard on mobile", "Orders", "Users and permissions"],
      },
      {
        title: "Product showcase and shop website",
        text: "The Robot Market vending machine website with Next.js: an animated showcase of the machines, a page for each model, a cart that survives a reload, sign-in with a one-time code or a password, and a customer dashboard. The site is bilingual, has light and dark themes and is ready to run with Docker.",
        desktopCaptions: ["Home page", "Model showcase", "Machine list", "48-channel model page"],
        mobileCaptions: ["Home page on mobile", "Model showcase", "Machine list", "Model page"],
      },
      {
        title: "Robot Market link hub",
        text: "A light, responsive page that gathers all the ways to reach Robot Market in one grid: website, phone orders, Instagram, messenger channel and addresses. The output is fully static and published on GitHub Pages.",
        desktopCaptions: ["Link hub on desktop"],
        mobileCaptions: ["Link hub on mobile"],
      },
      {
        title: "3D game “Operation Mashhad”",
        text: "A non-violent 3D browser game for the brand: a father and child leave the factory, find Robot Market vending machines in the streets of Mashhad and earn points with every purchase. The guide robot comes out of the machine and helps them. The Three.js engine is separate from the React interface, the game has touch controls on mobile and runs offline as a PWA.",
        desktopCaptions: ["Game start screen", "Walking through the city to a machine"],
        mobileCaptions: ["Start screen on mobile", "Playing with touch controls"],
      },
      {
        title: "Promo videos with Remotion",
        text: "Vertical 1080×1920 videos for Instagram Reels, built in code with Remotion: an introduction to the 35, 48 and 60-channel models with the robot character, voice-over and music, plus a fantasy version with new scenes and voices.",
        mobileCaptions: ["Intro reel opening", "35-channel model", "Fantasy version: 35-channel model", "Fantasy version: snacks"],
      },
    ],
    linkLabels: ["Robot Market website"],
    imageCaptions: ["Robot Market admin panel"],
  },
  "link-crm": {
    title: "Link CRM / Link ERP",
    description: "Link is a CRM/ERP platform for managing customers, sales, messaging and finance, with the same experience on desktop and mobile. As a frontend developer in a professional team I worked on the main parts of the panel: sales flow, message inbox, contacts, finance, reports, reminders, form builder and landing page builder. My focus was reusable components, complex forms, dashboards and better UI/UX for real business workflows.",
    learned: [
      "Managing complex state at scale with Redux Toolkit",
      "Building reusable components, tables and multi-step forms",
      "Building responsive interfaces that work the same on desktop and mobile",
      "Integrating REST APIs with backend services and payment gateways",
      "Teamwork with coding standards and code review on a real project",
    ],
    story: [
      {title: "Flow: the sales funnel step by step", text: "In the flow section the sales process is shown with custom stages and types, and the user sees the funnel, follow-ups and the chance of purchase for each customer in one place. I built this interface, from the stage view to cards and filters, with reusable components."},
      {title: "Messenger: one inbox for all chats", text: "Chats from messengers and SMS come into one inbox and each conversation is linked to a related flow. Here I worked on the chat interface, the conversation list and connecting them to customers and workflows."},
      {title: "Contacts: a full file for every customer", text: "A profile for each customer with tags, categories, debt and credit, and a dashboard of where customers come from. I implemented the forms, contact tables, custom fields and bulk import in the interface."},
      {title: "Finance: invoices, payments and balances", text: "Issuing invoices and pro-forma invoices, confirming payments and tracking each customer's balance. I worked on invoice pages, calculation forms and finance tables so entering and reviewing financial data is smooth and low-error."},
      {title: "Reports: a live picture of the business", text: "Charts and reports of revenue trends, invoice payment status and best-selling items. I connected dashboards and charts to API data and optimised their display for different screen sizes."},
      {title: "Reminders, form builder and page builder", text: "One-time or recurring reminders with SMS, a form builder for sign-ups and surveys that sends answers straight to contacts, and a page builder for a quick business landing page. The interface for creating and managing these tools was part of my work."},
    ],
    linkLabels: ["Visit"],
    imageCaptions: ["Panel home page", "Sales flow and funnel stages", "Unified message inbox", "Contacts and customer file", "Finance, invoices and payments", "Revenue and sales reports", "Reminders", "Form builder", "Page builder"],
  },
  wikiq: {
    title: "WikiQ: admin panel of an online exam platform",
    description: "WikiQ is an online platform for exams and question banks that covers school levels up to PhD and recruitment exams, with Android and Windows apps. As a frontend developer I contributed to the platform's admin panel: a panel for managing content and internal workflows, with a clean, modern and scalable frontend architecture.",
    learned: [
      "Scalable frontend architecture with Vite and Context API",
      "Clean, fast UI design with Tailwind CSS",
      "Working with the product team to manage internal workflows",
    ],
    story: [
      {title: "What is the platform?", text: "WikiQ builds and runs online exams and test-question packs. Users can buy packs and exams from the website or the app, take exams and see their results."},
      {title: "Question bank and online exams", text: "The test bank is organised by level and field, from PhD and master's exams to Payame Noor, high school to university entrance, primary school, and general and specialised exams. Online exams are timed, with the number of questions, duration and capacity set for each."},
      {title: "Mobile and desktop app", text: "In the app users take exams online or offline, and afterwards see their total score, per-course results and a detailed answer key. More than 2,247 fields with search, suggested packs based on past purchases and monthly subscriptions per field are available."},
      {title: "Users create packs and exams", text: "Users can upload questions as Excel files, images, video or audio, create a test pack and earn part of its sales. They can also run their own online exams."},
      {title: "My role: the admin panel", text: "My contribution was the frontend of the platform's admin panel: an interface for managing content and internal workflows built with React, Vite, Tailwind CSS and Context API, connected to the platform's API. The images below are from the WikiQ app and show the product this panel supports."},
    ],
    linkLabels: ["WikiQ website", "WikiQ app"],
    galleryCaptions: ["App home: pack search and suggested packs", "Creating an online exam and answering questions", "Taking an online exam with a timer", "Exam result and score per course", "Detailed exam answer key", "Field and category list"],
  },
  "beauty-store": {
    title: "Beauty Store: a personal care storefront",
    description: "Beauty Store is a demo e-commerce site for personal care products built with Next.js. It has a Persian right-to-left interface, a searchable catalog, a shopping cart and a test checkout.",
    learned: [
      "Full-stack development of the storefront and admin panel with Next.js",
      "A Persian right-to-left interface with light and dark themes",
      "An installable PWA and a smart support assistant",
    ],
    story: [
      {title: "Finding and choosing products", text: "Shoppers can search the catalog or filter by category, price range and discounts. Each product page shows a photo, specifications, price and stock, with controls to select a quantity and add the item to the cart or wishlist."},
      {title: "Test checkout and support", text: "A test payment gateway demonstrates the checkout flow. The project also includes an admin panel, an installable web app and a smart support assistant."},
    ],
    linkLabels: ["Open the demo store"],
    imageCaptions: ["Storefront home page with a featured product banner", "Product catalog with filters and sorting", "Product detail page with pricing, stock and quantity controls"],
  },
  "personal-portfolio": {
    title: "Bilingual personal portfolio",
    description: "A demo resume website for a frontend developer with an animated background, a projects section, a career timeline, skills and contact, plus a Persian/English switch. The content is fictional and made only to show the work.",
    learned: [
      "An animated background and a glass-style interface",
      "A Persian and English language switch",
      "Resume structure: projects, journey, skills and contact",
    ],
    linkLabels: ["Open the demo"],
  },
  "tasksnap": {
    title: "TaskSnap: an Android planner",
    description: "An Android planner for capturing tasks and ideas, setting reminders and keeping track of the daily plan. Tasks can be open, in progress or completed, and the app supports Persian and English as well as the Solar Hijri and Gregorian calendars.",
    learned: [
      "A Flutter interface with on-device storage in SQLite",
      "Reminders and the device calendar through Kotlin",
      "Portable backups with photos and audio, and duplicate-safe restore",
    ],
    linkLabels: ["TaskSnap on Cafe Bazaar", "TaskSnap on Myket"],
    galleryCaptions: ["Today view with progress and three task states", "Ideas", "Progress insights"],
  },
};
