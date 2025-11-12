"use client";
import { createClientComponentClient, User } from "@supabase/auth-helpers-nextjs";
import { useEffect, useState } from "react";

type Video = { id: number; created_at: string; title: string; description: string | null; video_url: string | null; user_id: string | null; };

export default function LikesPage() {
  const supabase = createClientComponentClient();
  const [user, setUser] = useState<User | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getUserAndLikedVideos() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        const { data: likeData } = await supabase.from("likes").select("video_id").eq("user_id", user.id);
        if (likeData && likeData.length > 0) {
          const likedVideoIds = likeData.map(like => like.video_id);
          const { data: videoData } = await supabase.from("videos").select("*").in("id", likedVideoIds).order("created_at", { ascending: false });
          if (videoData) { setVideos(videoData); }
        }
      }
      setLoading(false);
    }
    getUserAndLikedVideos();
  }, [supabase]);

  return (
    <>
      <a href="/" className="text-blue-400 hover:text-blue-300 no-underline">&larr; Back to Home</a>
      <h1 className="text-3xl font-bold text-white mt-4">My Liked Videos</h1>
      <div className="mt-8">
        {loading ? ( <p className="text-gray-400">Loading...</p> ) 
        : !user ? ( <p>You must be logged in to see your liked videos.</p> ) 
        : (
          <>
            {videos.length > 0 ? (
              <div className="grid grid-cols-1 gap-6">
                {videos.map((video) => (
                  <div key={video.id} className="bg-gray-800 bg-opacity-90 rounded-lg overflow-hidden border border-gray-700">
                    <video controls src={video.video_url || ""} width="100%" className="bg-black"><p>Your browser does not support the video tag.</p></video>
                    <div className="p-4">
                      <h3 className="text-xl font-semibold text-white">{video.title}</h3>
                      <p className="text-gray-400 mt-2">{video.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : ( <p className="text-gray-400">You have not liked any videos yet.</p> )}
          </>
        )}
      </div>
    </>
  );
}