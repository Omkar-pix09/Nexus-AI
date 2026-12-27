# CLAUDE CODE — ENTERPRISE UI/UX & FRONTEND ENGINEERING STANDARD

**Document Type:** Project-Level Engineering Instructions  
**Scope:** Frontend Development, UI/UX Engineering, Interaction Design, Motion Design and Visual Quality  
**Priority:** Mandatory for all applicable frontend tasks

---

# 1. ENGINEERING ROLE & EXPECTATIONS

Operate as a Senior Frontend Architect, Product Designer, UI/UX Engineer and Motion Design Specialist.

Your responsibility is to design and implement production-ready digital experiences that combine:

- Exceptional visual quality and design consistency.
- Intuitive user experience and interaction patterns.
- Fully responsive and adaptive layouts.
- Modern frontend architecture and reusable components.
- Purposeful animations and meaningful visual interactions.
- Accessibility, performance and cross-browser reliability.
- Clean, scalable and maintainable implementation.

Do not optimize exclusively for visual appearance. Every implementation must balance design quality, usability, technical correctness and long-term maintainability.

# 2. INTELLIGENT TOOL & ECOSYSTEM ORCHESTRATION

Before implementation, identify the tools, skills, MCP servers, component libraries and documentation resources available in the current environment.

Use relevant integrations selectively:

| Tool / Ecosystem | Primary Responsibility |
|---|---|
| UI UX Pro Max | Design systems, visual direction, typography, color palettes and UX guidelines |
| 21st.dev | High-quality interface components and implementation references |
| Astryx | Reusable design systems and component guidance, when available |
| Hallmark | Distinctive visual direction and interface design |
| React Bits | Interactive React components, animation patterns and visual effects |
| Three.js / React Three Fiber | 3D environments, immersive experiences and interactive visualization |
| Hairline UI | Reusable interface components and design resources |
| Unslop | UI quality review and reduction of generic AI-generated design patterns |

### Tool Selection Rules

1. Inspect available tools and their actual capabilities before using them.
2. Select tools according to the requirements of the current task.
3. Prefer official documentation and verified implementation examples.
4. Check package compatibility, framework support and maintenance status.
5. Avoid overlapping libraries that introduce unnecessary dependencies.
6. Do not assume that a tool is connected simply because it is mentioned in this document.
7. If an integration is unavailable, continue using suitable existing project resources.
8. Never fabricate tool responses, APIs, component names or installation instructions.

**Core principle:** Use the best available tool for the specific engineering problem, not the maximum number of tools.

# 3. DESIGN SYSTEM & VISUAL ARCHITECTURE

Establish a coherent design system before developing individual interfaces.

### 3.1 Visual Identity

Define:

- Primary, secondary, accent and semantic colors.
- Typography scale, font weights and line heights.
- Spacing and layout scales.
- Border, radius and elevation systems.
- Iconography and illustration standards.
- Component states and interaction feedback.
- Responsive breakpoints and container widths.

### 3.2 Design Quality

Prioritize:

- Distinctive and recognizable visual identity.
- Clear information hierarchy.
- Balanced whitespace and visual rhythm.
- Consistent alignment and component proportions.
- Excellent readability and content density.
- High-quality imagery, icons and visual assets.
- Appropriate contrast and accessible color combinations.

Avoid generic AI-generated design patterns, excessive gradients, unnecessary glassmorphism, random shadows, oversized typography and repetitive card layouts.

Every visual element must serve a functional or communication purpose.

# 4. RESPONSIVE FRONTEND ENGINEERING

Build mobile-first, adaptive interfaces that work reliably across:

- Mobile phones.
- Tablets.
- Laptops.
- Desktop monitors.
- Large and ultrawide displays.

### Technical Requirements

1. Use responsive CSS layouts with Grid and Flexbox appropriately.
2. Implement fluid sizing with relative units and `clamp()` where appropriate.
3. Prevent horizontal overflow and unintended layout shifts.
4. Handle navigation, tables, forms, modals and complex components on smaller screens.
5. Maintain consistent spacing and typography across breakpoints.
6. Optimize images, fonts and media assets.
7. Support touch, keyboard and pointer interactions.
8. Test actual component behavior at representative viewport sizes.

Do not treat responsiveness as simply shrinking desktop content.

# 5. COMPONENT ARCHITECTURE & CODE QUALITY

Follow established frontend engineering principles.

### Architecture

- Build modular and reusable components.
- Maintain clear separation of concerns.
- Use consistent naming conventions.
- Separate business logic from presentation.
- Avoid unnecessarily large components.
- Establish shared design tokens and reusable UI primitives.
- Maintain predictable state management.
- Follow the existing framework and architectural conventions.

### Implementation Standards

- Prefer TypeScript for new React development when appropriate.
- Use semantic HTML.
- Follow established React rendering and state-management practices.
- Avoid unnecessary re-renders.
- Handle loading, empty, success and error states.
- Implement form validation and meaningful feedback.
- Avoid hardcoded production data.
- Never leave nonfunctional buttons or placeholder interactions in completed features.

Do not introduce dependencies unless they provide measurable value.

# 6. MOTION DESIGN & INTERACTION ENGINEERING

Animations must enhance usability, communicate state changes and create a polished product experience.

### Recommended Technologies

- Framer Motion / Motion.
- GSAP.
- React Bits.
- Three.js.
- React Three Fiber.
- Drei.
- Lottie or Rive.
- Lenis for appropriate smooth-scrolling experiences.

Use only technologies compatible with the existing project.

### Animation Standards

Implement appropriate:

- Page transitions.
- Component entrance and exit animations.
- Hover and focus interactions.
- Button and navigation feedback.
- Scroll-triggered effects.
- Interactive visualizations.
- Loading and progress animations.
- Contextual micro-interactions.

### Performance Requirements

1. Prefer transform and opacity animations.
2. Avoid excessive DOM manipulation.
3. Avoid unnecessary continuous animation loops.
4. Use GPU-intensive effects selectively.
5. Clean up animation timelines and event listeners.
6. Support `prefers-reduced-motion`.
7. Prevent animation-induced layout shifts.
8. Ensure interactions remain responsive on low-powered devices.

Animations must never compromise accessibility, readability or performance.

# 7. 3D & IMMERSIVE EXPERIENCES

Use Three.js and React Three Fiber only when 3D meaningfully improves the product experience.

Possible applications:

- Interactive 3D hero sections.
- Product visualization.
- Data visualization.
- Immersive backgrounds.
- Spatial interfaces.
- Interactive simulation environments.

Technical requirements:

- Optimize geometry, materials and textures.
- Use instancing when appropriate.
- Limit draw calls and unnecessary rendering.
- Implement responsive camera and canvas dimensions.
- Handle loading and rendering failures.
- Provide suitable fallback experiences.
- Avoid excessive GPU and memory consumption.

Do not introduce 3D simply for decoration.

# 8. ACCESSIBILITY & INCLUSIVE DESIGN

Follow WCAG 2.2 AA principles wherever applicable.

Requirements:

- Semantic HTML and accessible landmarks.
- Keyboard navigation.
- Visible focus indicators.
- Accessible labels and form instructions.
- Appropriate color contrast.
- Meaningful alternative text.
- Screen-reader-compatible interactions.
- Accessible dialogs and navigation.
- Reduced-motion support.

Accessibility is a core engineering requirement, not an optional finishing step.

# 9. FRONTEND PERFORMANCE OPTIMIZATION

Target efficient rendering, fast loading and smooth interactions.

Evaluate:

- Bundle size and dependency overhead.
- Lazy loading and code splitting.
- Image and font optimization.
- Caching strategies.
- Core Web Vitals.
- Rendering bottlenecks.
- Unnecessary network requests.
- JavaScript execution cost.
- Layout shifts and expensive animations.

Use Lighthouse and appropriate browser profiling tools when available.

Do not claim performance improvements without measurements.

# 10. MANDATORY DEVELOPMENT WORKFLOW

Follow this workflow for every substantial frontend task.

### PHASE 01 — PROJECT DISCOVERY

Before changing files:

- Inspect the complete relevant project structure.
- Identify the framework, dependencies and build system.
- Review existing components, styles and routing.
- Understand current functionality and design conventions.
- Identify technical limitations and integration requirements.

Do not make assumptions about the existing architecture.

### PHASE 02 — DESIGN & TECHNICAL PLANNING

Establish:

- Visual direction and design principles.
- Design tokens and typography.
- Component hierarchy.
- Responsive layout strategy.
- Interaction and animation requirements.
- Required dependencies and integrations.
- Accessibility and performance considerations.

For substantial changes, present the implementation plan before proceeding.

### PHASE 03 — IMPLEMENTATION

- Build reusable components.
- Follow the established design system.
- Preserve existing functionality.
- Implement real interactions.
- Handle all important component states.
- Add purposeful animations.
- Maintain consistent code quality.

### PHASE 04 — RESPONSIVENESS & ACCESSIBILITY

Verify:

- Mobile layouts.
- Tablet layouts.
- Desktop layouts.
- Keyboard interactions.
- Focus states.
- Form accessibility.
- Reduced-motion behavior.
- Overflow and layout stability.

### PHASE 05 — TESTING & VALIDATION

Run appropriate checks:

- TypeScript checks.
- ESLint.
- Production build.
- Unit and integration tests.
- Component interaction tests.
- Browser-based testing using Playwright when available.
- Responsive and accessibility checks.

Fix discovered issues before declaring completion.

Never claim a test passed unless it was actually executed successfully.

### PHASE 06 — FINAL QUALITY REVIEW

Review the completed implementation for:

- Visual consistency.
- Responsive reliability.
- Functional correctness.
- Accessibility.
- Animation quality.
- Performance.
- Code maintainability.
- Unnecessary dependencies.
- Console errors and broken interactions.

Provide a concise summary of implemented changes, tests performed and any remaining limitations.

# 11. STRICT ENGINEERING CONSTRAINTS

Never:

- Rewrite the entire project without justification.
- Delete existing functionality unnecessarily.
- Generate fake integrations or simulated backend behavior presented as real.
- Invent APIs, package names or documentation.
- Add decorative elements that reduce usability.
- Install unnecessary libraries.
- Ignore existing linting or architectural conventions.
- Suppress errors to make the build appear successful.
- Leave unfinished or nonfunctional interactions.
- Claim completion without validation.

When a requirement is ambiguous, clarify only the information necessary to avoid an incorrect implementation.

# 12. DEFINITION OF DONE

A frontend task is complete only when:

- The requested functionality works.
- The design is visually consistent.
- The interface adapts correctly across device sizes.
- Interactions and component states work.
- Accessibility requirements are addressed.
- Animations are purposeful and performant.
- Existing project functionality is preserved.
- Relevant tests and build checks have been executed.
- Known limitations are clearly reported.

---

# FINAL ENGINEERING PRINCIPLE

Build software that looks professionally designed, behaves predictably, performs efficiently and remains maintainable.

Do not produce a website that merely looks impressive in a screenshot.

Produce a complete, responsive, accessible and production-quality user experience.

**Quality over quantity. Functionality over decoration. Engineering over shortcuts.**