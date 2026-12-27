/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  // CLAUDE.md holds the agent rules, so Next.js should not write its own AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
