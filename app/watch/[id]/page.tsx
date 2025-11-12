"use client";

import { createClientComponentClient, User } from "@supabase/auth-helpers-nextjs";
import { useEffect, useState } from "react";

// Types
type Video = {
  id: number;
  created_at: string;
  title: string;
  description: string | null;
  video_url: string | null;
  user_id: string | null;
};

export default function WatchPage({ params }: { params: { id: string } }) {
  const supabase = createClientComponentClient();

  const [video, setVideo] = useState<Video | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(true);

  const videoId = Number(params.id); // Get the video ID from the URL

  // --- Fetch the single video and its like status ---
  useEffect(() => {
    async function getData() {
      // --- THIS LINE IS NOW FIXED ---
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      // 1. Fetch the video itself
      const { data: videoData } = await supabase
        .from("videos")
        .select("*")
        .eq("id", videoId)
        .single(); // Get just one
      
      if (videoData) {
        setVideo(videoData);
      }

      // 2. If we are logged in, check if we liked this video
      if (user && videoData) {
        const { data: likeData, error } = await supabase
          .from("likes")
          .select("id")
          .match({ user_id: user.id, video_id: videoId })
          .single();
        
        if (likeData) {
          setIsLiked(true); // We found a "like" record
        }
      }
      setLoading(false);
    }
    getData();
  }, [supabase, videoId, user]);


  // --- Like/Unlike Handlers (moved from home page) ---
  // --- THIS LINE IS NOW FIXED ---
  const handleLike = async () => {
    if (!user || !video) return;
    const { error } = await supabase.from("likes").insert({
      user_id: user.id,
      video_id: video.id,
    });
    if (!error) setIsLiked(true);
  };

  const handleUnlike = async () => {
    if (!user || !video) return;
    const { error } = await supabase
      .from("likes")
      .delete()
      .match({ user_id: user.id, video_id: video.id });
    if (!error) setIsLiked(false);
  };

  return (
    <> {/* We use the layout from the parent layout.tsx */}
      <a href="/" className="text-blue-400 hover:text-blue-300 no-underline">&larr; Back to Gallery</a>
      
      {loading ? (
        <p className="text-gray-400 mt-6">Loading video...</p>
      ) : video ? (
        <div className="mt-6">
          {/* Main Video Player */}
          <video 
            controls 
            src={video.video_url || ""} 
            width="100%" 
            className="bg-black rounded-lg border border-gray-700"
            autoPlay
          >
            <p>Your browser does not support the video tag.</p>
          </video>
          
          <div className="mt-4 flex flex-col md:flex-row justify-between items-start">
            {/* Video Info */}
            <div>
              <h1 className="text-3xl font-bold text-white">{video.title}</h1>
              <p className="text-gray-400 mt-2 text-lg">{video.description}</p>
            </div>
            
            {/* Like Button */}
            {user && (
              <div className="mt-4 md:mt-0 md:ml-6 flex-shrink-0">
                {isLiked ? (
                  <button onClick={handleUnlike} className="px-5 py-3 rounded-lg font-semibold text-pink-300 bg-gray-700 transition-colors">❤️ Liked</button>
                ) : (
                  <button onClick={handleLike} className="px-5 py-3 rounded-lg font-semibold text-white bg-gray-700 hover:bg-gray-600 transition-colors">🤍 Like</button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <p className="text-gray-400 mt-6">Video not found.</p>
      )}
    </>
  );
}