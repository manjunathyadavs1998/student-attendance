/**
 * Root component. For now it only renders the brand name; later PRs replace this
 * with the router and the app shell (sidebar + header + pages).
 */
export default function App() {
  // Layout/typography utilities only; colours wait for the design tokens (PR 06).
  return <h1 className="p-8 text-3xl font-bold tracking-tight">Attendly</h1>;
}
