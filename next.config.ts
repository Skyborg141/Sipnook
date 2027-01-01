import type { NextConfig } from "next";

// Every page depends on who is signed in, so pages render on request and nothing is prerendered.
const nextConfig: NextConfig = {};

export default nextConfig;
