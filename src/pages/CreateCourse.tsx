import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { Upload, FileText, Link, Loader2 } from 'lucide-react';

const CreateCourse = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [contentType, setContentType] = useState<'text' | 'file' | 'url'>('text');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    url: '',
    difficulty: '1'
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === 'application/pdf' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const reader = new FileReader();
      reader.onload = (e) => {
        // For demo purposes, we'll extract text content
        // In production, you'd use a proper PDF/DOCX parser
        const content = `Uploaded file: ${file.name}\nContent will be processed by AI`;
        setFormData(prev => ({ ...prev, content }));
      };
      reader.readAsText(file);
    } else {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF or DOCX file",
        variant: "destructive"
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      let content = formData.content;
      let sourceType = contentType;

      if (contentType === 'url' && formData.url) {
        // For demo, we'll use the URL as content
        // In production, you'd scrape the webpage
        content = `Content from URL: ${formData.url}`;
        sourceType = 'url';
      }

      const { data, error } = await supabase.functions.invoke('generate-course', {
        body: {
          content,
          contentType: sourceType,
          title: formData.title,
          difficulty: parseInt(formData.difficulty)
        }
      });

      if (error) throw error;

      toast({
        title: "Course created successfully!",
        description: "Your AI-powered course is ready to learn"
      });

      navigate(`/course/${data.courseId}`);
    } catch (error: any) {
      toast({
        title: "Failed to create course",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 px-4">
      <div className="max-w-2xl mx-auto">
        <Card className="glass-card animate-slide-in-up">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold liquid-gradient">
              Create AI Course
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Upload content and let AI create a personalized course for you
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Course Title (Optional)
                </label>
                <Input
                  placeholder="AI will generate a title if left empty"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="glass-button"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Difficulty Level
                </label>
                <Select value={formData.difficulty} onValueChange={(value) => setFormData(prev => ({ ...prev, difficulty: value }))}>
                  <SelectTrigger className="glass-button">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Beginner (1/5)</SelectItem>
                    <SelectItem value="2">Elementary (2/5)</SelectItem>
                    <SelectItem value="3">Intermediate (3/5)</SelectItem>
                    <SelectItem value="4">Advanced (4/5)</SelectItem>
                    <SelectItem value="5">Expert (5/5)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Content Source
                </label>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <Button
                    type="button"
                    variant={contentType === 'text' ? 'default' : 'outline'}
                    onClick={() => setContentType('text')}
                    className="glass-button"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Text
                  </Button>
                  <Button
                    type="button"
                    variant={contentType === 'file' ? 'default' : 'outline'}
                    onClick={() => setContentType('file')}
                    className="glass-button"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    File
                  </Button>
                  <Button
                    type="button"
                    variant={contentType === 'url' ? 'default' : 'outline'}
                    onClick={() => setContentType('url')}
                    className="glass-button"
                  >
                    <Link className="w-4 h-4 mr-2" />
                    URL
                  </Button>
                </div>

                {contentType === 'text' && (
                  <Textarea
                    placeholder="Paste your text content here..."
                    value={formData.content}
                    onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                    className="glass-button min-h-[200px]"
                    required
                  />
                )}

                {contentType === 'file' && (
                  <div className="border-2 border-dashed border-glass-border rounded-lg p-8 text-center">
                    <Upload className="w-8 h-8 mx-auto mb-4 text-muted-foreground" />
                    <input
                      type="file"
                      accept=".pdf,.docx"
                      onChange={handleFileUpload}
                      className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/80"
                      required
                    />
                    <p className="text-sm text-muted-foreground mt-2">
                      Upload PDF or DOCX files
                    </p>
                  </div>
                )}

                {contentType === 'url' && (
                  <Input
                    placeholder="https://example.com/article"
                    value={formData.url}
                    onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                    className="glass-button"
                    type="url"
                    required
                  />
                )}
              </div>

              <Button
                type="submit"
                className="w-full glass-button glow-effect ripple-effect"
                disabled={loading}
              >
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Generate Course with AI
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CreateCourse;