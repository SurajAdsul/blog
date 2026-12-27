import { getAllMarkdownFiles } from '@/utils/markdown';
import path from 'path';
import PostList from '../components/PostList';

export default function Blog() {
  // This runs on the server
  const allArticles = getAllMarkdownFiles(path.join(process.cwd(), 'content/blog'))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // A Map keeps the years in the order they are added, newest first.
  const years = new Map();
  for (const article of allArticles) {
    const year = new Date(article.date).getUTCFullYear();
    years.set(year, [...(years.get(year) ?? []), article]);
  }

  return (
    <div className="sm:px-8 mt-16 sm:mt-18">
      <div className="mx-auto max-w-7xl lg:px-8">
        <div className="relative px-4 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl lg:max-w-5xl">
            <header className="max-w-full">
              <h1 className="text-4xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100 sm:text-5xl">
                Sharing insights on software development, and the Tech That Excites Me.
              </h1>
              <p className="mt-6 text-base text-zinc-600 dark:text-zinc-400">
              All my in-depth thoughts on coding, Engineering Practices, product development, and more—collected and shared in the order they unfold.
              </p>
            </header>

            <div className="mt-16 sm:mt-20">
              {[...years].map(([year, articles]) => (
                <section
                  key={year}
                  aria-labelledby={`year-${year}`}
                  className="mt-12 first:mt-0 md:grid md:grid-cols-[6rem_1fr]"
                >
                  <h2
                    id={`year-${year}`}
                    className="mb-2 text-sm font-semibold text-zinc-800 dark:text-zinc-100 md:mb-0 md:py-3"
                  >
                    {year}
                  </h2>
                  <PostList posts={articles} />
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 