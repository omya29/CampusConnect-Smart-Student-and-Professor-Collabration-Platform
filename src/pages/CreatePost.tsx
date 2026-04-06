import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Send, ArrowLeft, ImagePlus, X, BarChart2, BellRing, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useImageUpload } from "@/hooks/use-image-upload";
import { Input } from "@/components/ui/input";

export default function CreatePost() {
  const navigate = useNavigate();
  const { user, isProfessor } = useAuth();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [isPoll, setIsPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const { preview, handleFileSelect, upload, clear, uploading } = useImageUpload({
    bucket: "post-images",
    maxSizeMB: 5,
  });

  const extractHashtags = (text: string): string[] => {
    const matches = text.match(/#(\w+)/g);
    return matches ? matches.map((tag) => tag.slice(1)) : [];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !content.trim()) return;

    setLoading(true);
    const hashtags = extractHashtags(content);

    let imageUrl: string | null = null;
    if (preview) {
      imageUrl = await upload(user.id);
      if (!imageUrl && preview) {
        setLoading(false);
        return;
      }
    }

    const { data: postData, error } = await supabase.from("posts").insert({
      user_id: user.id,
      content: content.trim(),
      hashtags: hashtags.length > 0 ? hashtags : null,
      image_url: imageUrl,
      is_announcement: isProfessor ? isAnnouncement : false,
      is_poll: isProfessor ? isPoll : false,
      poll_question: (isProfessor && isPoll) ? pollQuestion : null,
    }).select().single();

    if (error) {
      toast.error("Failed to create post");
    } else {
      if (isProfessor && isPoll && postData) {
        const validOptions = pollOptions.filter(o => o.trim() !== "");
        if (validOptions.length > 1) {
          await supabase.from("poll_options").insert(
            validOptions.map(opt => ({ post_id: postData.id, option_text: opt }))
          );
        }
      }
      toast.success("Post published!");
      navigate("/feed");
    }
    setLoading(false);
  };

  const handlePollOptionChange = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  const addPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, ""]);
    }
  };

  const removePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      const newOptions = [...pollOptions];
      newOptions.splice(index, 1);
      setPollOptions(newOptions);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <Link
          to="/feed"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to feed
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>Create a Post</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Textarea
                placeholder="What's happening on campus? Use #hashtags to categorize your post..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                className="resize-none"
                maxLength={1000}
              />

              {/* Image preview */}
              {preview && (
                <div className="relative inline-block">
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-h-64 rounded-lg object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-7 w-7"
                    onClick={clear}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              
              {isProfessor && (
                <div className="space-y-4 pt-2 border-t">
                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={isAnnouncement} 
                        onChange={(e) => setIsAnnouncement(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <BellRing className="w-4 h-4 text-primary" />
                      Mark as Announcement
                    </label>
                    <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={isPoll} 
                        onChange={(e) => setIsPoll(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <BarChart2 className="w-4 h-4 text-primary" />
                      Add Poll
                    </label>
                  </div>

                  {isPoll && (
                    <div className="space-y-3 bg-muted/20 p-4 rounded-lg border">
                      <div>
                        <Input 
                          placeholder="Ask a question..."
                          value={pollQuestion}
                          onChange={(e) => setPollQuestion(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        {pollOptions.map((opt, i) => (
                          <div key={i} className="flex gap-2 items-center">
                            <Input 
                              placeholder={`Option ${i + 1}`}
                              value={opt}
                              onChange={(e) => handlePollOptionChange(i, e.target.value)}
                            />
                            {pollOptions.length > 2 && (
                              <Button type="button" variant="ghost" size="icon" onClick={() => removePollOption(i)}>
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                      {pollOptions.length < 5 && (
                        <Button type="button" variant="outline" size="sm" onClick={addPollOption} className="gap-2">
                          <Plus className="w-4 h-4" /> Add Option
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
                    <ImagePlus className="h-5 w-5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                  </label>
                  <span className="text-sm text-muted-foreground">
                    {content.length}/1000 characters
                  </span>
                </div>
                <Button type="submit" disabled={loading || uploading || !content.trim()}>
                  {loading || uploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {uploading ? "Uploading..." : "Publishing..."}
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Publish Post
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
