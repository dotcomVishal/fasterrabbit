"use client";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UploadPage() {
  const supabase = createClientComponentClient();
  const router = useRouter(); 
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) { setVideoFile(e.target.files[0]); }
  };

  const handleUpload = async () => {
    if (!videoFile) { setError("Please select a video file."); return; }
    if (!title) { setError("Please enter a title."); return; }
    setIsUploading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("You must be logged in to upload.");
      const fileExt = videoFile.name.split(".").pop();
      const filePath = `${user.id}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from("videos").upload(filePath, videoFile);
      if (uploadError) throw uploadError;
      const { data: publicUrlData } = supabase.storage.from("videos").getPublicUrl(filePath);
      if (!publicUrlData) throw new Error("Could not get public URL.");
      const { error: insertError } = await supabase.from("videos").insert({ title: title, description: description, video_url: publicUrlData.publicUrl, user_id: user.id, });
      if (insertError) throw insertError;
      setIsUploading(false);
      alert("Video uploaded successfully!");
      router.push("/"); 
    } catch (err: any) {
      setError(err.message || "An unknown error occurred.");
      setIsUploading(false);
    }
  };

  const inputStyle = "w-full p-3 bg-gray-800 border-2 border-purple-500 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-400";
  const buttonStyle = "w-full p-3 rounded-lg font-semibold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <>
      <a href="/" className="text-blue-400 hover:text-blue-300 no-underline">&larr; Back to Home</a>
      <h1 className="text-3xl font-bold text-white mt-4">Upload a New Video</h1>
      <div className="flex flex-col gap-5 mt-8">
        <input type="text" placeholder="Video Title" value={title} onChange={(e) => setTitle(e.target.value)} className={inputStyle} />
        <textarea placeholder="Video Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} className={`${inputStyle} min-h-[120px]`} />
        <input type="file" accept="video/*" onChange={handleFileChange} className="file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 text-gray-400" />
        <button onClick={handleUpload} disabled={isUploading} className={`${buttonStyle} bg-purple-600 hover:bg-purple-700`}>
          {isUploading ? "Uploading..." : "Upload Video"}
        </button>
        {error && <p className="text-red-400">Error: {error}</p>}
      </div>
    </>
  );
}