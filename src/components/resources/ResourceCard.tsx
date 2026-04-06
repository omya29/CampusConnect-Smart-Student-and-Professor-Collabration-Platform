import { FileText, Download, User, Calendar, ExternalLink, FileType } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface ResourceCardProps {
  id: string;
  title: string;
  description?: string;
  department: string;
  subject?: string;
  year: string;
  file_url: string;
  file_type: string;
  file_size: number;
  download_count: number;
  created_at: string;
  uploader_name?: string;
  className?: string;
  onDownload?: (id: string, url: string) => void;
}

const getFileIcon = (type: string) => {
  const t = type.toLowerCase();
  if (t.includes('pdf')) return <FileText className="text-red-500" />;
  if (t.includes('doc')) return <FileText className="text-blue-500" />;
  if (t.includes('xls') || t.includes('csv')) return <FileType className="text-green-500" />;
  if (t.includes('ppt')) return <FileType className="text-orange-500" />;
  if (t.includes('jpg') || t.includes('png') || t.includes('image')) return <FileType className="text-purple-500" />;
  return <FileText className="text-gray-500" />;
};

const formatSize = (bytes: number) => {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

export const ResourceCard = ({
  id,
  title,
  description,
  department,
  subject,
  year,
  file_url,
  file_type,
  file_size,
  download_count,
  created_at,
  uploader_name = "Anonymous",
  className,
  onDownload
}: ResourceCardProps) => {
  return (
    <Card className={cn(
      "group overflow-hidden border bg-card/50 hover:bg-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300",
      className
    )}>
      <CardHeader className="p-4 pb-2">
        <div className="flex justify-between items-start gap-2">
          <div className="p-2 rounded-lg bg-secondary/50 group-hover:bg-primary/10 transition-colors">
            {getFileIcon(file_type)}
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wider opacity-70">
              {year}
            </Badge>
            <Badge className="bg-primary/80 hover:bg-primary text-[10px] uppercase transition-all">
              {department}
            </Badge>
          </div>
        </div>
        <CardTitle className="text-lg mt-3 line-clamp-1 group-hover:text-primary transition-colors">
          {title}
        </CardTitle>
        {subject && (
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-tight">
            {subject}
          </p>
        )}
      </CardHeader>
      
      <CardContent className="p-4 pt-0 space-y-3">
        {description && (
          <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
            {description}
          </p>
        )}
        
        <div className="flex flex-col gap-2 pt-2 border-t border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <User className="h-3 w-3" />
            <span className="truncate">Uploaded by {uploader_name}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{formatDistanceToNow(new Date(created_at), { addSuffix: true })}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-muted-foreground uppercase">Size</span>
          <span className="text-sm font-semibold">{formatSize(file_size)}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-bold text-muted-foreground uppercase">Downloads</span>
          <span className="text-sm font-semibold">{download_count}</span>
        </div>
        <Button 
          onClick={() => onDownload?.(id, file_url)}
          size="sm" 
          className="ml-auto gap-2 shadow-sm active:scale-95 transition-transform"
        >
          <Download className="h-4 w-4" />
          Download
        </Button>
      </CardFooter>
    </Card>
  );
};
