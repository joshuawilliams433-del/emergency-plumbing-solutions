import type { NavCounty, PageContent } from "../../lib/types";
import styles from "./LocalGuide.module.css";

/*
 * Local guide strip at the bottom of each page: the page's own local text,
 * common problems, emergency steps, and links to the other pages
 * (internal linking that updates itself whenever a page is published).
 */
export default function LocalGuide({
  content,
  nav,
  currentPath,
  countyPath,
}: {
  content: PageContent;
  nav: NavCounty[];
  currentPath: string;
  /** County of this page, so its towns are listed first. */
  countyPath?: string;
}) {
  const guide = content.guide;
  const paragraphs = guide.intro.filter(Boolean);
  const problems = guide.problems.filter((problem) => problem.title || problem.text);
  const steps = guide.steps.filter(Boolean);

  const ordered = countyPath
    ? [...nav.filter((county) => county.path === countyPath), ...nav.filter((county) => county.path !== countyPath)]
    : nav;

  return (
    <section id="local-guide" className={styles.section} aria-labelledby="local-guide-title">
      <div className={styles.inner}>
        <p className={styles.kicker}>LOCAL PLUMBING IN {content.name.toUpperCase()}</p>
        <h2 id="local-guide-title" className={styles.title}>
          {guide.heading}
        </h2>

        {paragraphs.length > 0 && (
          <div className={styles.intro}>
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}

        {problems.length > 0 && (
          <>
            <h3 className={styles.subheading}>{guide.problemsHeading}</h3>
            <div className={styles.problems}>
              {problems.map((problem) => (
                <div key={problem.title + problem.text} className={styles.problem}>
                  <h4>{problem.title}</h4>
                  <p>{problem.text}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {steps.length > 0 && (
          <>
            <h3 className={styles.subheading}>{guide.emergencyHeading}</h3>
            <ol className={styles.steps}>
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </>
        )}

        {ordered.map((county) => {
          const links = [
            { name: `Plumber in ${county.name}`, path: county.path },
            ...county.towns.map((town) => ({ name: `Plumber in ${town.name}`, path: town.path })),
          ].filter((link) => link.path !== currentPath);
          if (!links.length) return null;
          return (
            <nav key={county.path} className={styles.towns} aria-label={`Towns we cover in ${county.name}`}>
              <h3>{county.external ? `Plumbers in ${county.name} (our sister company)` : `Plumbers in ${county.name}`}</h3>
              <ul>
                {links.map((link) => (
                  <li key={link.path}>
                    <a href={link.path}>{link.name}</a>
                  </li>
                ))}
              </ul>
            </nav>
          );
        })}
        <nav className={styles.towns} aria-label="More">
          <ul>
            <li>
              <a href="/recent-work">Recent plumbing work</a>
            </li>
          </ul>
        </nav>
      </div>
    </section>
  );
}
