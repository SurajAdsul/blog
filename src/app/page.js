import { getAllMarkdownFiles } from '@/utils/markdown';
import Link from 'next/link';
import path from 'path';
import PostList from "./components/PostList";
import ProfileHeader from "./components/ProfileHeader";
import WorkSection from "./components/WorkSection";
import CertificatesSection from "./components/CertificatesSection";
import EbooksSection from "./components/EbooksSection";

export default function Home() {
  // Get all blog posts from the content/blog directory
  const blogPosts = getAllMarkdownFiles(path.join(process.cwd(), 'content/blog'))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 16); // As many as fit beside the certificates

  return (
    <div className="sm:px-8 mt-16 sm:mt-18">
      <div className="mx-auto max-w-7xl lg:px-8">
        <div className="relative px-4 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl lg:max-w-5xl">
            <ProfileHeader />
            <div className="mx-auto lg:max-w-5xl">
              {/* Two Column Layout */}
              <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-12">
                {/* Blog Posts Column */}
                <div>
                  <h2 className="text-base font-semibold text-zinc-800 dark:text-zinc-100 mb-3">
                    Latest Posts
                  </h2>
                  <PostList posts={blogPosts} showYear />
                  <Link
                    href="/blog"
                    className="mt-6 inline-block text-sm font-medium text-teal-500 hover:text-teal-600 dark:hover:text-teal-400"
                  >
                    All posts
                  </Link>
                </div>

                {/* Work Section */}
                <div>
                  <EbooksSection />
                  <WorkSection />
                  <CertificatesSection />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
