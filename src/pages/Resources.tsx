import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ResourceCard } from "@/components/resources/ResourceCard";
import { ResourceFilters } from "@/components/resources/ResourceFilters";
import { ResourceUploadDialog } from "@/components/resources/ResourceUploadDialog";
import { BookOpen, Loader2, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface Resource {
  id: string;
  user_id: string;
  title: string;
  description: string;
  department: string;
  subject: string;
  year: string;
  file_url: string;
  file_type: string;
  file_size: number;
  download_count: number;
  created_at: string;
  profiles: {
    full_name: string;
  };
}

const Resources = () => {
  const { isProfessor } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [year, setYear] = useState("all");

  const fetchResources = async () => {
    setIsLoading(true);
    try {
      let query = supabase
        .from('resources' as any)
        .select(`
          *,
          profiles:user_id (full_name)
        `)
        .order('created_at', { ascending: false });

      if (department !== "all") {
        query = query.eq('department', department);
      }
      
      if (year !== "all") {
        query = query.eq('year', year);
      }

      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,subject.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      setResources(data as unknown as Resource[]);
    } catch (error: any) {
      console.error("Error fetching resources:", error);
      toast.error("Failed to load resources");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [department, year, searchQuery]);

  const handleDownload = async (id: string, url: string) => {
    try {
      // Trigger browser download
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.download = ''; // Let the browser handle the name based on the URL
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Increment download count in background
      await supabase.rpc('increment_download_count' as any, { resource_id: id });
    } catch (error) {
      console.error("Download tracking error:", error);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Resource Hub
              </h1>
            </div>
            <p className="text-muted-foreground">
              A community library of shared academic materials, notes, and guides.
            </p>
          </div>
          {isProfessor && <ResourceUploadDialog onSuccess={fetchResources} />}
        </div>

        {/* Filters Bar */}
        <ResourceFilters 
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          department={department}
          onDepartmentChange={setDepartment}
          year={year}
          onYearChange={setYear}
        />

        {/* Resources Grid */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
            <p className="text-muted-foreground font-medium animate-pulse">Gathering resources...</p>
          </div>
        ) : resources.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {resources.map((resource) => (
              <ResourceCard
                key={resource.id}
                id={resource.id}
                title={resource.title}
                description={resource.description}
                department={resource.department}
                subject={resource.subject}
                year={resource.year}
                file_url={resource.file_url}
                file_type={resource.file_type}
                file_size={resource.file_size}
                download_count={resource.download_count}
                created_at={resource.created_at}
                uploader_name={resource.profiles?.full_name}
                onDownload={handleDownload}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 border-2 border-dashed rounded-3xl bg-muted/5 border-muted/50 transition-all duration-500 hover:bg-muted/10">
            <div className="h-20 w-20 rounded-full bg-primary/5 flex items-center justify-center border border-primary/10">
              <SearchX className="h-10 w-10 text-muted-foreground/60" />
            </div>
            <div className="max-w-[400px] space-y-2">
              <h3 className="text-2xl font-bold tracking-tight text-foreground/80">No resources found</h3>
              <p className="text-muted-foreground">
                We couldn't find any resources matching your criteria. Try adjusting your filters or be the first to upload one!
              </p>
            </div>
            {(department !== "all" || year !== "all" || searchQuery !== "") ? (
              <Button 
                variant="outline" 
                className="rounded-xl border-dashed px-8"
                onClick={() => {
                  setDepartment("all");
                  setYear("all");
                  setSearchQuery("");
                }}
              >
                Clear all filters
              </Button>
            ) : isProfessor ? (
              <ResourceUploadDialog 
                onSuccess={fetchResources}
                trigger={
                  <Button className="rounded-xl px-8 gap-2 bg-primary shadow-lg shadow-primary/20">
                    Share a Resource
                  </Button>
                }
              />
            ) : null}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Resources;
