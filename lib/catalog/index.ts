export const TRACK_IDS = [
  "computer-science",
  "frontend",
  "backend",
  "databases",
  "testing",
  "ai",
  "behavior",
  "advanced",
  "other",
] as const;

export type TrackId = (typeof TRACK_IDS)[number];

export type Track = {
  readonly id: TrackId;
  readonly title: string;
  readonly description: string;
};

export type TopicGrouping = {
  readonly subject: string;
  readonly cluster: string;
};

export type Topic = {
  readonly slug: string;
  readonly file: string;
  readonly title: string;
  readonly blurb: string;
  readonly track: TrackId;
  readonly grouping?: TopicGrouping;
  readonly hideSidebarConcepts?: boolean;
  /** Still routable + in search; omitted from subject sidebar clusters. */
  readonly hideFromSubjectNav?: boolean;
  /** Nested under this topic slug in the subject sidebar (requires hideFromSubjectNav). */
  readonly navParentSlug?: string;
  readonly hideAnswers?: boolean;
};

export type TopicCluster = {
  readonly id: string;
  readonly title: string;
  readonly blurb: string;
  readonly section?: string;
  /** Root clusters listed after collapsible subject sections (e.g. Interview). */
  readonly navAfterSections?: boolean;
};

export type SubjectSection = {
  readonly id: string;
  readonly title: string;
  readonly defaultOpen?: boolean;
  readonly collapsible?: boolean;
  /** List section topics as compact links (TypeScript Reference appendix). */
  readonly flatNav?: boolean;
};

export type Subject = {
  readonly slug: string;
  readonly title: string;
  readonly blurb: string;
  readonly track: TrackId;
  readonly sections?: readonly SubjectSection[];
  readonly clusters: readonly TopicCluster[];
  /** When true (and no sections), list cluster topics under the subject — no cluster row. */
  readonly flatNav?: boolean;
  /** Multi-subject track hub: expand lone hub topic into concept bullets. */
  readonly expandTitleTwinOnTrackHub?: boolean;
};

export type BrowseCard = {
  readonly href: string;
  readonly title: string;
  readonly description: string;
  /** Subject/track hub rows that name a concept group without listing concepts. */
  readonly indexRowKind?: "group-heading";
};

export const TRACKS: readonly Track[] = [
  {
    id: "computer-science",
    title: "Computer Science",
    description:
      "Core CS concepts, data structures, algorithms, and system design for interviews.",
  },
  {
    id: "frontend",
    title: "Frontend",
    description:
      "HTML, CSS, JavaScript, React, Next.js, TypeScript, Web APIs, and Vue & Nuxt.",
  },
  {
    id: "backend",
    title: "Backend",
    description: "Node.js and backend language interview prep.",
  },
  {
    id: "databases",
    title: "Databases",
    description: "SQL, NoSQL, ORMs, and production data patterns.",
  },
  {
    id: "testing",
    title: "Testing",
    description: "AAA, the test pyramid, doubles, and Jest.",
  },
  {
    id: "ai",
    title: "AI",
    description: "Working with coding agents and docs tools.",
  },
  {
    id: "behavior",
    title: "Behavior questions",
    description:
      "Soft-skill and HR interview questions with answer frameworks, traps, and sample answers.",
  },
  {
    id: "advanced",
    title: "Advanced",
    description: "Message brokers and cloud services.",
  },
  {
    id: "other",
    title: "Other",
    description: "Git, tooling, and adjacent topics.",
  },
];

const SUBJECTS_BASE: readonly Subject[] = [
  {
    slug: "core",
    title: "Core",
    blurb: "Browser platform, web accessibility, and security fundamentals.",
    track: "frontend",
    clusters: [
      {
        id: "platform",
        title: "Platform",
        blurb: "Browser processes, JS engine, rendering, and security model.",
      },
      {
        id: "accessibility",
        title: "Accessibility",
        blurb: "POUR, WCAG, landmarks, forms, ARIA, and assistive tech.",
      },
      {
        id: "security",
        title: "Security",
        blurb: "Security model, browser security, and common web attacks.",
      },
      {
        id: "interview",
        title: "Interview",
        blurb: "Web security interview questions, answers not filled in.",
      },
    ],
  },
  {
    slug: "html",
    title: "HTML",
    blurb: "Document structure, semantics, rendering, forms, UX/UI, and SEO.",
    track: "frontend",
    sections: [
      {
        id: "reference",
        title: "Reference",
        defaultOpen: false,
        collapsible: true,
        flatNav: true,
      },
    ],
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb: "What HTML is, markup model, and the HTML/CSS/JS stack.",
      },
      {
        id: "document",
        title: "Document",
        blurb: "Structure, semantics, forms, and media.",
      },
      {
        id: "browser",
        title: "Browser",
        blurb: "Browser platform, rendering pipeline, and performance.",
      },
      {
        id: "additional",
        title: "Additional",
        blurb: "SEO and advanced APIs.",
      },
      {
        id: "ref-elements",
        title: "Elements",
        blurb: "HTML element reference (MDN-style catalog).",
        section: "reference",
      },
      {
        id: "ref-attributes",
        title: "Attributes",
        blurb: "HTML attribute reference.",
        section: "reference",
      },
      {
        id: "ref-global-attributes",
        title: "Global attributes",
        blurb: "Attributes valid on any element.",
        section: "reference",
      },
      {
        id: "ref-attributes-by-element",
        title: "Attributes by element",
        blurb: "Per-element attribute lists.",
        section: "reference",
      },
      {
        id: "ref-attribute-values",
        title: "Attribute values",
        blurb: "Enumerated and typed attribute values.",
        section: "reference",
      },
      {
        id: "interview",
        title: "Interview",
        blurb: "Q&A and coding tasks.",
        navAfterSections: true,
      },
    ],
  },
  {
    slug: "css",
    title: "CSS",
    blurb: "Cascade, layout, visual design, and CSS architecture.",
    track: "frontend",
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb: "Cascade, selectors, and the box model.",
      },
      {
        id: "layout",
        title: "Layout",
        blurb: "Flexbox, grid, and responsive design.",
      },
      {
        id: "additional",
        title: "Additional",
        blurb: "Visual, motion, modern CSS, and architecture.",
      },
      { id: "interview", title: "Interview", blurb: "Q&A and coding tasks." },
    ],
  },
  {
    slug: "javascript",
    title: "JavaScript",
    blurb: "Language, browser APIs, and extra runtime topics.",
    track: "frontend",
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb:
          "Language, variables, types, data structures, operators, loops, arrays, functions, objects, and classes.",
      },
      {
        id: "browser",
        title: "Browser",
        blurb:
          "Browser platform (processes, V8, security), DOM, events, and extra APIs.",
      },
      {
        id: "async",
        title: "Async",
        blurb:
          "Event loop, callbacks, promises, async/await, and browser APIs.",
      },
      {
        id: "additional",
        title: "Additional",
        blurb:
          "ES modules, import/export, dynamic import(), Intl, RegExp, Signals, and eval.",
      },
      { id: "interview", title: "Interview", blurb: "Q&A and coding tasks." },
    ],
  },
  {
    slug: "typescript",
    title: "TypeScript",
    blurb: "Handbook, language reference, and typing JavaScript.",
    track: "frontend",
    sections: [
      {
        id: "utility-types",
        title: "Utility Types",
        defaultOpen: false,
        collapsible: true,
        flatNav: true,
      },
      {
        id: "reference",
        title: "Reference",
        defaultOpen: false,
        collapsible: true,
        flatNav: true,
      },
    ],
    clusters: [
      {
        id: "basics",
        title: "The Basics",
        blurb:
          "tsconfig, declaration files, and intro for JavaScript programmers.",
      },
      {
        id: "compiler-fundamentals",
        title: "Compiler fundamentals",
        blurb:
          "Static type-checking, tsc, emit behavior, explicit types, and downleveling.",
      },
      {
        id: "types",
        title: "Types",
        blurb: "Everyday types — catalog hub with sectioned topics.",
      },
      {
        id: "types-values",
        title: "Values",
        blurb: "Primitives, arrays, null, and undefined.",
      },
      {
        id: "types-shapes",
        title: "Object shapes",
        blurb: "Inline objects, interfaces, type aliases, type vs interface.",
      },
      {
        id: "types-combining",
        title: "Combining types",
        blurb: "Unions, literal types, and enums.",
      },
      {
        id: "types-safety",
        title: "Type safety",
        blurb: "any and unknown.",
      },
      {
        id: "types-code",
        title: "Types in code",
        blurb: "Annotations, type assertions, and function types.",
      },
      {
        id: "narrowing-types",
        title: "Narrowing types",
        blurb: "Control-flow analysis and type guards.",
      },
      {
        id: "functions",
        title: "Functions",
        blurb: "Function types, generics, parameters, overloads, and this.",
      },
      {
        id: "object-types",
        title: "Object types",
        blurb:
          "Object shapes, optional and readonly properties, index signatures, tuples.",
      },
      {
        id: "type-manipulation",
        title: "Type Manipulation",
        blurb: "Generics, keyof, typeof, conditional and mapped types.",
      },
      {
        id: "api-contracts",
        title: "API contracts",
        blurb: "OpenAPI codegen, Zod, typed HTTP clients, and contract drift.",
      },
      {
        id: "classes",
        title: "Classes",
        blurb:
          "Fields, visibility, inheritance, implements, and abstract classes.",
      },
      {
        id: "modules",
        title: "Modules",
        blurb: "ES modules, CommonJS, resolution, and module emit targets.",
      },
      {
        id: "utility-types",
        title: "Catalog",
        blurb:
          "Built-in type operators — index hub with links to section topics.",
        section: "utility-types",
      },
      {
        id: "utility-object",
        title: "Object utilities",
        blurb: "Partial, Required, Readonly, Record, Pick, and Omit.",
        section: "utility-types",
      },
      {
        id: "utility-union-function",
        title: "Unions & functions",
        blurb:
          "Exclude, Extract, function types, Awaited, and string literal operators.",
        section: "utility-types",
      },
      {
        id: "cheat-sheets",
        title: "Cheat Sheets",
        blurb: "Quick-reference cards and interview memorization checklist.",
        section: "reference",
      },
      {
        id: "decorators",
        title: "Decorators",
        blurb: "Stage 2 and stage 3 decorators for classes and members.",
        section: "reference",
      },
      {
        id: "declaration-merging",
        title: "Declaration Merging",
        blurb: "Interface, namespace, class, and enum merging.",
        section: "reference",
      },
      {
        id: "enums",
        title: "Enums",
        blurb:
          "Numeric and string enums, const enums, and as const alternatives.",
        section: "reference",
      },
      {
        id: "iterators",
        title: "Iterators and Generators",
        blurb: "Symbol.iterator, iterables, generators, and for..of.",
        section: "reference",
      },
      {
        id: "jsx",
        title: "JSX",
        blurb: "JSX in .tsx, intrinsic elements, and component typing.",
        section: "reference",
      },
      {
        id: "mixins",
        title: "Mixins",
        blurb: "Compose classes from partial building blocks.",
        section: "reference",
      },
      {
        id: "namespaces",
        title: "Namespaces",
        blurb: "Legacy namespace organization and ambient declarations.",
        section: "reference",
      },
      {
        id: "namespaces-modules",
        title: "Namespaces and Modules",
        blurb: "When to use ES modules vs legacy namespaces.",
        section: "reference",
      },
      {
        id: "symbols",
        title: "Symbols",
        blurb: "Unique primitive keys and unique symbol types.",
        section: "reference",
      },
      {
        id: "triple-slash",
        title: "Triple-Slash Directives",
        blurb: "Compiler directives, ambient declarations, and declare.",
        section: "reference",
      },
      {
        id: "type-compatibility",
        title: "Type Compatibility",
        blurb: "Structural subtyping, assignability, and variance.",
        section: "reference",
      },
      {
        id: "type-inference",
        title: "Type Inference",
        blurb: "Best common type, contextual typing, and inference.",
        section: "reference",
      },
      {
        id: "variable-declaration",
        title: "Variable Declaration",
        blurb: "var vs let vs const and destructuring with types.",
        section: "reference",
      },
      {
        id: "interview",
        title: "Interview",
        blurb: "Q&A and oral questions.",
        navAfterSections: true,
      },
    ],
  },
  {
    slug: "react",
    title: "React",
    blurb: "Components, hooks, server rendering, and ecosystem.",
    track: "frontend",
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb: "Library model, rendering, JSX, and state.",
      },
      {
        id: "hooks",
        title: "Hooks",
        blurb: "Hooks reference and escape hatches.",
      },
      {
        id: "components",
        title: "Components",
        blurb:
          "Built-in Fragment, Profiler, StrictMode, Suspense, Activity, ViewTransition.",
      },
      {
        id: "apis",
        title: "APIs",
        blurb:
          "createContext, lazy, memo, transitions, cache, act, and related APIs.",
      },
      {
        id: "rsc",
        title: "React Server Components",
        blurb:
          "Server Components, Server Functions, and RSC directives ('use client', 'use server').",
      },
      {
        id: "react-19",
        title: "React 19",
        blurb: "React 19, SSR, and React Server Components.",
      },
      {
        id: "architecture",
        title: "Architecture",
        blurb:
          "Atomic, FSD, Bulletproof React, slices, MFE, and monorepo layout.",
      },
      {
        id: "ecosystem",
        title: "Ecosystem",
        blurb: "Libraries, data fetching, styling, performance, and legacy.",
      },
      {
        id: "other",
        title: "Other",
        blurb:
          "Build, testing, REST client, backend integration, observability, and platforms.",
      },
      {
        id: "advanced",
        title: "Advanced",
        blurb:
          "React UI patterns, rendering-minded algorithms, and applying them in real features.",
      },
      { id: "interview", title: "Interview", blurb: "Q&A and coding tasks." },
    ],
  },
  {
    slug: "nextjs",
    title: "Next.js",
    blurb:
      "App Router, data, routing, accessibility, SEO, metadata, and the Next.js platform.",
    track: "frontend",
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb: "Framework model and design principles.",
      },
      {
        id: "rendering",
        title: "Rendering",
        blurb: "Rendering strategies, Server/Client boundaries, and streaming.",
      },
      {
        id: "data",
        title: "Data",
        blurb: "Fetching, caching, and Server Actions.",
      },
      {
        id: "routing",
        title: "Routing",
        blurb: "App Router, file-based routes, and navigation.",
      },
      {
        id: "a11y-seo",
        title: "Accessibility, SEO & metadata",
        blurb:
          "Metadata API, sitemaps, robots, structured data, and accessible pages.",
      },
      {
        id: "optimizations",
        title: "Optimizations",
        blurb: "Images, fonts, scripts, bundling, and Core Web Vitals.",
      },
      {
        id: "platform",
        title: "Platform",
        blurb: "Proxy, config, Vercel, migration, and debugging.",
      },
      { id: "interview", title: "Interview", blurb: "Q&A and coding tasks." },
    ],
  },
  {
    slug: "web-api",
    title: "Web APIs",
    blurb: "HTTP, REST, auth, and real-time.",
    track: "frontend",
    flatNav: true,
    clusters: [
      { id: "core", title: "Core", blurb: "Internet stack and HTTP." },
      {
        id: "protocols",
        title: "Protocols",
        blurb: "REST, RPC, auth, and storage.",
      },
      {
        id: "apps",
        title: "Apps",
        blurb: "Protocols, real-time, and types of web apps.",
      },
      {
        id: "interview",
        title: "Interview",
        blurb: "Q&A for HTTP and Web APIs.",
      },
    ],
  },
  {
    slug: "vue-nuxt",
    title: "Vue & Nuxt",
    blurb:
      "Vue library and Nuxt meta-framework: components, Composition API, SSR, routing, and Nitro.",
    track: "frontend",
    sections: [
      { id: "vue", title: "Vue" },
      { id: "angular", title: "Angular" },
      { id: "nuxt", title: "Nuxt" },
    ],
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb: "Library model, templates, reactivity, and Composition API.",
        section: "vue",
      },
      {
        id: "vue-ssr",
        title: "SSR",
        blurb: "Server rendering, hydration, and Vue 3.5+ features.",
        section: "vue",
      },
      {
        id: "ecosystem",
        title: "Ecosystem",
        blurb: "Router, Pinia, Vite, performance, and migration.",
        section: "vue",
      },
      {
        id: "interview",
        title: "Interview",
        blurb: "Q&A and coding tasks.",
        section: "vue",
      },
      {
        id: "angular-core",
        title: "Core",
        blurb: "Platform, components, templates, and modules.",
        section: "angular",
      },
      {
        id: "angular-platform",
        title: "Platform",
        blurb: "Change detection, Zone.js, DI, and compilation.",
        section: "angular",
      },
      {
        id: "angular-ecosystem",
        title: "Ecosystem",
        blurb: "Router, forms, HttpClient, and architecture patterns.",
        section: "angular",
      },
      {
        id: "angular-interview",
        title: "Interview",
        blurb: "Angular interview Q&A (sidebar-hidden subject).",
        section: "angular",
      },
      {
        id: "nuxt-core",
        title: "Core",
        blurb: "Framework model, rendering, and streaming.",
        section: "nuxt",
      },
      {
        id: "nuxt-data",
        title: "Data",
        blurb: "useFetch, useAsyncData, and server routes.",
        section: "nuxt",
      },
      {
        id: "nuxt-additional",
        title: "Additional",
        blurb: "Routing and platform.",
        section: "nuxt",
      },
      {
        id: "nuxt-interview",
        title: "Interview",
        blurb: "Q&A and coding tasks.",
        section: "nuxt",
      },
    ],
  },
  {
    slug: "nodejs",
    title: "Node.js",
    blurb: "Runtime, HTTP servers, and process management.",
    track: "backend",
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb: "V8, streams, and runtime fundamentals.",
      },
      {
        id: "modules",
        title: "Modules",
        blurb: "Packages, CommonJS/ESM, and built-in APIs.",
      },
      {
        id: "http",
        title: "HTTP",
        blurb: "Express, NestJS, auth, and validation.",
      },
      { id: "additional", title: "Additional", blurb: "Process management." },
      { id: "interview", title: "Interview", blurb: "Q&A for Node.js." },
    ],
  },
  {
    slug: "database",
    title: "Database",
    blurb: "SQL, NoSQL, ORMs, and production data patterns.",
    track: "databases",
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb: "ACID, CAP, transactions, and normalization.",
      },
      {
        id: "sql",
        title: "SQL",
        blurb: "SQL language, schema, joins, objects, indexes, and PostgreSQL.",
      },
      { id: "nosql", title: "NoSQL", blurb: "MongoDB, Redis, and ClickHouse." },
      {
        id: "orm",
        title: "ORM",
        blurb: "Prisma, Sequelize, Knex, Drizzle, and query builders.",
      },
      { id: "additional", title: "Additional", blurb: "Production patterns." },
      { id: "interview", title: "Interview", blurb: "Q&A for databases." },
    ],
  },
  {
    slug: "message-broker",
    title: "Message broker",
    blurb: "Kafka, RabbitMQ, NATS, and async messaging patterns.",
    track: "advanced",
    clusters: [
      {
        id: "core",
        title: "Message broker",
        blurb: "Broker fundamentals and selection.",
      },
      {
        id: "brokers",
        title: "Brokers",
        blurb: "Kafka, RabbitMQ, and NATS.",
      },
    ],
  },
  {
    slug: "cloud",
    title: "Cloud services",
    blurb: "AWS, GCP, Azure, and managed infrastructure.",
    track: "advanced",
    clusters: [
      {
        id: "core",
        title: "Cloud services",
        blurb: "Cloud fundamentals and provider comparison.",
      },
      {
        id: "providers",
        title: "Providers",
        blurb: "AWS, GCP, and Azure.",
      },
    ],
  },
  {
    slug: "backend-languages",
    title: "Languages",
    blurb: "Go, Scala, and other backend language interview prep.",
    track: "backend",
    clusters: [
      {
        id: "interview",
        title: "Interview",
        blurb: "Q&A for Go, Scala, and related languages.",
      },
    ],
  },
  {
    slug: "git",
    title: "Git",
    blurb: "Version control, history, and collaboration.",
    track: "other",
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb: "Objects, commits, and everyday workflow.",
      },
      {
        id: "branching",
        title: "Branching",
        blurb: "Branches, merges, remotes, and collaboration.",
      },
      {
        id: "team",
        title: "Team",
        blurb: "Recovery, team practices, hooks, and advanced Git.",
      },
      { id: "interview", title: "Interview", blurb: "Q&A and shell appendix." },
    ],
  },
  {
    slug: "intro",
    title: "Intro",
    blurb:
      "What computation is, plus programming paradigms and logic programming.",
    track: "computer-science",
    clusters: [
      {
        id: "intro",
        title: "Intro",
        blurb:
          "Computation, programming paradigms, imperative vs declarative, and logic programming.",
      },
    ],
  },
  {
    slug: "data-structures",
    title: "Data Structures",
    blurb:
      "Match access patterns to the right structure, then study linear collections, trees and graphs, and hash-based lookup with heaps.",
    track: "computer-science",
    clusters: [
      {
        id: "linear",
        title: "Linear",
        blurb:
          "Index-based arrays, LIFO stacks, FIFO queues, unique sets, and key–value maps — with Big-O costs and JavaScript gotchas like O(n) array.shift().",
      },
      {
        id: "trees",
        title: "Trees & graphs",
        blurb:
          "Binary trees, BFS/DFS traversal, graph representations, and tries for prefix search — including recursive vs iterative trade-offs.",
      },
      {
        id: "advanced",
        title: "Hash & heap",
        blurb:
          "Hash tables for average O(1) lookup, binary heaps for dynamic min/max, and how the DOM maps to trees and node lists.",
      },
      {
        id: "interview",
        title: "Interview",
        blurb: "Q&A for data structures.",
      },
    ],
  },

  {
    slug: "algorithms",
    title: "Algorithms",
    blurb: "Big O, common algorithms, and interview patterns.",
    track: "computer-science",
    clusters: [
      {
        id: "algorithms",
        title: "Intro",
        blurb: "Sorting, search, and graph algorithms.",
      },
      {
        id: "big-o",
        title: "Big O",
        blurb: "Algorithm basics and complexity analysis.",
      },
      {
        id: "patterns",
        title: "Patterns",
        blurb: "Two pointers, sliding window, and greedy vs DP.",
      },
      { id: "interview", title: "Interview", blurb: "Q&A for algorithms." },
    ],
  },
  {
    slug: "system-design",
    title: "System design",
    blurb: "Architecture, patterns, and scaling.",
    track: "computer-science",
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb: "Foundations and distributed systems.",
      },
      {
        id: "architecture",
        title: "Architecture",
        blurb: "Styles, app structure, design patterns, data, and infra.",
      },
      {
        id: "principles",
        title: "Principles",
        blurb: "OOP, SOLID, DRY, KISS, YAGNI, and GRASP.",
      },
      { id: "interview", title: "Interview", blurb: "Q&A for system design." },
    ],
  },
  {
    slug: "testing",
    title: "Testing",
    blurb: "AAA, pyramid, layers, practices, and tooling.",
    track: "testing",
    clusters: [
      {
        id: "fundamentals",
        title: "Fundamentals",
        blurb: "AAA and the test pyramid.",
      },
      {
        id: "layers",
        title: "Layers",
        blurb: "Integration, system, E2E, visual, performance, security.",
      },
      {
        id: "practices",
        title: "Practices",
        blurb: "TDD, BDD, doubles, and making tests easy.",
      },
      {
        id: "tooling",
        title: "Tooling",
        blurb: "Jest, Vitest, RTL, MSW, and coverage.",
      },
      {
        id: "interview",
        title: "Interview",
        blurb: "Testing interview questions, answers not filled in.",
      },
    ],
  },
  {
    slug: "build",
    title: "Build & CI",
    blurb: "Bundlers, CI, Docker, and delivery.",
    track: "other",
    clusters: [
      { id: "core", title: "Core", blurb: "CI/CD, packages, and bundlers." },
      {
        id: "delivery",
        title: "Delivery",
        blurb: "Docker and infrastructure.",
      },
      { id: "interview", title: "Interview", blurb: "Q&A for build and CI." },
    ],
  },
  {
    slug: "workflow",
    title: "Workflow",
    blurb:
      "AI-first vs augmented, editors, context window, Context7/Ref, and RTK.",
    track: "ai",
    flatNav: true,
    expandTitleTwinOnTrackHub: true,
    clusters: [
      {
        id: "hub",
        title: "",
        blurb:
          "AI-first vs augmented, editors, context window, Context7/Ref, and RTK.",
      },
    ],
  },
  {
    slug: "engineering",
    title: "Engineering",
    blurb:
      "AI-first developer habits, verification, and spec-driven development (SDD).",
    track: "ai",
    flatNav: true,
    expandTitleTwinOnTrackHub: true,
    clusters: [
      {
        id: "hub",
        title: "",
        blurb:
          "AI-first developer habits, verification, and spec-driven development (SDD).",
      },
    ],
  },
  {
    slug: "cursor",
    title: "Cursor",
    blurb:
      "Core tips, skills, rules, plugins, subagents, hooks, slash commands, and questions.",
    track: "ai",
    clusters: [
      {
        id: "core",
        title: "Core",
        blurb:
          "Shortcuts, Run Modes, verification loops, and Cursor Directory.",
      },
      {
        id: "skills",
        title: "Skills",
        blurb: "Agent Skills: SKILL.md, auto vs slash, and built-ins.",
      },
      {
        id: "rules",
        title: "Rules",
        blurb: "Project, user, team rules, and AGENTS.md.",
      },
      {
        id: "plugins",
        title: "Plugins",
        blurb: "Cursor and Agent plugin formats and marketplaces.",
      },
      {
        id: "subagents",
        title: "Subagents",
        blurb:
          "Task delegation, built-in explore/shell/browser, custom agents.",
      },
      {
        id: "hooks",
        title: "Hooks",
        blurb: "hooks.json lifecycle scripts, matchers, and RTK proxy.",
      },
      {
        id: "slash",
        title: "Slash commands",
        blurb: "How `/` works and the most-used built-ins.",
      },
      {
        id: "questions",
        title: "Questions",
        blurb: "Q&A for Cursor skills, rules, plugins, and slash.",
      },
    ],
  },
  {
    slug: "sdlc",
    title: "SDLC",
    blurb: "Principles, phases, process models, and agentic AI delivery.",
    track: "ai",
    flatNav: true,
    clusters: [
      {
        id: "lifecycle",
        title: "",
        blurb:
          "Principles, six phases, Agile and Waterfall, and multi-agent delivery.",
      },
    ],
  },
];

const HUB_HREFS: Readonly<Record<string, string>> = {
  "3_js.md": "/frontend/javascript",
  "3_js_async.md": "/frontend/javascript",
  "1_html.md": "/frontend/html",
  "2_css.md": "/frontend/css",
  "4_react.md": "/frontend/react",
  "4_nextjs.md": "/frontend/nextjs",
  "4_vue_nuxt.md": "/frontend/vue-nuxt",
  "4_vue.md": "/frontend/vue-nuxt",
  "4_nuxt.md": "/frontend/vue-nuxt",
  "4_angular.md": "/frontend/vue-nuxt",
  "5_ts.md": "/frontend/typescript",
  "6_web_api.md": "/frontend/web-api",
  "8_nodejs.md": "/backend/nodejs",
  "9_database.md": "/databases",
  "12_message_broker.md": "/advanced/message-broker",
  "16_cloud.md": "/advanced/cloud",
  "9_database_nosql.md": "/databases#nosql",
  "0_git.md": "/other/git",
  "0_system_design.md": "/computer-science/system-design",
  "7_special_algorithms.md": "/computer-science/algorithms",
  "7_special_data_structures.md": "/computer-science/data-structures",
  "7_special_testing.md": "/testing",
  "7_special.md": "/computer-science/intro",
  "7_special_cs.md": "/computer-science/intro",
  "10_build.md": "/other/build",
};

const TRACK_HUB_FILES: Partial<Record<TrackId, string>> = {};

export function hubFileForTrack(trackId: TrackId): string | undefined {
  return TRACK_HUB_FILES[trackId];
}

export function hubHrefForTrack(trackId: TrackId): string | undefined {
  const file = hubFileForTrack(trackId);
  if (!file) {
    return undefined;
  }
  return HUB_HREFS[file.toLowerCase()];
}

type GroupedTopicOptions = {
  readonly hideFromSubjectNav?: boolean;
  readonly navParentSlug?: string;
};

function grouped(
  slug: string,
  file: string,
  title: string,
  blurb: string,
  track: TrackId,
  subject: string,
  cluster: string,
  options?: GroupedTopicOptions,
): Topic {
  return {
    slug,
    file,
    title,
    blurb,
    track,
    grouping: { subject, cluster },
    ...(options?.hideFromSubjectNav ? { hideFromSubjectNav: true } : {}),
    ...(options?.navParentSlug ? { navParentSlug: options.navParentSlug } : {}),
  };
}

const TOPICS_BASE: Topic[] = [
  grouped(
    "core-browser-platform",
    "0_core_browser.md",
    "Platform",
    "Browser work principles, processes, V8, rendering, and security model.",
    "frontend",
    "core",
    "platform",
  ),
  grouped(
    "html-a11y",
    "1_html_a11y.md",
    "Accessibility",
    "POUR, names, landmarks, forms, and images.",
    "frontend",
    "core",
    "accessibility",
  ),
  grouped(
    "special-security",
    "7_special_security.md",
    "Web security",
    "Security model and common web attacks.",
    "frontend",
    "core",
    "security",
  ),
  grouped(
    "web-api-security",
    "6_web_api_security.md",
    "Browser security",
    "Browser security and third-party integrations.",
    "frontend",
    "core",
    "security",
  ),
  grouped(
    "web-security-questions",
    "7_special_security_interview.md",
    "Interview",
    "Web security interview questions, answers not filled in.",
    "frontend",
    "core",
    "interview",
  ),
  grouped(
    "html-core",
    "1_html_core.md",
    "Core",
    "What HTML is, markup model, semantics principles, and the HTML/CSS/JS stack.",
    "frontend",
    "html",
    "core",
  ),
  grouped(
    "html-structure",
    "1_html_structure.md",
    "Structure",
    "Document skeleton, metadata, elements, and attributes.",
    "frontend",
    "html",
    "document",
  ),
  grouped(
    "html-semantics",
    "1_html_semantics.md",
    "Semantics",
    "Landmarks, headings, lists, and phrasing elements that carry meaning.",
    "frontend",
    "html",
    "document",
  ),
  grouped(
    "html-forms",
    "1_html_forms.md",
    "Forms",
    "Form controls, validation, dialog, and accessible form patterns.",
    "frontend",
    "html",
    "document",
  ),
  grouped(
    "html-media",
    "1_html_media.md",
    "Media",
    "Images, picture, audio, video, canvas, and SVG.",
    "frontend",
    "html",
    "document",
  ),
  grouped(
    "html-rendering",
    "1_html_rendering.md",
    "Rendering",
    "URL to pixels: parse, CSSOM, render tree, layout, paint, composite.",
    "frontend",
    "html",
    "browser",
  ),
  grouped(
    "html-performance",
    "1_html_performance.md",
    "Performance",
    "Script loading, resource hints, Core Web Vitals, and FOUC.",
    "frontend",
    "html",
    "browser",
  ),
  grouped(
    "html-ux-laws",
    "7_special_ux.md",
    "UX laws",
    "Jakob, Fitts, Hick, Miller, Postel, and related cognitive effects.",
    "frontend",
    "html",
    "additional",
  ),
  grouped(
    "html-ui-principles",
    "7_special_ui.md",
    "UI principles",
    "Visual hierarchy, consistency, spacing, feedback, and accessibility.",
    "frontend",
    "html",
    "additional",
  ),
  grouped(
    "html-seo",
    "1_html_seo.md",
    "SEO",
    "Crawlability, metadata, and structured data.",
    "frontend",
    "html",
    "additional",
  ),
  grouped(
    "html-advanced",
    "1_html_advanced.md",
    "Advanced",
    "Web components, shadow DOM, and newer HTML APIs.",
    "frontend",
    "html",
    "additional",
  ),
  grouped(
    "html-interview",
    "1_html_interview.md",
    "Interview",
    "Devinterview.io Q&A plus GFE HTML items (#gfe-html-import).",
    "frontend",
    "html",
    "interview",
  ),
  grouped(
    "html-elements",
    "1_html_elements.md",
    "Elements",
    "HTML element reference (MDN-style catalog).",
    "frontend",
    "html",
    "ref-elements",
  ),
  grouped(
    "html-attributes",
    "1_html_attributes.md",
    "Attributes",
    "HTML attribute reference.",
    "frontend",
    "html",
    "ref-attributes",
  ),
  grouped(
    "html-global-attributes",
    "1_html_global_attributes.md",
    "Global attributes",
    "Attributes valid on any element.",
    "frontend",
    "html",
    "ref-global-attributes",
  ),
  grouped(
    "html-attributes-by-element",
    "1_html_attributes_by_element.md",
    "Attributes by element",
    "Per-element attribute lists.",
    "frontend",
    "html",
    "ref-attributes-by-element",
  ),
  grouped(
    "html-attribute-values",
    "1_html_attribute_values.md",
    "Attribute values",
    "Enumerated and typed attribute values.",
    "frontend",
    "html",
    "ref-attribute-values",
  ),
  grouped(
    "css-core",
    "2_css_core.md",
    "Core",
    "How CSS is added, cascade, selectors, and the box model.",
    "frontend",
    "css",
    "core",
  ),
  grouped(
    "css-layout",
    "2_css_layout.md",
    "Layout",
    "Flexbox, grid, positioning, responsive design, and mobile viewport.",
    "frontend",
    "css",
    "layout",
  ),
  grouped(
    "css-visual",
    "2_css_visual.md",
    "Visual",
    "Typography, color, decoration, form styling, and print.",
    "frontend",
    "css",
    "additional",
  ),
  grouped(
    "css-motion",
    "2_css_motion.md",
    "Motion",
    "Transforms, transitions, animations, and visual effects.",
    "frontend",
    "css",
    "additional",
  ),
  grouped(
    "css-modern",
    "2_css_modern.md",
    "Modern",
    "2024+ CSS features and advanced phase-2 topics.",
    "frontend",
    "css",
    "additional",
  ),
  grouped(
    "css-architecture",
    "2_css_architecture.md",
    "Architecture",
    "Methodologies, tooling, and rendering performance.",
    "frontend",
    "css",
    "additional",
  ),
  grouped(
    "css-interview",
    "2_css_interview.md",
    "Interview",
    "Devinterview.io Q&A plus GFE CSS items (#gfe-css-import).",
    "frontend",
    "css",
    "interview",
  ),

  {
    slug: "js-core-hub",
    file: "3_js_core_hub.md",
    title: "Core",
    blurb:
      "Language, variables, types, data structures, operators, loops, arrays, functions, objects, and classes.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
  },
  {
    slug: "js-core",
    file: "3_js_core.md",
    title: "Language",
    blurb:
      "Runtime and language basics — variables, types, operators, loops, and arrays in sibling Core topics.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
    navParentSlug: "js-core-hub",
  },
  {
    slug: "js-variables",
    file: "3_js_variables.md",
    title: "Variables",
    blurb:
      "let/const/var, scope, hoisting, globalThis, and destructuring patterns.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
    navParentSlug: "js-core-hub",
  },
  {
    slug: "js-data-types",
    file: "3_js_data_types.md",
    title: "Data Types",
    blurb: "Primitives, coercion, and the stack/heap memory model.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
    navParentSlug: "js-core-hub",
  },
  {
    slug: "js-data-structures",
    file: "3_js_data_structures.md",
    title: "Data Structures",
    blurb: "Objects, Map/Set, trees/graphs, Date, and JSON.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
    navParentSlug: "js-core-hub",
  },
  {
    slug: "js-operators",
    file: "3_js_operators.md",
    title: "Operators",
    blurb:
      "Expressions, operators, comparisons, optional chaining, and nullish coalescing.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
    navParentSlug: "js-core-hub",
  },
  {
    slug: "js-loops",
    file: "3_js_loops.md",
    title: "Loops",
    blurb: "Control flow, loops, switch, try/catch, iterators, and generators.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
    navParentSlug: "js-core-hub",
  },
  {
    slug: "js-destructuring",
    file: "3_js_destructuring.md",
    title: "Destructuring",
    blurb: "Rest parameters, spread syntax, and destructuring patterns.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
  },
  {
    slug: "js-array",
    file: "3_js_array.md",
    title: "Arrays",
    blurb: "Indexed collections and array methods — map, filter, reduce.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
    navParentSlug: "js-core-hub",
  },
  {
    slug: "js-functions",
    file: "3_js_functions.md",
    title: "Functions",
    blurb:
      "Declarations, scope, closures, arrows, this, HOF, recursion, and timers.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
    navParentSlug: "js-core-hub",
  },
  {
    slug: "js-closures",
    file: "3_js_closures.md",
    title: "Closures",
    blurb: "Lexical environments, factories, and closure pitfalls.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
  },
  {
    slug: "js-objects",
    file: "3_js_objects.md",
    title: "Objects",
    blurb: "Prototypes, `this`, descriptors, Proxy/Reflect, and GC.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
    navParentSlug: "js-core-hub",
  },
  {
    slug: "js-classes",
    file: "3_js_classes.md",
    title: "Classes",
    blurb: "Class syntax, inheritance, static members, and private fields.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "core" },
    hideFromSubjectNav: true,
    navParentSlug: "js-core-hub",
  },
  {
    slug: "js-browser",
    file: "3_js_browser_hub.md",
    title: "Browser",
    blurb:
      "Browser platform architecture, DOM, events, windows, files, network, animation, and Web Components.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "browser" },
  },
  {
    slug: "js-browser-document",
    file: "3_js_browser.md",
    title: "Document",
    blurb: "DOM tree, querying, mutation, BOM, and script loading.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "browser" },
    hideFromSubjectNav: true,
    navParentSlug: "js-browser",
  },
  {
    slug: "js-events",
    file: "3_js_events.md",
    title: "Events",
    blurb: "Handlers, bubbling, capturing, delegation, and custom events.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "browser" },
    hideFromSubjectNav: true,
    navParentSlug: "js-browser",
  },
  {
    slug: "js-browser-windows",
    file: "3_js_browser_windows.md",
    title: "Windows & frames",
    blurb: "iframes, popups, postMessage, and clickjacking defenses.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "browser" },
    hideFromSubjectNav: true,
    navParentSlug: "js-browser",
  },
  {
    slug: "js-browser-files",
    file: "3_js_browser_files.md",
    title: "Files & binary",
    blurb: "Blob, ArrayBuffer, FormData, FileReader, and object URLs.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "browser" },
    hideFromSubjectNav: true,
    navParentSlug: "js-browser",
  },
  {
    slug: "js-browser-network",
    file: "3_js_browser_network.md",
    title: "Network",
    blurb: "fetch, XHR, progress, CORS, WebSocket, SSE, and long polling.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "browser" },
    hideFromSubjectNav: true,
    navParentSlug: "js-browser",
  },
  {
    slug: "js-browser-animation",
    file: "3_js_browser_animation.md",
    title: "Animation",
    blurb: "requestAnimationFrame, easing, CSS vs JavaScript animation.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "browser" },
    hideFromSubjectNav: true,
    navParentSlug: "js-browser",
  },
  {
    slug: "js-web-components",
    file: "3_js_web_components.md",
    title: "Web Components",
    blurb: "Custom elements, shadow DOM, slots, styling, and events.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "browser" },
    hideFromSubjectNav: true,
    navParentSlug: "js-browser",
  },
  {
    slug: "js-browser-extra",
    file: "3_js_browser_extra.md",
    title: "More browser APIs",
    blurb: "Storage, CORS, observers, History, URL helpers, and UI timing.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "browser" },
    hideFromSubjectNav: true,
    navParentSlug: "js-browser",
  },
  {
    slug: "js-async-event-loop",
    file: "3_js_async_event_loop.md",
    title: "Event Loop",
    blurb: "Call stack, microtasks, macrotasks, and execution order.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "async" },
  },
  {
    slug: "js-async-callbacks",
    file: "3_js_async_callbacks.md",
    title: "Callbacks",
    blurb: "Sync vs async, callbacks, AJAX, and side effects.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "async" },
  },
  {
    slug: "js-async-promises",
    file: "3_js_async_promises.md",
    title: "Promises",
    blurb: "States, chaining, static methods, and error handling.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "async" },
  },
  {
    slug: "js-async-await",
    file: "3_js_async_await.md",
    title: "Async / Await",
    blurb: "Sequential and parallel flows, iterators, and top-level await.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "async" },
  },
  {
    slug: "js-async-apis",
    file: "3_js_async_apis.md",
    title: "Async APIs",
    blurb: "Timers, fetch, AbortController, and requestIdleCallback.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "async" },
  },
  {
    slug: "js-modules",
    file: "3_js_modules_hub.md",
    title: "Modules",
    blurb: "ES modules — scope, import/export, and dynamic import().",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "additional" },
  },
  {
    slug: "js-modules-overview",
    file: "3_js_modules.md",
    title: "Modules",
    blurb: "Module scope, ESM vs CommonJS, and module scripts in the browser.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "additional" },
    hideFromSubjectNav: true,
    navParentSlug: "js-modules",
  },
  {
    slug: "js-import-export",
    file: "3_js_import_export.md",
    title: "Export and Import",
    blurb: "Named and default export/import, re-exports, and live bindings.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "additional" },
    hideFromSubjectNav: true,
    navParentSlug: "js-modules",
  },
  {
    slug: "js-dynamic-import",
    file: "3_js_dynamic_import.md",
    title: "Dynamic imports",
    blurb: "Lazy loading with import(), code splitting, and conditional paths.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "additional" },
    hideFromSubjectNav: true,
    navParentSlug: "js-modules",
  },
  {
    slug: "js-extra",
    file: "3_js_extra.md",
    title: "Intl API",
    blurb: "Intl, RegExp, Signals (TC39), and eval.",
    track: "frontend",
    grouping: { subject: "javascript", cluster: "additional" },
  },
  grouped(
    "js-interview",
    "3_js_interview.md",
    "Interview",
    "Devinterview.io Q&A plus GreatFrontEnd import (#gfe-javascript-import).",
    "frontend",
    "javascript",
    "interview",
  ),

  grouped(
    "ts-basics",
    "5_ts_basics.md",
    "The Basics",
    "tsconfig, declaration files, and intro for JavaScript programmers.",
    "frontend",
    "typescript",
    "basics",
  ),
  grouped(
    "ts-compiler-fundamentals",
    "5_ts_compiler_fundamentals.md",
    "Compiler fundamentals",
    "Static type-checking, tsc, emit behavior, explicit types, and downleveling.",
    "frontend",
    "typescript",
    "compiler-fundamentals",
  ),
  grouped(
    "ts-narrowing",
    "5_ts_narrowing.md",
    "Narrowing types",
    "Control-flow analysis and type guards.",
    "frontend",
    "typescript",
    "narrowing-types",
  ),
  grouped(
    "ts-functions",
    "5_ts_functions.md",
    "Functions",
    "Function types, generics, parameters, overloads, and this.",
    "frontend",
    "typescript",
    "functions",
  ),
  grouped(
    "ts-objects",
    "5_ts_objects.md",
    "Object Types",
    "Object shapes, interfaces, optional properties, and tuples.",
    "frontend",
    "typescript",
    "object-types",
  ),
  grouped(
    "ts-type-manipulation",
    "5_ts_type_manipulation.md",
    "Type Manipulation",
    "Generics, keyof, typeof, conditional and mapped types.",
    "frontend",
    "typescript",
    "type-manipulation",
  ),
  grouped(
    "ts-api-contracts",
    "5_ts_api_contracts.md",
    "API contracts",
    "OpenAPI codegen, Zod, typed HTTP clients, and contract drift.",
    "frontend",
    "typescript",
    "api-contracts",
  ),
  grouped(
    "ts-utility-types",
    "5_ts_utility_types.md",
    "Utility Types",
    "Built-in utility types — catalog hub with sectioned topics.",
    "frontend",
    "typescript",
    "utility-types",
  ),
  grouped(
    "ts-utility-object",
    "5_ts_utility_object.md",
    "Object utilities",
    "Partial, Required, Readonly, Record, Pick, and Omit.",
    "frontend",
    "typescript",
    "utility-object",
  ),
  grouped(
    "ts-utility-union-function",
    "5_ts_utility_union_function.md",
    "Unions & functions",
    "Exclude, Extract, ReturnType, Awaited, and string operators.",
    "frontend",
    "typescript",
    "utility-union-function",
  ),
  grouped(
    "ts-classes",
    "5_ts_classes.md",
    "Classes",
    "Fields, visibility, inheritance, implements, and abstract classes.",
    "frontend",
    "typescript",
    "classes",
  ),
  grouped(
    "ts-modules",
    "5_ts_modules.md",
    "Modules",
    "ES modules, import/export, and module resolution.",
    "frontend",
    "typescript",
    "modules",
  ),
  grouped(
    "ts-types",
    "5_ts_types.md",
    "Types",
    "Type catalog hub — index of all everyday type forms.",
    "frontend",
    "typescript",
    "types",
  ),
  grouped(
    "ts-types-values",
    "5_ts_types_values.md",
    "Types — Values",
    "Primitives, arrays, null, and undefined.",
    "frontend",
    "typescript",
    "types-values",
    { hideFromSubjectNav: true },
  ),
  grouped(
    "ts-types-shapes",
    "5_ts_types_shapes.md",
    "Types — Object shapes",
    "Inline objects, interfaces, type aliases, and type vs interface.",
    "frontend",
    "typescript",
    "types-shapes",
    { hideFromSubjectNav: true },
  ),
  grouped(
    "ts-types-combining",
    "5_ts_types_combining.md",
    "Types — Combining types",
    "Union types, literal types, and enums.",
    "frontend",
    "typescript",
    "types-combining",
    { hideFromSubjectNav: true },
  ),
  grouped(
    "ts-types-safety",
    "5_ts_types_safety.md",
    "Types — Safety",
    "any and unknown.",
    "frontend",
    "typescript",
    "types-safety",
    { hideFromSubjectNav: true },
  ),
  grouped(
    "ts-types-code",
    "5_ts_types_code.md",
    "Types in code",
    "Type annotations, assertions, and everyday function types.",
    "frontend",
    "typescript",
    "types-code",
    { hideFromSubjectNav: true },
  ),
  grouped(
    "ts-cheat-sheets",
    "5_ts_cheat_sheets.md",
    "Cheat Sheets",
    "Quick-reference cards and interview memorization checklist.",
    "frontend",
    "typescript",
    "cheat-sheets",
  ),
  grouped(
    "ts-decorators",
    "5_ts_decorators.md",
    "Decorators",
    "Stage 2 and stage 3 decorators for classes and members.",
    "frontend",
    "typescript",
    "decorators",
  ),
  grouped(
    "ts-declaration-merging",
    "5_ts_declaration_merging.md",
    "Declaration Merging",
    "Interface, namespace, class, and enum merging.",
    "frontend",
    "typescript",
    "declaration-merging",
  ),
  grouped(
    "ts-enums",
    "5_ts_enums.md",
    "Enums",
    "Numeric and string enums, const enums, and as const alternatives.",
    "frontend",
    "typescript",
    "enums",
  ),
  grouped(
    "ts-iterators",
    "5_ts_iterators.md",
    "Iterators and Generators",
    "Symbol.iterator, iterables, generators, and for..of.",
    "frontend",
    "typescript",
    "iterators",
  ),
  grouped(
    "ts-jsx",
    "5_ts_jsx.md",
    "JSX",
    "JSX in .tsx, intrinsic elements, and component typing.",
    "frontend",
    "typescript",
    "jsx",
  ),
  grouped(
    "ts-mixins",
    "5_ts_mixins.md",
    "Mixins",
    "Compose classes from partial building blocks.",
    "frontend",
    "typescript",
    "mixins",
  ),
  grouped(
    "ts-namespaces",
    "5_ts_namespaces.md",
    "Namespaces",
    "Legacy namespace organization and ambient declarations.",
    "frontend",
    "typescript",
    "namespaces",
  ),
  grouped(
    "ts-namespaces-modules",
    "5_ts_namespaces_modules.md",
    "Namespaces and Modules",
    "When to use ES modules vs legacy namespaces.",
    "frontend",
    "typescript",
    "namespaces-modules",
  ),
  grouped(
    "ts-symbols",
    "5_ts_symbols.md",
    "Symbols",
    "Unique primitive keys and unique symbol types.",
    "frontend",
    "typescript",
    "symbols",
  ),
  grouped(
    "ts-triple-slash",
    "5_ts_triple_slash.md",
    "Triple-Slash Directives",
    "Compiler directives, ambient declarations, and declare.",
    "frontend",
    "typescript",
    "triple-slash",
  ),
  grouped(
    "ts-type-compatibility",
    "5_ts_type_compatibility.md",
    "Type Compatibility",
    "Structural subtyping, assignability, and variance.",
    "frontend",
    "typescript",
    "type-compatibility",
  ),
  grouped(
    "ts-type-inference",
    "5_ts_type_inference.md",
    "Type Inference",
    "Best common type, contextual typing, and inference.",
    "frontend",
    "typescript",
    "type-inference",
  ),
  grouped(
    "ts-variable-declaration",
    "5_ts_variable_declaration.md",
    "Variable Declaration",
    "var vs let vs const and destructuring with types.",
    "frontend",
    "typescript",
    "variable-declaration",
  ),
  grouped(
    "ts-interview",
    "5_ts_interview.md",
    "Interview",
    "TypeScript interview questions, answers not filled in.",
    "frontend",
    "typescript",
    "interview",
  ),
  grouped(
    "react-core",
    "4_react_core.md",
    "Core",
    "Library model, rendering, JSX, and state.",
    "frontend",
    "react",
    "core",
  ),
  grouped(
    "react-hooks",
    "4_react_hooks.md",
    "Hooks",
    "Hooks reference; GFE hooks Q&A at #gfe-hooks-import.",
    "frontend",
    "react",
    "hooks",
  ),
  grouped(
    "react-components",
    "4_react_components.md",
    "Components",
    "Built-in Fragment, Profiler, StrictMode, Suspense, Activity, ViewTransition.",
    "frontend",
    "react",
    "components",
  ),
  grouped(
    "react-apis",
    "4_react_apis.md",
    "APIs",
    "React APIs plus react-dom Client, Server, and Static entry points.",
    "frontend",
    "react",
    "apis",
  ),
  grouped(
    "react-rsc",
    "4_react_rsc.md",
    "React Server Components",
    "Server Components, Server Functions, and RSC directives ('use client', 'use server').",
    "frontend",
    "react",
    "rsc",
  ),
  grouped(
    "react-server",
    "4_react_server.md",
    "React 19",
    "React 19 APIs, SSR, and React Server Components.",
    "frontend",
    "react",
    "react-19",
  ),
  grouped(
    "react-architecture",
    "4_react_architecture.md",
    "Architecture",
    "Atomic, FSD, Bulletproof React, slices, MFE, and monorepo layout.",
    "frontend",
    "react",
    "architecture",
  ),
  grouped(
    "react-ecosystem",
    "4_react_ecosystem.md",
    "Ecosystem",
    "Libraries, data fetching, styling, performance, and legacy.",
    "frontend",
    "react",
    "ecosystem",
  ),
  grouped(
    "react-build",
    "4_react_build.md",
    "Build tooling",
    "Vite and Webpack for React — config, code splitting, tree shaking.",
    "frontend",
    "react",
    "other",
  ),
  grouped(
    "react-testing",
    "4_react_testing.md",
    "Testing",
    "Jest, React Testing Library, test pyramid, Playwright/Cypress.",
    "frontend",
    "react",
    "other",
  ),
  grouped(
    "react-api-client",
    "4_react_api_client.md",
    "REST API client",
    "fetch, axios, error handling, and TanStack Query / RTK caching.",
    "frontend",
    "react",
    "other",
  ),
  grouped(
    "react-backend-integration",
    "4_react_backend_integration.md",
    "Backend integration",
    "Microservices, API gateway, BFF, contracts, and partial failure.",
    "frontend",
    "react",
    "other",
  ),
  grouped(
    "react-observability",
    "4_react_observability.md",
    "Observability",
    "Sentry, browser logging, RUM, and CI source maps.",
    "frontend",
    "react",
    "other",
  ),
  grouped(
    "react-platforms",
    "4_react_platforms.md",
    "Web & mobile platforms",
    "SPA, MPA, SSR, PWA, and React Native vs native.",
    "frontend",
    "react",
    "other",
  ),
  grouped(
    "react-redux",
    "4_react_redux.md",
    "Redux",
    "Redux Toolkit, global client state, and RTK Query.",
    "frontend",
    "react",
    "ecosystem",
  ),
  grouped(
    "react-tanstack",
    "4_react_tanstack.md",
    "TanStack",
    "TanStack Query, Router, Table, Virtual, Form, and ecosystem tools.",
    "frontend",
    "react",
    "ecosystem",
  ),
  grouped(
    "react-advanced-patterns",
    "4_react_patterns.md",
    "Patterns",
    "Composition, state placement, compound components, and memoization habits.",
    "frontend",
    "react",
    "advanced",
  ),
  grouped(
    "react-advanced-algorithms",
    "4_react_algorithms.md",
    "Algorithms",
    "Debouncing, optimistic updates, pagination, and list rendering in practice.",
    "frontend",
    "react",
    "advanced",
  ),
  grouped(
    "react-advanced-performance",
    "4_react_perf.md",
    "Performance",
    "Profiling, waterfalls, code splitting, and render discipline.",
    "frontend",
    "react",
    "advanced",
  ),
  grouped(
    "react-advanced-concurrent",
    "4_react_concurrent.md",
    "Concurrent UI",
    "Transitions, deferred values, and Suspense navigation UX.",
    "frontend",
    "react",
    "advanced",
  ),
  grouped(
    "react-advanced-resilience",
    "4_react_resilience.md",
    "Resilience",
    "Error boundaries, retries, reset keys, and route-level recovery.",
    "frontend",
    "react",
    "advanced",
  ),
  grouped(
    "react-machine-coding",
    "4_react_machine_coding.md",
    "Machine coding",
    "GFE filterable list, async UI, races, debounce — ~3 YOE machine coding.",
    "frontend",
    "react",
    "advanced",
  ),
  grouped(
    "react-interview",
    "4_react_interview.md",
    "Interview",
    "Devinterview.io Q&A plus GreatFrontEnd import (#gfe-react-import).",
    "frontend",
    "react",
    "interview",
  ),
  grouped(
    "react-machine-coding-interview",
    "4_react_machine_coding_interview.md",
    "Machine coding",
    "One Q&A per GFE machine coding section (~3 years).",
    "frontend",
    "react",
    "interview",
  ),
  grouped(
    "redux-questions",
    "4_react_redux_interview.md",
    "Redux",
    "Devinterview.io Q&A plus GFE Redux import (#gfe-redux-import).",
    "frontend",
    "react",
    "interview",
  ),
  grouped(
    "react-native-interview",
    "4_react_native_interview.md",
    "React Native",
    "React Native interview questions, answers not filled in.",
    "frontend",
    "react",
    "interview",
  ),
  grouped(
    "nextjs-core",
    "4_nextjs_core.md",
    "Core",
    "Framework model and design principles.",
    "frontend",
    "nextjs",
    "core",
  ),
  grouped(
    "nextjs-rendering",
    "4_nextjs_rendering.md",
    "Rendering",
    "Rendering strategies, Server/Client boundaries, and streaming.",
    "frontend",
    "nextjs",
    "rendering",
  ),
  grouped(
    "nextjs-data",
    "4_nextjs_data.md",
    "Data",
    "Fetching, caching, revalidation, Server Actions, and Route Handlers.",
    "frontend",
    "nextjs",
    "data",
  ),
  grouped(
    "nextjs-routing",
    "4_nextjs_routing.md",
    "Routing",
    "App Router, file-based routes, and navigation.",
    "frontend",
    "nextjs",
    "routing",
  ),
  grouped(
    "nextjs-a11y-seo",
    "4_nextjs_a11y_seo.md",
    "Accessibility, SEO & metadata",
    "Metadata API, sitemaps, robots, structured data, and accessible pages.",
    "frontend",
    "nextjs",
    "a11y-seo",
  ),
  grouped(
    "nextjs-optimizations",
    "4_nextjs_optimizations.md",
    "Optimizations",
    "Images, fonts, scripts, bundling, and Core Web Vitals.",
    "frontend",
    "nextjs",
    "optimizations",
  ),
  grouped(
    "nextjs-platform",
    "4_nextjs_platform.md",
    "Platform",
    "Proxy, config, Vercel, migration, and debugging.",
    "frontend",
    "nextjs",
    "platform",
  ),
  grouped(
    "nextjs-interview",
    "4_nextjs_interview.md",
    "Interview",
    "Next.js interview questions, answers not filled in.",
    "frontend",
    "nextjs",
    "interview",
  ),
  grouped(
    "web-api-core",
    "6_web_api_core.md",
    "Internet",
    "Internet, DNS, and how the web stack fits together.",
    "frontend",
    "web-api",
    "core",
  ),
  grouped(
    "web-api-http",
    "6_web_api_http.md",
    "HTTP",
    "HTTP, HTTPS, TLS, caching, CORS, and URL anatomy.",
    "frontend",
    "web-api",
    "core",
  ),
  grouped(
    "web-api-performance",
    "6_web_api_performance.md",
    "Performance",
    "Loading metrics, resource hints, and browser performance APIs.",
    "frontend",
    "web-api",
    "core",
  ),
  grouped(
    "web-api-rest",
    "6_web_api_rest.md",
    "API styles",
    "REST, XML, SOAP, RPC, tRPC, and how they differ.",
    "frontend",
    "web-api",
    "protocols",
  ),
  grouped(
    "web-api-auth",
    "6_web_api_auth.md",
    "Auth & storage",
    "AuthN/AuthZ, sessions, JWT, OAuth, cookies, and storage.",
    "frontend",
    "web-api",
    "protocols",
  ),
  grouped(
    "web-api-apps",
    "6_web_api_apps.md",
    "Apps",
    "Protocols, real-time, and types of web apps.",
    "frontend",
    "web-api",
    "apps",
  ),
  grouped(
    "web-api-interview",
    "6_web_api_interview.md",
    "Interview",
    "Interview Q&A for HTTP and Web APIs.",
    "frontend",
    "web-api",
    "interview",
  ),
  grouped(
    "web-api-rest-fresher-interview",
    "6_web_api_rest_fresher_interview.md",
    "REST (freshers)",
    "GFE REST API Q&A for frontend freshers (on Interview page).",
    "frontend",
    "web-api",
    "interview",
    { hideFromSubjectNav: true },
  ),
  grouped(
    "web-api-websockets",
    "6_web_api_websockets_interview.md",
    "WebSockets",
    "WebSocket interview questions, answers not filled in.",
    "frontend",
    "web-api",
    "interview",
  ),
  grouped(
    "web-api-pwa",
    "6_web_api_pwa_interview.md",
    "PWA",
    "PWA interview questions, answers not filled in.",
    "frontend",
    "web-api",
    "interview",
  ),
  grouped(
    "vue-core",
    "4_vue_core.md",
    "Basics",
    "Library model, templates, reactivity, and state.",
    "frontend",
    "vue-nuxt",
    "core",
  ),
  grouped(
    "vue-composition",
    "4_vue_composition.md",
    "Composition",
    "Composition API, composables, and script setup.",
    "frontend",
    "vue-nuxt",
    "core",
  ),
  grouped(
    "vue-ssr",
    "4_vue_ssr.md",
    "SSR",
    "Server rendering, hydration, and Vue 3.5+ features.",
    "frontend",
    "vue-nuxt",
    "vue-ssr",
  ),
  grouped(
    "vue-ecosystem",
    "4_vue_ecosystem.md",
    "Ecosystem",
    "Router, Pinia, Vite, performance, and migration.",
    "frontend",
    "vue-nuxt",
    "ecosystem",
  ),
  grouped(
    "vue-interview",
    "4_vue_interview.md",
    "Interview",
    "Interview Q&A and coding tasks.",
    "frontend",
    "vue-nuxt",
    "interview",
  ),
  grouped(
    "angular-hub",
    "4_angular.md",
    "Angular",
    "Angular platform hub (hidden nav).",
    "frontend",
    "vue-nuxt",
    "angular-core",
    { hideFromSubjectNav: true },
  ),
  grouped(
    "angular-core",
    "4_angular_core.md",
    "Basics",
    "Components, templates, lifecycle, and data binding.",
    "frontend",
    "vue-nuxt",
    "angular-core",
    { hideFromSubjectNav: true, navParentSlug: "angular-hub" },
  ),
  grouped(
    "angular-platform",
    "4_angular_platform.md",
    "Platform",
    "Change detection, NgZone, DI, AOT, and Ivy.",
    "frontend",
    "vue-nuxt",
    "angular-platform",
    { hideFromSubjectNav: true, navParentSlug: "angular-hub" },
  ),
  grouped(
    "angular-ecosystem",
    "4_angular_ecosystem.md",
    "Ecosystem",
    "Router, forms, HttpClient, RxJS, and patterns.",
    "frontend",
    "vue-nuxt",
    "angular-ecosystem",
    { hideFromSubjectNav: true, navParentSlug: "angular-hub" },
  ),
  grouped(
    "angular-interview",
    "4_angular_interview.md",
    "Interview",
    "Angular Q&A, RU index; GFE basics at #gfe-angular-import.",
    "frontend",
    "vue-nuxt",
    "angular-interview",
    { hideFromSubjectNav: true, navParentSlug: "angular-hub" },
  ),
  grouped(
    "nuxt-core",
    "4_nuxt_core.md",
    "Core",
    "Framework model, rendering, and streaming.",
    "frontend",
    "vue-nuxt",
    "nuxt-core",
  ),
  grouped(
    "nuxt-data",
    "4_nuxt_data.md",
    "Data",
    "useFetch, useAsyncData, caching, and server routes.",
    "frontend",
    "vue-nuxt",
    "nuxt-data",
  ),
  grouped(
    "nuxt-routing",
    "4_nuxt_routing.md",
    "Routing",
    "File-based routes, layouts, middleware, and SEO.",
    "frontend",
    "vue-nuxt",
    "nuxt-additional",
  ),
  grouped(
    "nuxt-platform",
    "4_nuxt_platform.md",
    "Platform",
    "Nitro, modules, config, deployment, and debugging.",
    "frontend",
    "vue-nuxt",
    "nuxt-additional",
  ),
  grouped(
    "nuxt-interview",
    "4_nuxt_interview.md",
    "Interview",
    "Interview Q&A and coding tasks.",
    "frontend",
    "vue-nuxt",
    "nuxt-interview",
  ),
  grouped(
    "nodejs-core",
    "8_nodejs_core.md",
    "Core",
    "V8, event loop, streams, buffers, and runtime fundamentals.",
    "backend",
    "nodejs",
    "core",
  ),
  grouped(
    "nodejs-modules",
    "8_nodejs_modules.md",
    "Modules",
    "Package managers, CommonJS/ESM, and built-in modules.",
    "backend",
    "nodejs",
    "modules",
  ),
  grouped(
    "nodejs-http",
    "8_nodejs_http.md",
    "HTTP",
    "Express, auth, validation, Koa, NestJS, and runtime choice.",
    "backend",
    "nodejs",
    "http",
  ),
  grouped(
    "nodejs-additional",
    "8_nodejs_process.md",
    "Additional",
    "child_process, cluster, workers, and real-time servers.",
    "backend",
    "nodejs",
    "additional",
  ),
  grouped(
    "nodejs-interview",
    "8_nodejs_interview.md",
    "Interview",
    "Node.js interview questions, answers not filled in.",
    "backend",
    "nodejs",
    "interview",
  ),
  grouped(
    "express-questions",
    "8_express_interview.md",
    "Express",
    "Express.js interview questions, answers not filled in.",
    "backend",
    "nodejs",
    "interview",
  ),
  grouped(
    "database-foundations",
    "9_database_core.md",
    "Core",
    "ACID, CAP, transactions, and normalization.",
    "databases",
    "database",
    "core",
  ),
  grouped(
    "database-sql",
    "9_database_sql.md",
    "SQL",
    "SQL language, schema, joins, objects, indexes, and PostgreSQL.",
    "databases",
    "database",
    "sql",
  ),
  grouped(
    "database-nosql-core",
    "9_database_nosql_core.md",
    "Intro",
    "NoSQL types, selection matrix, and Elasticsearch.",
    "databases",
    "database",
    "nosql",
  ),
  grouped(
    "database-mongodb",
    "9_database_mongodb.md",
    "MongoDB",
    "Documents, aggregation, and Mongoose.",
    "databases",
    "database",
    "nosql",
  ),
  grouped(
    "database-redis",
    "9_database_redis.md",
    "Redis",
    "Cache, sessions, data structures, and TTL.",
    "databases",
    "database",
    "nosql",
  ),
  grouped(
    "database-clickhouse",
    "9_database_clickhouse.md",
    "ClickHouse",
    "Column-store OLAP, analytics, and fast aggregates.",
    "databases",
    "database",
    "nosql",
  ),
  grouped(
    "database-orm",
    "9_database_orm.md",
    "ORM",
    "Prisma, Sequelize, Knex, Drizzle, and query builders.",
    "databases",
    "database",
    "orm",
  ),
  grouped(
    "database-additional",
    "9_database_additional.md",
    "Additional",
    "Replication, sharding, caching, and OLTP scaling.",
    "databases",
    "database",
    "additional",
  ),
  grouped(
    "database-interview",
    "9_database_interview.md",
    "Interview",
    "SQL interview questions, answers not filled in.",
    "databases",
    "database",
    "interview",
  ),
  grouped(
    "redis-interview",
    "17_redis_interview.md",
    "Redis",
    "Redis interview questions, answers not filled in.",
    "databases",
    "database",
    "interview",
  ),
  grouped(
    "message-broker-core",
    "12_message_broker_core.md",
    "Message broker",
    "Broker fundamentals, queue vs log, and broker selection.",
    "advanced",
    "message-broker",
    "core",
  ),
  grouped(
    "message-broker-kafka",
    "12_message_broker_kafka.md",
    "Kafka",
    "Topics, partitions, consumer groups, and event streaming.",
    "advanced",
    "message-broker",
    "brokers",
  ),
  grouped(
    "message-broker-rabbitmq",
    "12_message_broker_rabbitmq.md",
    "RabbitMQ",
    "AMQP exchanges, queues, routing, and task queues.",
    "advanced",
    "message-broker",
    "brokers",
  ),
  grouped(
    "message-broker-nats",
    "12_message_broker_nats.md",
    "NATS",
    "Subjects, pub/sub, request-reply, and JetStream.",
    "advanced",
    "message-broker",
    "brokers",
  ),
  grouped(
    "cloud-core",
    "16_cloud_core.md",
    "Cloud services",
    "IaaS/PaaS/SaaS, regions, shared responsibility, and provider comparison.",
    "advanced",
    "cloud",
    "core",
  ),
  grouped(
    "cloud-aws",
    "16_cloud_aws.md",
    "AWS",
    "EC2, S3, RDS, Lambda, SQS, and common AWS services.",
    "advanced",
    "cloud",
    "providers",
  ),
  grouped(
    "cloud-gcp",
    "16_cloud_gcp.md",
    "GCP",
    "Compute Engine, Cloud Storage, Cloud SQL, Cloud Run, Pub/Sub.",
    "advanced",
    "cloud",
    "providers",
  ),
  grouped(
    "cloud-azure",
    "16_cloud_azure.md",
    "Azure",
    "VMs, Blob Storage, Azure SQL, Functions, and Service Bus.",
    "advanced",
    "cloud",
    "providers",
  ),
  grouped(
    "go-interview",
    "17_go_interview.md",
    "Go",
    "Go interview questions, answers not filled in.",
    "backend",
    "backend-languages",
    "interview",
  ),
  grouped(
    "scala-interview",
    "17_scala_interview.md",
    "Scala",
    "Scala interview questions, answers not filled in.",
    "backend",
    "backend-languages",
    "interview",
  ),
  grouped(
    "git-core",
    "0_git_core.md",
    "Core",
    "Objects, commits, and everyday workflow.",
    "other",
    "git",
    "core",
  ),
  grouped(
    "git-branching",
    "0_git_branching.md",
    "Branching",
    "Branches, merges, remotes, and collaboration.",
    "other",
    "git",
    "branching",
  ),
  grouped(
    "git-team",
    "0_git_team.md",
    "Team",
    "Recovery, team practices, hooks, and advanced Git.",
    "other",
    "git",
    "team",
  ),
  grouped(
    "git-interview",
    "0_git_interview.md",
    "Interview",
    "Git interview questions, answers not filled in.",
    "other",
    "git",
    "interview",
  ),
  grouped(
    "computer-science",
    "7_special_cs.md",
    "Intro",
    "What computation is, plus programming paradigms and logic programming.",
    "computer-science",
    "intro",
    "intro",
  ),
  {
    slug: "special-interview",
    file: "7_special_interview.md",
    title: "Interview leftovers",
    blurb:
      "Q&A and leftover tooling notes that still sit outside subject interviews.",
    track: "other",
  },
  grouped(
    "build-ci",
    "10_build_ci.md",
    "CI",
    "CI/CD, package managers, and task runners.",
    "other",
    "build",
    "core",
  ),
  grouped(
    "build-npm",
    "10_build_npm.md",
    "npm & Package Management",
    "npm lockfile, CI, semver, workspaces, supply chain — 16 GFE concepts.",
    "other",
    "build",
    "core",
  ),
  grouped(
    "build-npm-interview",
    "10_build_npm_interview.md",
    "npm — Interview",
    "One Q&A accordion per GreatFrontEnd npm interview question.",
    "other",
    "build",
    "interview",
  ),
  grouped(
    "build-bundlers",
    "10_build_bundlers.md",
    "Bundlers",
    "Transpilers, bundling concepts, bundlers, and code quality.",
    "other",
    "build",
    "core",
  ),
  grouped(
    "build-docker",
    "10_build_docker.md",
    "Docker",
    "Images, containers, Compose, and container lifecycle.",
    "other",
    "build",
    "delivery",
  ),
  grouped(
    "build-infra",
    "10_build_infra.md",
    "Infra",
    "Delivery architecture, Nginx, brokers, and DX tools.",
    "other",
    "build",
    "delivery",
  ),
  grouped(
    "build-interview",
    "10_build_interview.md",
    "Interview",
    "Interview Q&A for build and CI.",
    "other",
    "build",
    "interview",
  ),
  grouped(
    "devops-questions",
    "15_devops_interview.md",
    "DevOps",
    "DevOps interview questions, answers not filled in.",
    "other",
    "build",
    "interview",
  ),
  grouped(
    "sd-core",
    "0_system_design_core.md",
    "Core",
    "Foundations and distributed-systems basics.",
    "computer-science",
    "system-design",
    "core",
  ),
  grouped(
    "sd-architecture",
    "0_system_design_architecture.md",
    "Styles",
    "Deploy topology and where HTML is built.",
    "computer-science",
    "system-design",
    "architecture",
  ),
  grouped(
    "special-architecture",
    "7_special_architecture.md",
    "Architecture patterns",
    "Composition, MVC, layers/DDD, data flow, and frontend structure.",
    "computer-science",
    "system-design",
    "architecture",
  ),
  grouped(
    "special-patterns",
    "7_special_patterns.md",
    "Design patterns",
    "GoF creational, structural, and behavioral patterns.",
    "computer-science",
    "system-design",
    "architecture",
  ),
  grouped(
    "sd-data",
    "0_system_design_data.md",
    "Data",
    "Data, caching, and infrastructure building blocks.",
    "computer-science",
    "system-design",
    "architecture",
  ),
  grouped(
    "solid",
    "7_special_engineering.md",
    "OOP & SOLID",
    "OOP pillars and the five SOLID principles for modules and APIs.",
    "computer-science",
    "system-design",
    "principles",
  ),
  grouped(
    "sd-principles",
    "0_system_design_principles.md",
    "DRY, KISS, YAGNI",
    "Don't Repeat Yourself, Keep It Simple, You Aren't Gonna Need It.",
    "computer-science",
    "system-design",
    "principles",
  ),
  grouped(
    "sd-grasp",
    "0_system_design_grasp.md",
    "GRASP",
    "Nine patterns for assigning responsibilities to objects.",
    "computer-science",
    "system-design",
    "principles",
  ),
  grouped(
    "sd-interview",
    "0_system_design_interview.md",
    "Interview",
    "Interview Q&A for system design.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "oop-questions",
    "7_oop_interview.md",
    "OOP",
    "OOP interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "api-design-questions",
    "0_sd_api_design_interview.md",
    "API Design",
    "API Design interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "databases-questions",
    "0_sd_databases_interview.md",
    "Databases",
    "Databases interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "microservices-questions",
    "0_sd_microservices_interview.md",
    "Microservices",
    "Microservices interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "availability-questions",
    "0_sd_availability_interview.md",
    "Availability & Reliability",
    "Availability & Reliability interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "docker-questions",
    "0_sd_docker_interview.md",
    "Docker",
    "Docker interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "nosql-questions",
    "0_sd_nosql_interview.md",
    "NoSQL",
    "NoSQL interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "caching-questions",
    "0_sd_caching_interview.md",
    "Caching",
    "Caching interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "ddd-questions",
    "0_sd_ddd_interview.md",
    "Domain-Driven Design",
    "Domain-Driven Design interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "reactive-systems-questions",
    "0_sd_reactive_interview.md",
    "Reactive Systems",
    "Reactive Systems interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "reactive-programming-questions",
    "0_sd_reactive_programming_interview.md",
    "Reactive Programming",
    "Reactive Programming interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "cap-theorem-questions",
    "0_sd_cap_interview.md",
    "CAP Theorem",
    "CAP Theorem interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "kubernetes-questions",
    "0_sd_kubernetes_interview.md",
    "Kubernetes",
    "Kubernetes interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "soa-questions",
    "0_sd_soa_interview.md",
    "SOA",
    "SOA interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "concurrency-questions",
    "0_sd_concurrency_interview.md",
    "Concurrency",
    "Concurrency interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "layering-questions",
    "0_sd_layering_interview.md",
    "Layering & Middleware",
    "Layering & Middleware interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "software-architecture-questions",
    "0_sd_architecture_interview.md",
    "Software Architecture",
    "Software Architecture interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "cryptography-questions",
    "0_sd_cryptography_interview.md",
    "Cryptography",
    "Cryptography interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "load-balancing-questions",
    "0_sd_load_balancing_interview.md",
    "Load Balancing",
    "Load Balancing interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "xml-questions",
    "0_sd_xml_interview.md",
    "XML",
    "XML interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "hadoop-questions",
    "0_sd_hadoop_interview.md",
    "Hadoop",
    "Hadoop interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "spark-questions",
    "0_sd_spark_interview.md",
    "Apache Spark",
    "Apache Spark interview questions, answers not filled in.",
    "computer-science",
    "system-design",
    "interview",
  ),
  grouped(
    "algorithms-core",
    "7_special_algorithms_core.md",
    "Big O",
    "Algorithm basics and complexity analysis.",
    "computer-science",
    "algorithms",
    "big-o",
  ),
  grouped(
    "algorithms-common",
    "7_special_algorithms_common.md",
    "Intro",
    "Sorting, search, graph traversal, and classic algorithm choices.",
    "computer-science",
    "algorithms",
    "algorithms",
  ),
  grouped(
    "algorithms-patterns",
    "7_special_algorithms_patterns.md",
    "Patterns",
    "Two pointers, sliding window, and greedy vs DP decisions.",
    "computer-science",
    "algorithms",
    "patterns",
  ),
  grouped(
    "divide-conquer-questions",
    "7_algo_divide_conquer_interview.md",
    "Divide & Conquer",
    "Divide & Conquer interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "sorting-questions",
    "7_algo_sorting_interview.md",
    "Sorting Algorithms",
    "Sorting Algorithms interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "dynamic-programming-questions",
    "7_algo_dp_interview.md",
    "Dynamic Programming",
    "Dynamic Programming interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "big-o-questions",
    "7_algo_big_o_interview.md",
    "Big-O Notation",
    "Big-O Notation interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "fibonacci-questions",
    "7_algo_fibonacci_interview.md",
    "Fibonacci Sequence",
    "Fibonacci Sequence interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "bit-manipulation-questions",
    "7_algo_bits_interview.md",
    "Bit Manipulation",
    "Bit Manipulation interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "graph-questions",
    "7_algo_graphs_interview.md",
    "Graph Theory",
    "Graph Theory interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "recursion-questions",
    "7_algo_recursion_interview.md",
    "Recursion",
    "Recursion interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "searching-questions",
    "7_algo_searching_interview.md",
    "Searching Algorithms",
    "Searching Algorithms interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "greedy-questions",
    "7_algo_greedy_interview.md",
    "Greedy Algorithms",
    "Greedy Algorithms interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "blockchain-questions",
    "7_algo_blockchain_interview.md",
    "Blockchain",
    "Blockchain interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "backtracking-questions",
    "7_algo_backtracking_interview.md",
    "Backtracking",
    "Backtracking interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "genetic-algorithms-questions",
    "7_algo_genetic_interview.md",
    "Genetic Algorithms",
    "Genetic Algorithms interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "linear-algebra-questions",
    "7_algo_linear_algebra_interview.md",
    "Linear Algebra",
    "Linear Algebra interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "probability-questions",
    "7_algo_probability_interview.md",
    "Probability",
    "Probability interview questions, answers not filled in.",
    "computer-science",
    "algorithms",
    "interview",
  ),
  grouped(
    "data-structures-linear",
    "7_special_data_structures_linear.md",
    "Linear",
    "Index-based arrays, LIFO stacks, FIFO queues, unique sets, and key–value maps — with Big-O costs and JavaScript gotchas like O(n) array.shift().",
    "computer-science",
    "data-structures",
    "linear",
  ),
  grouped(
    "data-structures-trees",
    "7_special_data_structures_trees.md",
    "Trees & graphs",
    "Binary trees, BFS/DFS traversal, graph representations, and tries for prefix search — including recursive vs iterative trade-offs.",
    "computer-science",
    "data-structures",
    "trees",
  ),
  grouped(
    "data-structures-advanced",
    "7_special_data_structures_advanced.md",
    "Hash & heap",
    "Hash tables for average O(1) lookup, binary heaps for dynamic min/max, and how the DOM maps to trees and node lists.",
    "computer-science",
    "data-structures",
    "advanced",
  ),
  grouped(
    "arrays-questions",
    "7_ds_arrays_interview.md",
    "Arrays",
    "Arrays interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "hash-tables-questions",
    "7_ds_hash_tables_interview.md",
    "Hash Tables",
    "Hash Tables interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "stacks-questions",
    "7_ds_stacks_interview.md",
    "Stacks",
    "Stacks interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "heaps-maps-questions",
    "7_ds_heaps_maps_interview.md",
    "Heaps and Maps",
    "Heaps and Maps interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "binary-tree-questions",
    "7_ds_binary_tree_interview.md",
    "Binary Tree",
    "Binary Tree interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "linked-lists-questions",
    "7_ds_linked_lists_interview.md",
    "Linked Lists",
    "Linked Lists interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "strings-questions",
    "7_ds_strings_interview.md",
    "Strings",
    "Strings interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "trees-questions",
    "7_ds_trees_interview.md",
    "Tree Data Structure",
    "Tree Data Structure interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "queues-questions",
    "7_ds_queues_interview.md",
    "Queues",
    "Queues interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "trie-questions",
    "7_ds_tries_interview.md",
    "Trie",
    "Trie interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "data-structures-questions",
    "7_ds_overview_interview.md",
    "Data Structures",
    "Data Structures interview questions, answers not filled in.",
    "computer-science",
    "data-structures",
    "interview",
  ),
  grouped(
    "testing-fundamentals",
    "7_special_testing_fundamentals.md",
    "Fundamentals",
    "AAA and the test pyramid.",
    "testing",
    "testing",
    "fundamentals",
  ),
  grouped(
    "testing-layers",
    "7_special_testing_layers.md",
    "Layers",
    "Integration, system, E2E, visual, performance, and security testing.",
    "testing",
    "testing",
    "layers",
  ),
  grouped(
    "testing-practices",
    "7_special_testing_practices.md",
    "Practices",
    "TDD, BDD, test doubles, and making tests easy.",
    "testing",
    "testing",
    "practices",
  ),
  grouped(
    "testing-tooling",
    "7_special_testing_tooling.md",
    "Tooling",
    "Jest, Vitest, RTL, MSW, and code coverage.",
    "testing",
    "testing",
    "tooling",
  ),
  grouped(
    "interview",
    "7_special_testing_interview.md",
    "Interview",
    "Testing interview questions, answers not filled in.",
    "testing",
    "testing",
    "interview",
  ),
  {
    slug: "devops",
    file: "15_devops.md",
    title: "DevOps",
    blurb: "Processes, SSH, Unix jobs, and OpenTelemetry.",
    track: "other",
  },
  grouped(
    "ai",
    "0_ai.md",
    "Workflow",
    "AI-first vs augmented, editors, context window, Context7/Ref, and RTK.",
    "ai",
    "workflow",
    "hub",
  ),
  grouped(
    "ai-engineering",
    "0_ai_engineering.md",
    "Engineering",
    "AI-first developer habits, verification, and spec-driven development (SDD).",
    "ai",
    "engineering",
    "hub",
  ),
  grouped(
    "ai-agentic-sdlc",
    "0_ai_agentic_sdlc.md",
    "Agentic SDLC",
    "Classical SDLC principles and phases, then multi-agent roles, gates, MCP, and lead time.",
    "ai",
    "sdlc",
    "lifecycle",
  ),
  grouped(
    "special-sdlc-phases",
    "7_special_sdlc_phases.md",
    "Phases",
    "Planning through support: six stages and Agile overlap.",
    "ai",
    "sdlc",
    "lifecycle",
  ),
  grouped(
    "special-sdlc",
    "7_special_sdlc.md",
    "Methodologies",
    "Waterfall, Agile, Scrum, and Kanban.",
    "ai",
    "sdlc",
    "lifecycle",
  ),
  grouped(
    "special-sdlc-principles",
    "7_special_sdlc_principles.md",
    "Principles",
    "Cyclicity, quality, transparency, risk, user focus, and systematic delivery.",
    "ai",
    "sdlc",
    "lifecycle",
  ),
  grouped(
    "cursor-core",
    "0_ai_cursor_core.md",
    "Core",
    "Shortcuts, Run Modes, verification loops, and Cursor Directory.",
    "ai",
    "cursor",
    "core",
  ),
  grouped(
    "cursor-skills",
    "0_ai_cursor_skills.md",
    "Skills",
    "Agent Skills: SKILL.md, auto vs slash, paths, and built-ins.",
    "ai",
    "cursor",
    "skills",
  ),
  grouped(
    "cursor-rules",
    "0_ai_cursor_rules.md",
    "Rules",
    "Project, user, team rules, AGENTS.md, and apply modes.",
    "ai",
    "cursor",
    "rules",
  ),
  grouped(
    "cursor-plugins",
    "0_ai_cursor_plugins.md",
    "Plugins",
    "Cursor and Agent plugin formats, MCP, and marketplaces.",
    "ai",
    "cursor",
    "plugins",
  ),
  grouped(
    "cursor-subagents",
    "0_ai_cursor_subagents.md",
    "Subagents",
    "Task delegation, built-in explore/shell/browser, custom .cursor/agents, parallel and resume.",
    "ai",
    "cursor",
    "subagents",
  ),
  grouped(
    "cursor-hooks",
    "0_ai_cursor_hooks.md",
    "Hooks",
    "hooks.json lifecycle scripts: preToolUse, shell, subagent, Tab, and RTK proxy.",
    "ai",
    "cursor",
    "hooks",
  ),
  grouped(
    "cursor-slash",
    "0_ai_cursor_slash.md",
    "Slash commands",
    "How `/` works, custom commands, and the most-used built-ins.",
    "ai",
    "cursor",
    "slash",
  ),
  grouped(
    "cursor-questions",
    "0_ai_cursor_questions.md",
    "Questions",
    "Q&A for Cursor skills, rules, plugins, and slash commands.",
    "ai",
    "cursor",
    "questions",
  ),
  {
    slug: "behavior-questions",
    file: "0_behavior_questions.md",
    title: "Behavior questions",
    blurb:
      "Soft-skill and HR interview questions with answer frameworks, traps, and sample answers.",
    track: "behavior",
    hideSidebarConcepts: true,
    hideAnswers: true,
  },
  {
    slug: "engineering-fullstack",
    file: "0_engineering_fullstack.md",
    title: "Full-stack role",
    blurb:
      "Vertical slice, prod triage, Git/CI/Docker/migrations, secrets and access, design patterns — study map with checklists.",
    track: "other",
  },
  {
    slug: "python",
    file: "13_python.md",
    title: "Python",
    blurb: "Python language notes.",
    track: "other",
  },
];

function isInterviewClusterId(clusterId: string): boolean {
  return clusterId === "interview" || clusterId.endsWith("-interview");
}

function tasksClusterIdForInterview(clusterId: string): string {
  return clusterId === "nuxt-interview" ? "nuxt-tasks" : "tasks";
}

function deriveTasksCluster(interview: TopicCluster): TopicCluster {
  return {
    id: tasksClusterIdForInterview(interview.id),
    title: "Tasks",
    blurb: "Coding tasks and live-coding challenges.",
    section: interview.section,
    navAfterSections: interview.navAfterSections,
  };
}

export const SUBJECTS: readonly Subject[] = SUBJECTS_BASE.map((subject) => {
  const additions = subject.clusters
    .filter((cluster) => isInterviewClusterId(cluster.id))
    .map(deriveTasksCluster);
  if (additions.length === 0) {
    return subject;
  }
  return { ...subject, clusters: [...subject.clusters, ...additions] };
});

const INTERVIEW_TASK_TOPICS: Topic[] = TOPICS_BASE.filter(
  (topic) => topic.slug.endsWith("-interview") && topic.grouping,
).map((topic) => {
  const interviewClusterId = topic.grouping!.cluster;
  return {
    slug: `${topic.slug}-tasks`,
    file: topic.file,
    title: "Tasks",
    blurb: "Coding tasks and live-coding challenges.",
    track: topic.track,
    grouping: {
      subject: topic.grouping!.subject,
      cluster: tasksClusterIdForInterview(interviewClusterId),
    },
  };
});

export const TOPICS: readonly Topic[] = [
  ...TOPICS_BASE,
  ...INTERVIEW_TASK_TOPICS,
];

const TOPIC_BY_FILE = new Map(
  TOPICS.filter((topic) => !isInterviewTasksTopic(topic)).map((topic) => [
    topic.file.toLowerCase(),
    topic,
  ]),
);

function assertCatalogGroupings() {
  const topicSlugs = new Set(
    TOPICS.map((topic) => `${topic.track}/${topic.slug}`),
  );
  for (const subject of SUBJECTS) {
    if (topicSlugs.has(`${subject.track}/${subject.slug}`)) {
      throw new Error(`Subject slug collides with a topic: ${subject.slug}`);
    }
  }
  for (const topic of TOPICS) {
    if (!topic.grouping) {
      continue;
    }
    const subject = SUBJECTS.find(
      (item) =>
        item.slug === topic.grouping?.subject && item.track === topic.track,
    );
    if (!subject) {
      throw new Error(
        `Unknown subject for topic ${topic.slug}: ${topic.grouping.subject}`,
      );
    }
    const cluster = subject.clusters.find(
      (item) => item.id === topic.grouping?.cluster,
    );
    if (!cluster) {
      throw new Error(
        `Unknown cluster for topic ${topic.slug}: ${topic.grouping.cluster}`,
      );
    }
  }
  for (const subject of SUBJECTS) {
    if (!subject.sections?.length) {
      continue;
    }
    const sectionIds = new Set(subject.sections.map((section) => section.id));
    for (const cluster of subject.clusters) {
      if (!cluster.section) {
        continue;
      }
      if (!sectionIds.has(cluster.section)) {
        throw new Error(
          `Cluster ${cluster.id} on ${subject.slug} missing valid section`,
        );
      }
    }
  }
}

assertCatalogGroupings();

export function isTrackId(value: string): value is TrackId {
  return (TRACK_IDS as readonly string[]).includes(value);
}

export function getTrack(id: string): Track | undefined {
  return TRACKS.find((track) => track.id === id);
}

export function topicsForTrack(track: TrackId): readonly Topic[] {
  return TOPICS.filter((topic) => topic.track === track);
}

export function leafTopicForTrack(track: TrackId): Topic | undefined {
  const topics = topicsForTrack(track);
  if (topics.length !== 1 || topics[0].grouping) {
    return undefined;
  }
  return topics[0];
}

export function isLeafTopic(topic: Topic): boolean {
  return leafTopicForTrack(topic.track)?.slug === topic.slug;
}

export function isInterviewTasksTopic(topic: Pick<Topic, "slug">): boolean {
  return topic.slug.endsWith("-interview-tasks");
}

export function isInterviewTopic(
  topic: Pick<Topic, "slug" | "title">,
): boolean {
  if (isInterviewTasksTopic(topic)) {
    return false;
  }
  return topic.slug.endsWith("-interview") || topic.title === "Interview";
}

export function getTopic(track: string, slug: string): Topic | undefined {
  return TOPICS.find((topic) => topic.track === track && topic.slug === slug);
}

export function getSubject(track: string, slug: string): Subject | undefined {
  return SUBJECTS.find(
    (subject) => subject.track === track && subject.slug === slug,
  );
}

/** Topic slug whose concepts render on the subject index (e.g. Frontend → Core). */
const SUBJECT_INTRO_TOPIC_SLUG: Partial<Record<string, string>> = {};

export function subjectIntroTopicSlug(subject: Subject): string | undefined {
  return SUBJECT_INTRO_TOPIC_SLUG[`${subject.track}/${subject.slug}`];
}

export function subjectForTrack(track: TrackId): Subject | undefined {
  const subjects = SUBJECTS.filter((subject) => subject.track === track);
  const ungrouped = topicsForTrack(track).filter((topic) => !topic.grouping);
  if (subjects.length === 1 && ungrouped.length === 0) {
    return subjects[0];
  }
  return undefined;
}

export function getCluster(
  subject: Subject,
  clusterId: string,
): TopicCluster | undefined {
  return subject.clusters.find((cluster) => cluster.id === clusterId);
}

export function topicsForCluster(
  subject: Subject,
  clusterId: string,
  options?: { readonly includeHiddenNav?: boolean },
): readonly Topic[] {
  const includeHidden = options?.includeHiddenNav ?? false;
  return TOPICS.filter(
    (topic) =>
      topic.track === subject.track &&
      topic.grouping?.subject === subject.slug &&
      topic.grouping.cluster === clusterId &&
      (includeHidden || !topic.hideFromSubjectNav),
  );
}

export function topicForFile(filename: string): Topic | undefined {
  return TOPIC_BY_FILE.get(filename.toLowerCase());
}

export function hrefForFile(filename: string): string | undefined {
  const topic = topicForFile(filename);
  if (topic) {
    return topicHref(topic);
  }
  return HUB_HREFS[filename.toLowerCase()];
}

/** Sole subject on track — clusters use `/track/cluster`, not `/track/subject/cluster`. */
export function subjectGroupedOnTrackHub(
  track: string,
  subjectSlug: string,
): boolean {
  const subject = getSubject(track, subjectSlug);
  if (!subject) {
    return false;
  }
  return subjectForTrack(subject.track)?.slug === subject.slug;
}

export function groupedClusterPathPrefix(
  track: string,
  subjectSlug: string,
): string {
  if (subjectGroupedOnTrackHub(track, subjectSlug)) {
    return trackHref(track as TrackId);
  }
  return `/${track}/${subjectSlug}`;
}

export function topicHref(topic: Topic): string {
  if (isLeafTopic(topic)) {
    return `/${topic.track}`;
  }
  if (topic.grouping) {
    if (topic.hideFromSubjectNav) {
      return `/${topic.track}/${topic.slug}`;
    }
    const catalogSubject = getSubject(topic.track, topic.grouping.subject);
    if (catalogSubject) {
      const siblings = topicsForCluster(catalogSubject, topic.grouping.cluster);
      if (siblings.length > 1) {
        const hub = siblings[0];
        if (hub && topic.slug !== hub.slug) {
          return `/${topic.track}/${topic.slug}`;
        }
      }
    }
    const { subject, cluster } = topic.grouping;
    const prefix = groupedClusterPathPrefix(topic.track, subject);
    if (subject === cluster) {
      if (subjectGroupedOnTrackHub(topic.track, subject)) {
        return prefix;
      }
      return `/${topic.track}/${subject}`;
    }
    return `${prefix}/${cluster}`;
  }
  return `/${topic.track}/${topic.slug}`;
}

export {
  getGroupedTopic,
  groupedTopicHref,
  groupedTopicLegacyRedirects,
  groupedTopicRouteParams,
  isCollapsedGroupedTopic,
  soleSubjectGroupedCanonicalRedirects,
  topicFromConspectSegments,
} from "./topicPath";
export { unprefixedHandbookSectionRedirects } from "./unprefixedSectionRedirects";

/** Interviews section URL when conspect uses the short leaf path `/${track}`. */
export function leafTopicInterviewsHref(topic: Topic): string | null {
  if (!isLeafTopic(topic)) {
    return null;
  }
  return `/${topic.track}/${topic.slug}`;
}

export function subjectHref(subject: Subject): string {
  if (subjectForTrack(subject.track)?.slug === subject.slug) {
    return trackHref(subject.track);
  }
  return `/${subject.track}/${subject.slug}`;
}

export function clusterHref(subject: Subject, cluster: TopicCluster): string {
  return `${subjectHref(subject)}#${cluster.id}`;
}

function navChildTopicsForParent(
  subject: Subject,
  clusterId: string,
  parentSlug: string,
): readonly Topic[] {
  return TOPICS.filter(
    (topic) =>
      topic.track === subject.track &&
      topic.grouping?.subject === subject.slug &&
      topic.grouping.cluster === clusterId &&
      topic.navParentSlug === parentSlug,
  );
}

/** Child topics nested under a nav hub (e.g. Browser → Document, Events, …). */
export function navChildBrowseCards(topic: Topic): readonly BrowseCard[] {
  if (!topic.grouping) {
    return [];
  }
  const subject = getSubject(topic.track, topic.grouping.subject);
  if (!subject) {
    return [];
  }
  return navChildTopicsForParent(
    subject,
    topic.grouping.cluster,
    topic.slug,
  ).map((child) => ({
    href: topicHref(child),
    title: child.title,
    description: child.blurb,
  }));
}

export function isNavHubTopic(topic: Topic): boolean {
  if (isInterviewTopic(topic)) {
    return false;
  }
  return navChildBrowseCards(topic).length > 0;
}

function clusterHubWithNavChildren(
  subject: Subject,
  clusterId: string,
): Topic | undefined {
  const visible = topicsForCluster(subject, clusterId);
  if (visible.length !== 1) {
    return undefined;
  }
  const hub = visible[0];
  if (navChildTopicsForParent(subject, clusterId, hub.slug).length === 0) {
    return undefined;
  }
  return hub;
}

/** Multi-topic cluster whose first grouped route is `/…/subject/cluster` (e.g. Architecture). */
export function multiTopicClusterIndexTopic(
  subject: Subject,
  cluster: TopicCluster,
): Topic | undefined {
  if (isTrackQuestionCluster(cluster.id)) {
    return undefined;
  }
  const topics = topicsForCluster(subject, cluster.id);
  if (topics.length <= 1) {
    return undefined;
  }
  const clusterPage = `${groupedClusterPathPrefix(subject.track, subject.slug)}/${cluster.id}`;
  return topics.find((topic) => topicHref(topic) === clusterPage);
}

/** When a cluster has a dedicated index URL, replace `#cluster` on the subject hub. */
export function canonicalClusterHashHref(
  subject: Subject,
  clusterId: string,
): string | undefined {
  const cluster = subject.clusters.find((item) => item.id === clusterId);
  if (!cluster) {
    return undefined;
  }
  const target = clusterTargetHref(subject, cluster);
  const hashHub = clusterHref(subject, cluster);
  return target !== hashHub ? target : undefined;
}

export function clusterTargetHref(
  subject: Subject,
  cluster: TopicCluster,
): string {
  if (clusterHubWithNavChildren(subject, cluster.id)) {
    return clusterHref(subject, cluster);
  }
  const topics = topicsForCluster(subject, cluster.id);
  if (topics.length === 1) {
    return topicHref(topics[0]);
  }
  const indexTopic = multiTopicClusterIndexTopic(subject, cluster);
  if (indexTopic) {
    return topicHref(indexTopic);
  }
  return clusterHref(subject, cluster);
}

export function trackHref(track: TrackId): string {
  return `/${track}`;
}

export function trackBrowseCards(track: TrackId): readonly BrowseCard[] {
  const cards: BrowseCard[] = [];

  for (const subject of subjectsForTrack(track)) {
    cards.push({
      href: subjectHref(subject),
      title: subject.title,
      description: subject.blurb,
    });
  }

  for (const topic of topicsForTrack(track)) {
    if (topic.grouping) {
      continue;
    }
    cards.push({
      href: topicHref(topic),
      title: topic.title,
      description: topic.blurb,
    });
  }

  return cards;
}

export type TrackBrowseSubjectBlock = {
  readonly subject: Subject;
  readonly sections: ReturnType<typeof subjectClusterCards>;
};

/** Conspect subjects on a track in catalog order. */
export function subjectsForTrack(trackId: TrackId): readonly Subject[] {
  if (!getTrack(trackId)) {
    return [];
  }
  return SUBJECTS.filter((item) => item.track === trackId);
}

/** Subject hubs on a track with their topic clusters (conspect hubs, not flat subject cards). */
export function trackSubjectBrowseBlocks(
  track: TrackId,
): readonly TrackBrowseSubjectBlock[] {
  const blocks: TrackBrowseSubjectBlock[] = [];

  for (const subject of subjectsForTrack(track)) {
    const sections = subjectClusterCards(subject);
    if (sections.length === 0) {
      continue;
    }
    blocks.push({ subject, sections });
  }

  return blocks;
}

/** Ungrouped topics on a track (listed beside subject hubs on the track index). */
export function trackLooseBrowseCards(track: TrackId): readonly BrowseCard[] {
  const cards: BrowseCard[] = [];
  for (const topic of topicsForTrack(track)) {
    if (
      topic.grouping ||
      topic.hideFromSubjectNav ||
      isInterviewTopic(topic) ||
      isInterviewTasksTopic(topic)
    ) {
      continue;
    }
    cards.push({
      href: topicHref(topic),
      title: topic.title,
      description: topic.blurb,
    });
  }
  return cards;
}

/** All conspect topics under a subject in one list (no cluster sub-headings). */
export function subjectFlatBrowseCards(
  subject: Subject,
): readonly BrowseCard[] {
  const cards: BrowseCard[] = [];
  for (const { items } of subjectClusterCards(subject)) {
    cards.push(...items);
  }
  return cards;
}

export function isTrackQuestionCluster(clusterId: string): boolean {
  return (
    clusterId === "interview" ||
    clusterId.endsWith("-interview") ||
    clusterId === "tasks" ||
    clusterId.endsWith("-tasks")
  );
}

function isTasksCluster(clusterId: string): boolean {
  return clusterId === "tasks" || clusterId.endsWith("-tasks");
}

function questionCardTitle(
  subject: Subject,
  cluster: TopicCluster,
  topic: Topic,
): string {
  if (topic.title !== "Interview" && topic.title !== "Tasks") {
    return topic.title;
  }
  const section = subject.sections?.find((item) => item.id === cluster.section);
  return section?.title ?? subject.title;
}

/** Interview and Tasks topics lifted to the track, matching the sidebar clusters. */
export function trackQuestionSections(track: TrackId): readonly {
  readonly id: "interview" | "tasks";
  readonly title: string;
  readonly items: readonly BrowseCard[];
}[] {
  const interview: BrowseCard[] = [];
  const tasks: BrowseCard[] = [];
  const seenSubjects = new Set<string>();

  for (const topic of topicsForTrack(track)) {
    if (!topic.grouping || seenSubjects.has(topic.grouping.subject)) {
      continue;
    }
    seenSubjects.add(topic.grouping.subject);
    const subject = getSubject(track, topic.grouping.subject);
    if (!subject) {
      continue;
    }
    for (const cluster of subject.clusters) {
      if (!isTrackQuestionCluster(cluster.id)) {
        continue;
      }
      const bucket = isTasksCluster(cluster.id) ? tasks : interview;
      for (const item of topicsForCluster(subject, cluster.id)) {
        bucket.push({
          href: topicHref(item),
          title: questionCardTitle(subject, cluster, item),
          description: item.blurb,
        });
      }
    }
  }

  const sections: {
    id: "interview" | "tasks";
    title: string;
    items: BrowseCard[];
  }[] = [];
  if (interview.length > 0) {
    sections.push({ id: "interview", title: "Interview", items: interview });
  }
  if (tasks.length > 0) {
    sections.push({ id: "tasks", title: "Tasks", items: tasks });
  }
  return sections;
}

/** Child topic links for a cluster row (e.g. NoSQL → Intro, MongoDB, Redis). */
export function clusterTopicBrowseCards(
  subject: Subject,
  cluster: TopicCluster,
): readonly BrowseCard[] {
  return clusterBrowseItems(subject, cluster);
}

function clusterBrowseItems(
  subject: Subject,
  cluster: TopicCluster,
): readonly BrowseCard[] {
  const topics = topicsForCluster(subject, cluster.id);
  if (topics.length === 0) {
    return [];
  }
  const items: BrowseCard[] = [];
  for (const topic of topics) {
    const children = navChildTopicsForParent(subject, cluster.id, topic.slug);
    if (children.length > 0) {
      for (const child of children) {
        items.push({
          href: topicHref(child),
          title: child.title,
          description: child.blurb,
        });
      }
      continue;
    }
    items.push({
      href: topicHref(topic),
      title: topic.title,
      description: topic.blurb,
    });
  }
  return items;
}

export function subjectClusterCards(subject: Subject): readonly {
  readonly cluster: TopicCluster;
  readonly items: readonly BrowseCard[];
}[] {
  return clustersWithTopics(subject).flatMap((cluster) => {
    const items = clusterBrowseItems(subject, cluster);
    if (items.length === 0) {
      return [];
    }
    return [{ cluster, items }];
  });
}

function clustersWithTopics(
  subject: Subject,
  options?: { readonly includeQuestionClusters?: boolean },
): readonly TopicCluster[] {
  const includeQuestionClusters = options?.includeQuestionClusters ?? false;
  return subject.clusters.filter((cluster) => {
    if (!includeQuestionClusters && isTrackQuestionCluster(cluster.id)) {
      return false;
    }
    return topicsForCluster(subject, cluster.id).length > 0;
  });
}

function isSubjectRootCluster(cluster: TopicCluster): boolean {
  return !cluster.section && !cluster.navAfterSections;
}

function isSubjectAfterSectionCluster(cluster: TopicCluster): boolean {
  return !cluster.section && !!cluster.navAfterSections;
}

export function subjectClusterNavPlacement(
  cluster: TopicCluster,
): "root" | "section" | "after-sections" {
  if (cluster.section) {
    return "section";
  }
  if (cluster.navAfterSections) {
    return "after-sections";
  }
  return "root";
}

export function subjectRootClusterCards(subject: Subject): readonly {
  readonly cluster: TopicCluster;
  readonly items: readonly BrowseCard[];
}[] {
  const cards = subjectClusterCards(subject);
  if (!subject.sections?.length) {
    return cards;
  }
  return cards.filter((entry) => isSubjectRootCluster(entry.cluster));
}

export function subjectAfterSectionClusterCards(subject: Subject): readonly {
  readonly cluster: TopicCluster;
  readonly items: readonly BrowseCard[];
}[] {
  const cards = subjectClusterCards(subject);
  if (!subject.sections?.length) {
    return [];
  }
  return cards.filter((entry) => isSubjectAfterSectionCluster(entry.cluster));
}

export function subjectSectionClusterCards(subject: Subject): readonly {
  readonly section: SubjectSection;
  readonly clusters: readonly {
    readonly cluster: TopicCluster;
    readonly items: readonly BrowseCard[];
  }[];
}[] {
  const cards = subjectClusterCards(subject);
  if (!subject.sections?.length) {
    return [];
  }
  return subject.sections.map((section) => ({
    section,
    clusters: cards.filter((entry) => entry.cluster.section === section.id),
  }));
}

function hiddenGroupedTopicSlugRoutes(): readonly {
  track: TrackId;
  topic: string;
}[] {
  return TOPICS.filter(
    (topic) => topic.grouping && topic.hideFromSubjectNav,
  ).map((topic) => ({
    track: topic.track,
    topic: topic.slug,
  }));
}

function soleSubjectGroupedClusterSlugRoutes(): readonly {
  track: TrackId;
  topic: string;
}[] {
  return TOPICS.filter((topic) => {
    if (!topic.grouping || topic.hideFromSubjectNav) {
      return false;
    }
    const subject = getSubject(topic.track, topic.grouping.subject);
    if (!subject || subjectForTrack(subject.track)?.slug !== subject.slug) {
      return false;
    }
    if (topic.grouping.subject === topic.grouping.cluster) {
      return false;
    }
    const siblings = topicsForCluster(subject, topic.grouping.cluster);
    if (siblings.length > 1) {
      const hub = siblings[0];
      if (hub && topic.slug !== hub.slug) {
        return false;
      }
    }
    return true;
  }).map((topic) => ({
    track: topic.track,
    topic: topic.grouping!.cluster,
  }));
}

export function topicRouteParams(): readonly {
  track: TrackId;
  topic: string;
}[] {
  const multiTopicGroupedSlugs = TOPICS.filter((topic) => {
    if (!topic.grouping || topic.hideFromSubjectNav) {
      return false;
    }
    const subject = getSubject(topic.track, topic.grouping.subject);
    if (!subject) {
      return false;
    }
    const siblings = topicsForCluster(subject, topic.grouping.cluster);
    if (siblings.length <= 1) {
      return false;
    }
    const hub = siblings[0];
    return Boolean(hub && topic.slug !== hub.slug);
  }).map((topic) => ({
    track: topic.track,
    topic: topic.slug,
  }));
  return [
    ...TOPICS.filter(
      (topic) =>
        (!isLeafTopic(topic) || leafTopicInterviewsHref(topic) !== null) &&
        !topic.grouping,
    ).map((topic) => ({
      track: topic.track,
      topic: topic.slug,
    })),
    ...SUBJECTS.filter(
      (subject) => subjectHref(subject) !== trackHref(subject.track),
    ).map((subject) => ({ track: subject.track, topic: subject.slug })),
    ...multiTopicGroupedSlugs,
    ...hiddenGroupedTopicSlugRoutes(),
    ...soleSubjectGroupedClusterSlugRoutes(),
  ];
}
