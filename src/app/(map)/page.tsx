import { Results } from "@/components/results";
import { getUser } from "@/lib/auth";
import { usingSampleCafes } from "@/lib/places";

export default async function HomePage() {
  return <Results signedIn={(await getUser()) !== null} sampleMode={usingSampleCafes} />;
}
