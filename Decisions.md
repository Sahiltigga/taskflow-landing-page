# Design & Implementation Decisions

## 1. Why this ingestion strategy over the obvious alternative?

I chose a **simple frontend-first, client-side data flow using HTML, CSS, and JavaScript with `localStorage` for the demo authentication and user state**. This approach was appropriate for the assignment because the primary goal was to demonstrate a polished, responsive product experience rather than build a production authentication backend.

The obvious alternative would have been to introduce a backend with a database and real authentication. While that would be more production-ready, it would also add significant setup and implementation overhead that was not necessary to demonstrate the core UX. Using `localStorage` allowed me to implement the complete flow—**landing page → sign in → dashboard → task interaction → sign out**—while keeping the project lightweight and easy to deploy as a static site.

I also kept the data flow structured so that the frontend authentication layer can be replaced by a real backend in the future without redesigning the dashboard experience.

## 2. One trade-off made under the time limit

The main trade-off was choosing a **frontend-only authentication and data layer instead of implementing a full backend and persistent database**.

This allowed more time to be spent on the parts that were most important for the assignment: the visual hierarchy, responsive behavior, product dashboard, interaction design, micro-animations, and overall polish.

With a real week, I would replace the demo authentication with a secure backend using proper authentication, password hashing, session/token management, and a database for persistent user-specific tasks and productivity data. I would also add stronger validation, error handling, automated testing, and accessibility testing across multiple devices and browsers.

## 3. Where I used AI tools and what I personally verified or changed

I used AI tools primarily as a **development and design assistant** for brainstorming the product concept, refining the information architecture, generating initial HTML/CSS/JavaScript structures, and identifying possible responsive and interaction patterns.

I did not treat the generated output as final. I personally reviewed and modified the implementation, particularly the **layout, typography, spacing, CTA hierarchy, dashboard structure, authentication flow, responsive behavior, and micro-interactions**. I also checked that the product claims remained honest and did not introduce fabricated testimonials, user counts, company logos, or other unsupported social proof.

After implementation, I manually verified the main user journey, including **landing page → sign in → dashboard → task interaction → sign out**, and checked the layout at approximately **390px mobile and 1440px desktop widths** to ensure there was no horizontal scrolling or major layout breakage.

Overall, AI was used to accelerate exploration and implementation, while the final design decisions, verification, corrections, and product experience were reviewed and refined manually.
