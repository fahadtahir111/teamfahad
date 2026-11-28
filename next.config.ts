import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // DISABLED because it is incompatible with @react-three/fiber 9.8.2.
  //
  // With the compiler on, <Canvas> mounts its DOM element but never completes
  // its measure step: the canvas stays at the default 300x150 while every
  // ancestor is correctly sized, and no scene child ever mounts. No error is
  // thrown — it fails silently, which is why this cost a while to find.
  //
  // Verified 2026-11-28 by A/B test on /r3f-test:
  //   reactCompiler: true   -> canvas 300x150, 0 scene children, nothing drawn
  //   reactCompiler: false  -> canvas 1024x768, 2 children, 1 draw call, visible
  //
  // Per-file opt-out with the "use no memo" directive was tried and does NOT
  // work here, so the choice is app-wide. The compiler is an experimental
  // optimization; the 3D layer is a product requirement, so the 3D layer wins.
  //
  // Revisit when @react-three/fiber ships React Compiler support.
  // See documentation/TECHNICAL-AUDIT.md section 1.1.2.
  reactCompiler: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    dangerouslyAllowSVG: false,
  },
  compress: true,
  poweredByHeader: false,
  // Reduce JavaScript bundle size
  experimental: {
    optimizePackageImports: ['framer-motion', 'lucide-react', 'three'],
  },
};

export default nextConfig;
