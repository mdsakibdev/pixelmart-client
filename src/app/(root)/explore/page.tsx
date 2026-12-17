import { Suspense } from "react";
import ExploreClient from "@/components/explore/explore-client";

// Suspense is required because ExploreClient reads the URL
// search params (search, category, sort, page...).
export default function ExplorePage() {
  return (
    <Suspense>
      <ExploreClient />
    </Suspense>
  );
}
