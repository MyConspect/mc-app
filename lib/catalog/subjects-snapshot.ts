import type { SubjectSnapshot } from "./subject-snapshot-types";

export const SUBJECT_SNAPSHOT: SubjectSnapshot[] = [
  {
    slug: "core",
    title: "Core",
    track: "frontend",
    clusters: [
      {
        id: "platform",
        title: "Platform",
      },
      {
        id: "accessibility",
        title: "Accessibility",
      },
      {
        id: "security",
        title: "Security",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "html",
    title: "HTML",
    track: "frontend",
    clusters: [
      {
        id: "reference",
        title: "Reference",
      },
      {
        id: "core",
        title: "Core",
      },
      {
        id: "document",
        title: "Document",
      },
      {
        id: "browser",
        title: "Browser",
      },
      {
        id: "additional",
        title: "Additional",
      },
      {
        id: "ref-elements",
        title: "Elements",
      },
      {
        id: "ref-attributes",
        title: "Attributes",
      },
      {
        id: "ref-global-attributes",
        title: "Global attributes",
      },
      {
        id: "ref-attributes-by-element",
        title: "Attributes by element",
      },
      {
        id: "ref-attribute-values",
        title: "Attribute values",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "css",
    title: "CSS",
    track: "frontend",
    clusters: [
      {
        id: "core",
        title: "Core",
      },
      {
        id: "layout",
        title: "Layout",
      },
      {
        id: "additional",
        title: "Additional",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "javascript",
    title: "JavaScript",
    track: "frontend",
    // JS topic tree: hub clusters + children via `navParentSlug` (ported from `main:lib/catalog/index.ts`).
    clusters: [
      { id: "js-core-hub", title: "Core" },
      { id: "js-core", title: "Language", navParentSlug: "js-core-hub" },
      { id: "js-variables", title: "Variables", navParentSlug: "js-core-hub" },
      {
        id: "js-data-types",
        title: "Data Types",
        navParentSlug: "js-core-hub",
      },
      {
        id: "js-data-structures",
        title: "Data Structures",
        navParentSlug: "js-core-hub",
      },
      { id: "js-operators", title: "Operators", navParentSlug: "js-core-hub" },
      { id: "js-loops", title: "Loops", navParentSlug: "js-core-hub" },
      {
        id: "js-destructuring",
        title: "Destructuring",
        navParentSlug: "js-core-hub",
      },
      { id: "js-array", title: "Arrays", navParentSlug: "js-core-hub" },
      { id: "js-functions", title: "Functions", navParentSlug: "js-core-hub" },
      { id: "js-closures", title: "Closures", navParentSlug: "js-core-hub" },
      { id: "js-objects", title: "Objects", navParentSlug: "js-core-hub" },
      { id: "js-classes", title: "Classes", navParentSlug: "js-core-hub" },
      { id: "js-browser", title: "Browser" },
      {
        id: "js-browser-document",
        title: "Document",
        navParentSlug: "js-browser",
      },
      { id: "js-events", title: "Events", navParentSlug: "js-browser" },
      {
        id: "js-browser-windows",
        title: "Windows & frames",
        navParentSlug: "js-browser",
      },
      {
        id: "js-browser-files",
        title: "Files & binary",
        navParentSlug: "js-browser",
      },
      {
        id: "js-browser-network",
        title: "Network",
        navParentSlug: "js-browser",
      },
      {
        id: "js-browser-animation",
        title: "Animation",
        navParentSlug: "js-browser",
      },
      {
        id: "js-web-components",
        title: "Web Components",
        navParentSlug: "js-browser",
      },
      {
        id: "js-browser-extra",
        title: "More browser APIs",
        navParentSlug: "js-browser",
      },
      { id: "js-async-event-loop", title: "Event Loop" },
      { id: "js-async-callbacks", title: "Callbacks" },
      { id: "js-async-promises", title: "Promises" },
      { id: "js-async-await", title: "Async / Await" },
      { id: "js-async-apis", title: "Async APIs" },
      { id: "js-modules", title: "Modules" },
      {
        id: "js-modules-overview",
        title: "Modules overview",
        navParentSlug: "js-modules",
      },
      {
        id: "js-import-export",
        title: "Export and Import",
        navParentSlug: "js-modules",
      },
      {
        id: "js-dynamic-import",
        title: "Dynamic imports",
        navParentSlug: "js-modules",
      },
      { id: "js-extra", title: "Intl API" },
      { id: "interview", title: "Interview" },
    ],
  },
  {
    slug: "typescript",
    title: "TypeScript",
    track: "frontend",
    clusters: [
      {
        id: "utility-types",
        title: "Utility Types",
      },
      {
        id: "reference",
        title: "Reference",
      },
      {
        id: "basics",
        title: "The Basics",
      },
      {
        id: "compiler-fundamentals",
        title: "Compiler fundamentals",
      },
      {
        id: "types",
        title: "Types",
      },
      {
        id: "types-values",
        title: "Values",
      },
      {
        id: "types-shapes",
        title: "Object shapes",
      },
      {
        id: "types-combining",
        title: "Combining types",
      },
      {
        id: "types-safety",
        title: "Type safety",
      },
      {
        id: "types-code",
        title: "Types in code",
      },
      {
        id: "narrowing-types",
        title: "Narrowing types",
      },
      {
        id: "functions",
        title: "Functions",
      },
      {
        id: "object-types",
        title: "Object types",
      },
      {
        id: "type-manipulation",
        title: "Type Manipulation",
      },
      {
        id: "api-contracts",
        title: "API contracts",
      },
      {
        id: "classes",
        title: "Classes",
      },
      {
        id: "modules",
        title: "Modules",
      },
      {
        id: "utility-types",
        title: "Catalog",
      },
      {
        id: "utility-object",
        title: "Object utilities",
      },
      {
        id: "utility-union-function",
        title: "Unions & functions",
      },
      {
        id: "cheat-sheets",
        title: "Cheat Sheets",
      },
      {
        id: "decorators",
        title: "Decorators",
      },
      {
        id: "declaration-merging",
        title: "Declaration Merging",
      },
      {
        id: "enums",
        title: "Enums",
      },
      {
        id: "iterators",
        title: "Iterators and Generators",
      },
      {
        id: "jsx",
        title: "JSX",
      },
      {
        id: "mixins",
        title: "Mixins",
      },
      {
        id: "namespaces",
        title: "Namespaces",
      },
      {
        id: "namespaces-modules",
        title: "Namespaces and Modules",
      },
      {
        id: "symbols",
        title: "Symbols",
      },
      {
        id: "triple-slash",
        title: "Triple-Slash Directives",
      },
      {
        id: "type-compatibility",
        title: "Type Compatibility",
      },
      {
        id: "type-inference",
        title: "Type Inference",
      },
      {
        id: "variable-declaration",
        title: "Variable Declaration",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "react",
    title: "React",
    track: "frontend",
    clusters: [
      {
        id: "core",
        title: "Core",
      },
      {
        id: "hooks",
        title: "Hooks",
      },
      {
        id: "components",
        title: "Components",
      },
      {
        id: "apis",
        title: "APIs",
      },
      {
        id: "rsc",
        title: "React Server Components",
      },
      {
        id: "react-19",
        title: "React 19",
      },
      {
        id: "architecture",
        title: "Architecture",
      },
      {
        id: "ecosystem",
        title: "Ecosystem",
      },
      {
        id: "other",
        title: "Other",
      },
      {
        id: "advanced",
        title: "Advanced",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "nextjs",
    title: "Next.js",
    track: "frontend",
    clusters: [
      {
        id: "core",
        title: "Core",
      },
      {
        id: "rendering",
        title: "Rendering",
      },
      {
        id: "data",
        title: "Data",
      },
      {
        id: "routing",
        title: "Routing",
      },
      {
        id: "a11y-seo",
        title: "Accessibility, SEO & metadata",
      },
      {
        id: "optimizations",
        title: "Optimizations",
      },
      {
        id: "platform",
        title: "Platform",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "web-api",
    title: "Web APIs",
    track: "frontend",
    clusters: [
      {
        id: "core",
        title: "Core",
      },
      {
        id: "protocols",
        title: "Protocols",
      },
      {
        id: "apps",
        title: "Apps",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "vue-nuxt",
    title: "Vue & Nuxt",
    track: "frontend",
    clusters: [
      { id: "core", title: "Core" },
      { id: "vue-ssr", title: "SSR" },
      { id: "ecosystem", title: "Ecosystem" },
      { id: "interview", title: "Interview" },
      { id: "angular-hub", title: "Angular" },
      {
        id: "angular-core",
        title: "Angular Core",
        navParentSlug: "angular-hub",
      },
      {
        id: "angular-platform",
        title: "Angular Platform",
        navParentSlug: "angular-hub",
      },
      {
        id: "angular-ecosystem",
        title: "Angular Ecosystem",
        navParentSlug: "angular-hub",
      },
      {
        id: "angular-interview",
        title: "Angular Interview",
        navParentSlug: "angular-hub",
      },
      { id: "nuxt-core", title: "Nuxt Core" },
      { id: "nuxt-data", title: "Nuxt Data" },
      { id: "nuxt-additional", title: "Nuxt Additional" },
      { id: "nuxt-interview", title: "Nuxt Interview" },
    ],
  },
  {
    slug: "nodejs",
    title: "Node.js",
    track: "backend",
    clusters: [
      {
        id: "core",
        title: "Core",
      },
      {
        id: "modules",
        title: "Modules",
      },
      {
        id: "http",
        title: "HTTP",
      },
      {
        id: "additional",
        title: "Additional",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "databases",
    title: "Databases",
    track: "databases",
    clusters: [
      {
        id: "core",
        title: "Core",
      },
      {
        id: "sql",
        title: "SQL",
      },
      {
        id: "nosql",
        title: "NoSQL",
      },
      {
        id: "orm",
        title: "ORM",
      },
      {
        id: "additional",
        title: "Additional",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "message-broker",
    title: "Message broker",
    track: "advanced",
    markdownBasename: "12_message_broker_core",
    clusters: [
      {
        id: "brokers",
        title: "Brokers",
      },
    ],
  },
  {
    slug: "cloud",
    title: "Cloud services",
    track: "advanced",
    markdownBasename: "16_cloud_core",
    clusters: [
      {
        id: "providers",
        title: "Providers",
      },
    ],
  },
  {
    slug: "backend-languages",
    title: "Languages",
    track: "backend",
    clusters: [
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "git",
    title: "Git",
    track: "other",
    clusters: [
      {
        id: "core",
        title: "Core",
      },
      {
        id: "branching",
        title: "Branching",
      },
      {
        id: "team",
        title: "Team",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "intro",
    title: "Intro",
    track: "computer-science",
    markdownBasename: "7_special_cs",
    clusters: [],
  },
  {
    slug: "data-structures",
    title: "Data Structures",
    track: "computer-science",
    clusters: [
      {
        id: "linear",
        title: "Linear",
      },
      {
        id: "trees",
        title: "Trees & graphs",
      },
      {
        id: "advanced",
        title: "Hash & heap",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "algorithms",
    title: "Algorithms",
    track: "computer-science",
    clusters: [
      {
        id: "intro",
        title: "Intro",
      },
      {
        id: "big-o",
        title: "Big O",
      },
      {
        id: "patterns",
        title: "Patterns",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "system-design",
    title: "System design",
    track: "computer-science",
    clusters: [
      {
        id: "core",
        title: "Core",
      },
      {
        id: "architecture",
        title: "Architecture",
      },
      {
        id: "principles",
        title: "Principles",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "testing",
    title: "Testing",
    track: "testing",
    clusters: [
      {
        id: "fundamentals",
        title: "Fundamentals",
      },
      {
        id: "layers",
        title: "Layers",
      },
      {
        id: "practices",
        title: "Practices",
      },
      {
        id: "tooling",
        title: "Tooling",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "build",
    title: "Build & CI",
    track: "other",
    clusters: [
      {
        id: "core",
        title: "Core",
      },
      {
        id: "delivery",
        title: "Delivery",
      },
      {
        id: "interview",
        title: "Interview",
      },
    ],
  },
  {
    slug: "workflow",
    title: "Workflow",
    track: "ai",
    markdownBasename: "0_ai",
    clusters: [],
  },
  {
    slug: "engineering",
    title: "Engineering",
    track: "ai",
    markdownBasename: "0_ai_engineering",
    clusters: [],
  },
  {
    slug: "cursor",
    title: "Cursor",
    track: "ai",
    clusters: [
      {
        id: "core",
        title: "Core",
      },
      {
        id: "skills",
        title: "Skills",
      },
      {
        id: "rules",
        title: "Rules",
      },
      {
        id: "plugins",
        title: "Plugins",
      },
      {
        id: "subagents",
        title: "Subagents",
      },
      {
        id: "hooks",
        title: "Hooks",
      },
      {
        id: "slash",
        title: "Slash commands",
      },
      {
        id: "questions",
        title: "Questions",
      },
    ],
  },
  {
    slug: "sdlc",
    title: "SDLC",
    track: "ai",
    clusters: [{ id: "lifecycle", title: "Lifecycle" }],
  },
  {
    slug: "engineering-fullstack",
    title: "Full-stack role",
    track: "other",
    clusters: [],
  },
  {
    slug: "python",
    title: "Python",
    track: "other",
    clusters: [],
  },
];
