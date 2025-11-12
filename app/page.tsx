"use client";

import { createClientComponentClient, User } from "@supabase/auth-helpers-nextjs";
import { useEffect, useState } from "react";
import Link from "next/link"; // Import the Link component

// Types
type Video = {
  id: number;
  created_at: string;
  title: string;
  description: string | null;
  video_url: string | null;
  user_id: string | null;
};

export default function Home() {
  const supabase = createClientComponentClient();
  const [user, setUser] = useState<User | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [search, setSearch] = useState("");

  // --- Data Fetching (Simpler: no likes) ---
  const fetchData = async () => {
    const { data: videoData } = await supabase
      .from("videos")
      .select("*")
      .order("created_at", { ascending: false });
    if (videoData) setVideos(videoData);
  };

  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    }
    getUser();
    fetchData(); // Fetch videos regardless of login
  }, [supabase]);


  // --- Auth Handlers ---
  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
  }
  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  // --- Filtering ---
  const filteredVideos = videos.filter(video =>
    video.title.toLowerCase().includes(search.toLowerCase())
  );

  // --- RENDER ---
  return (
    <>
      <h1 className="text-4xl font-bold text-center text-white">Slow Rabbit 🐇</h1>
      <p className="text-lg text-gray-400 text-center mt-2">Your futuristic video gallery.</p>
      
      {user ? (
        // --- LOGGED-IN VIEW ---
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button onClick={handleLogout} className="px-5 py-2 rounded-lg font-semibold text-white bg-purple-600 hover:bg-purple-700 transition-colors">Logout</button>
            <a href="/upload" className="px-5 py-2 rounded-lg font-semibold text-white bg-gray-700 hover:bg-gray-600 transition-colors no-underline">Upload a Video</a>
            <a href="/likes" className="px-5 py-2 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors no-underline">My Liked Videos</a>
          </div>
          <p className="text-gray-400 mt-4 text-center">Logged in as: <strong>{user.email}</strong></p>
        </div>
      ) : (
        // --- LOGGED-OUT VIEW ---
        <div className="mt-10 text-center">
          <p className="text-lg text-gray-300">Please log in to continue.</p>
          <div className="mt-4">
            <button onClick={handleGoogleLogin} className="px-6 py-3 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors">Login with Google</button>
          </div>
        </div>
      )}

      {/* --- VIDEO GRID --- */}
      <div className="mt-10">
        <h2 className="text-2xl font-semibold text-white">All Videos</h2>
        <input
          type="text"
          placeholder="Search videos by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full p-3 mt-4 bg-gray-800 border-2 border-purple-500 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        
        {/* This is the new grid layout */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.length > 0 ? (
            filteredVideos.length > 0 ? (
              filteredVideos.map((video) => (
                // This "Link" is the clickable card
                <Link 
                  href={`/watch/${video.id}`} 
                  key={video.id} 
                  className="bg-gray-800 bg-opacity-90 rounded-lg overflow-hidden border border-gray-700 hover:border-purple-500 transition-all no-underline group"
                >
                  {/* --- THIS IS THE NEW PART --- 
                    This video acts as a thumbnail.
                    - 'muted' makes it silent.
                    - 'preload="metadata"' just loads the first frame.
                    - 'group-hover:scale-110' makes it zoom in on hover.
                  */}
                  <video 
                    src={video.video_url || ""} 
                    muted 
                    preload="metadata" 
                    className="w-full h-48 object-cover bg-black transition-transform duration-300 group-hover:scale-110"
                  >
                  </video>
                  
                  <div className="p-4">
                    <h3 className="text-xl font-semibold text-white truncate">{video.title}</h3>
                    <p className="text-gray-400 mt-2 text-sm h-10 overflow-hidden text-ellipsis">{video.description}</p>
                  </div>
                </Link>
              ))
            ) : ( <p className="text-gray-400">No videos match your search.</p> )
          ) : ( <p className="text-gray-400">No videos found.</p> )}
        </div>
      </div>
    </>
  );
}