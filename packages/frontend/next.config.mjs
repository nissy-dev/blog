import NextBundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = NextBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

export default withBundleAnalyzer({
  agentRules: false,
  staticPageGenerationTimeout: 300,
  output: process.env.CLOUDFLARE_BUILD === "true" ? "export" : undefined,
});
