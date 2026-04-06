import { useState, useRef } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Upload, FileText, Check, Loader2, X, AlertCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface ResourceUploadDialogProps {
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

const departments = [
  { value: "civil", label: "Civil Engineering" },
  { value: "comp", label: "Computer Engineering" },
  { value: "mba", label: "MBA" },
  { value: "mech", label: "Mechanical Engineering" },
  { value: "entc", label: "E&TC Engineering" },
];

const years = [
  { value: "FE", label: "First Year (FE)" },
  { value: "SE", label: "Second Year (SE)" },
  { value: "TE", label: "Third Year (TE)" },
  { value: "BE", label: "Fourth Year (BE)" },
  { value: "MBA-1", label: "MBA - 1st Year" },
  { value: "MBA-2", label: "MBA - 2nd Year" },
];

export const ResourceUploadDialog = ({ onSuccess, trigger }: ResourceUploadDialogProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    department: "",
    year: "",
    subject: "",
  });
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      department: "",
      year: "",
      subject: "",
    });
    setSelectedFile(null);
    setUploadProgress(0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error("File size must be less than 10MB");
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("You must be logged in to upload resources");
      return;
    }
    if (!selectedFile) {
      toast.error("Please select a file to upload");
      return;
    }
    if (!formData.department || !formData.year) {
      toast.error("Please select department and year");
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      // 1. Upload file to Supabase Storage
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      setUploadProgress(30);
      
      const { data: storageData, error: storageError } = await supabase.storage
        .from('resources')
        .upload(filePath, selectedFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (storageError) throw storageError;

      setUploadProgress(60);

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('resources')
        .getPublicUrl(filePath);

      setUploadProgress(80);

      // 3. Save metadata to Database
      const { error: dbError } = await supabase
        .from('resources' as any)
        .insert({
          user_id: user.id,
          title: formData.title,
          description: formData.description,
          department: formData.department,
          subject: formData.subject,
          year: formData.year,
          file_url: publicUrl,
          file_type: selectedFile.type || fileExt || 'other',
          file_size: selectedFile.size,
        } as any);

      if (dbError) throw dbError;

      setUploadProgress(100);
      toast.success("Resource uploaded successfully!");
      setOpen(false);
      resetForm();
      onSuccess?.();
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error.message || "Failed to upload resource");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      setOpen(val);
      if (!val) resetForm();
    }}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-300">
            <Plus className="h-4 w-4" />
            Upload Resource
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] rounded-3xl border-none shadow-2xl backdrop-blur-xl bg-white/95 dark:bg-slate-900/95 p-0 overflow-hidden">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Share Resource
            </DialogTitle>
            <DialogDescription>
              Upload helpful material for your peers. Max file size: 10MB.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground/80">Title</Label>
              <Input
                id="title"
                required
                placeholder="e.g. Computer Networks Unit 1 Notes"
                className="rounded-xl bg-background/50 border-none ring-1 ring-border focus-visible:ring-primary/50 transition-all h-11"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                disabled={isUploading}
              />
            </div>

            {/* Department & Year Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground/80">Department</Label>
                <Select 
                  value={formData.department} 
                  onValueChange={(val) => setFormData(prev => ({ ...prev, department: val }))}
                  required
                  disabled={isUploading}
                >
                  <SelectTrigger className="rounded-xl bg-background/50 border-none ring-1 ring-border focus:ring-primary/50 h-11">
                    <SelectValue placeholder="Select Dept" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-xl">
                    {departments.map((dept) => (
                      <SelectItem key={dept.value} value={dept.value}>{dept.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground/80">Year</Label>
                <Select 
                  value={formData.year} 
                  onValueChange={(val) => setFormData(prev => ({ ...prev, year: val }))}
                  required
                  disabled={isUploading}
                >
                  <SelectTrigger className="rounded-xl bg-background/50 border-none ring-1 ring-border focus:ring-primary/50 h-11">
                    <SelectValue placeholder="Select Year" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-xl">
                    {years.map((y) => (
                      <SelectItem key={y.value} value={y.value}>{y.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Subject */}
            <div className="space-y-2">
              <Label htmlFor="subject" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground/80">Subject (Optional)</Label>
              <Input
                id="subject"
                placeholder="e.g. Discrete Mathematics"
                className="rounded-xl bg-background/50 border-none ring-1 ring-border focus-visible:ring-primary/50 h-11"
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                disabled={isUploading}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground/80">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Briefly describe what's in this resource..."
                className="rounded-xl bg-background/50 border-none ring-1 ring-border focus-visible:ring-primary/50 min-h-[80px]"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                disabled={isUploading}
              />
            </div>

            {/* File Upload Area */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground/80">File</Label>
              <div 
                className={cn(
                  "relative group cursor-pointer border-2 border-dashed rounded-2xl p-6 transition-all duration-300 flex flex-col items-center justify-center text-center space-y-2",
                  selectedFile ? "border-primary/50 bg-primary/5" : "border-muted hover:border-primary/30 hover:bg-muted/50",
                  isUploading && "opacity-50 cursor-not-allowed"
                )}
                onClick={() => !isUploading && fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.png"
                  disabled={isUploading}
                />
                
                {selectedFile ? (
                  <>
                    <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold truncate max-w-[200px]">{selectedFile.name}</p>
                      <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    {!isUploading && (
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="absolute top-2 right-2 rounded-full h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </>
                ) : (
                  <>
                    <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Upload className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">Click to browse or drag & drop</p>
                      <p className="text-xs text-muted-foreground">PDF, DOC, PPT, XLS, Images</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            {isUploading && (
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs font-semibold uppercase tracking-tighter">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-300" 
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="p-6 pt-2 bg-muted/30">
            <Button 
              type="button" 
              variant="ghost" 
              className="rounded-xl flex-1" 
              onClick={() => setOpen(false)}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="rounded-xl flex-1 gap-2 shadow-lg shadow-primary/20" 
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Publish
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
