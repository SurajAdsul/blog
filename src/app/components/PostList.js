import Link from 'next/link';

// Post dates have no time, so they are read as UTC and must be shown as UTC.
const formatDate = (date, showYear) =>
  new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: showYear ? 'numeric' : undefined,
    timeZone: 'UTC',
  });

export default function PostList({ posts, showYear = false }) {
  return (
    <ul className="divide-y divide-zinc-100 dark:divide-zinc-700/40">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`} className="group flex items-baseline gap-4 py-3 sm:gap-6">
            <time
              dateTime={post.date}
              className={`${showYear ? 'w-24' : 'w-14'} flex-none text-sm tabular-nums text-zinc-500 dark:text-zinc-400`}
            >
              {formatDate(post.date, showYear)}
            </time>
            <span className="text-base font-medium text-zinc-800 transition-colors group-hover:text-teal-500 dark:text-zinc-100 dark:group-hover:text-teal-400">
              {post.title}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
