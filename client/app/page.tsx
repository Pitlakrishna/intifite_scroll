import { InfiniteFeed } from "@/components/InfiniteFeed";

export default function Home() {
  return (
    <main className="h-[100dvh] w-full overflow-hidden bg-black md:bg-[#0a0a0a]">
      <InfiniteFeed />
    </main>
  );
}