import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Users, Info, Rocket } from "lucide-react";
import { Link } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function CreateCommunity() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("tech");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name.trim()) return;

    setLoading(true);

    const { data, error } = await supabase.from("communities").insert({
      name: name.trim(),
      description: description.trim(),
      icon: icon,
      created_by: user.id,
      member_count: 1, // Creator is the first member
    }).select().single();

    if (error) {
      toast.error("Failed to create community");
      console.error(error);
    } else {
      // Also add creator as a member in the community_members table
      await supabase.from("community_members").insert({
        community_id: data.id,
        user_id: user.id,
      });

      toast.success("Community created successfully!");
      navigate(`/communities/${data.id}`);
    }
    setLoading(false);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto p-4 md:p-0">
        <Link
          to="/communities"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Communities
        </Link>

        <Card className="border-none shadow-lg bg-gradient-to-br from-card to-secondary/30 overflow-hidden">
          <div className="h-2 bg-primary" />
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <Users className="h-6 w-6" />
              </div>
              <CardTitle className="text-2xl">Start a New Community</CardTitle>
            </div>
            <p className="text-muted-foreground">
              Bring people together and grow the Samarth campus spirit.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Rocket className="h-4 w-4 text-primary" />
                  Community Name
                </label>
                <Input
                  placeholder="e.g., AI Research Wing, Cultural Club..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={50}
                  required
                  className="bg-background/50 border-muted"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Info className="h-4 w-4 text-primary" />
                  Icon & Category
                </label>
                <Select value={icon} onValueChange={setIcon}>
                  <SelectTrigger className="bg-background/50 border-muted">
                    <SelectValue placeholder="Select an icon" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tech">Tech (Code Icon)</SelectItem>
                    <SelectItem value="civil">Engineering (Building Icon)</SelectItem>
                    <SelectItem value="sports">Sports (Trophy Icon)</SelectItem>
                    <SelectItem value="cultural">Cultural (Palette Icon)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  placeholder="What's this community about? Who should join?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="resize-none bg-background/50 border-muted"
                  maxLength={300}
                />
                <p className="text-xs text-right text-muted-foreground">
                  {description.length}/300
                </p>
              </div>

              <Button type="submit" className="w-full h-12 text-lg shadow-md" disabled={loading || !name.trim()}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Launching Community...
                  </>
                ) : (
                  "Create Community"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
