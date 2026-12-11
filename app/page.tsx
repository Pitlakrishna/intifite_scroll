import { InfiniteFeed } from "@/components/InfiniteFeed";
import Image from "next/image";

export default function Home() {
  return (
    <main className="min-h-screen px-4" >
      <InfiniteFeed />
    </main>
  );
}