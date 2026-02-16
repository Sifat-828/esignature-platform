"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, Eye, Loader2, User, FileText, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { Client, Template } from "@/types";

export default function SendAgreementPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isSent, setIsSent] = useState(false);
  
  const [formData, setFormData] = useState({
    clientId: "",
    templateId: "",
    emailSubject: "Please sign your agreement",
    emailBody: "",
    additionalNotes: "",
  });

  const [previewContent, setPreviewContent] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    updatePreview();
  }, [formData.clientId, formData.templateId]);

  const fetchData = async () => {
    try {
      const [clientsRes, templatesRes] = await Promise.all([
        fetch("/api/clients"),
        fetch("/api/templates"),
      ]);

      if (clientsRes.ok && templatesRes.ok) {
        const clientsData = await clientsRes.json();
        const templatesData = await templatesRes.json();
        setClients(clientsData.clients);
        setTemplates(templatesData.templates);
      }
    } catch (error) {
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreview = () => {
    const selectedClient = clients.find((c) => c.id.toString() === formData.clientId);
    const selectedTemplate = templates.find((t) => t.id.toString() === formData.templateId);

    if (selectedTemplate) {
      let content = selectedTemplate.content
        .replace(/\{\{client_name\}\}/g, selectedClient?.name || "[Client Name]")
        .replace(/\{\{client_email\}\}/g, selectedClient?.email || "[Client Email]")
        .replace(/\{\{company_name\}\}/g, selectedClient?.company || "[Company]")
        .replace(/\{\{date\}\}/g, new Date().toLocaleDateString())
        .replace(/\{\{agreement_id\}\}/g, "[Agreement ID]");
      setPreviewContent(content);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.clientId || !formData.templateId) {
      toast.error("Please select a client and template");
      return;
    }

    setIsSending(true);

    try {
      const response = await fetch("/api/agreements/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: parseInt(formData.clientId),
          templateId: parseInt(formData.templateId),
          emailSubject: formData.emailSubject,
          emailBody: formData.emailBody,
          additionalNotes: formData.additionalNotes,
        }),
      });

      if (response.ok) {
        toast.success("Agreement sent successfully!");
        setIsSent(true);
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to send agreement");
      }
    } catch (error) {
      toast.error("Failed to send agreement");
    } finally {
      setIsSending(false);
    }
  };

  if (isSent) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="text-center">
          <CardContent className="pt-12 pb-12">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-emerald-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Agreement Sent!
            </h1>
            <p className="text-gray-600 mb-8">
              The agreement has been sent to the client for signature.
            </p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => setIsSent(false)}>
                Send Another
              </Button>
              <Button asChild className="bg-gradient-to-r from-blue-500 to-purple-600">
                <a href="/dashboard/agreements">View Agreements</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Send Agreement</h1>
        <p className="text-gray-500 mt-1">Send an agreement to a client for signature</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Agreement Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-10" />
                  <Skeleton className="h-10" />
                  <Skeleton className="h-10" />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="client">Select Client *</Label>
                    <Select
                      value={formData.clientId}
                      onValueChange={(value) => setFormData({ ...formData, clientId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a client..." />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem key={client.id} value={client.id.toString()}>
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" />
                              {client.name} ({client.email})
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="template">Select Template *</Label>
                    <Select
                      value={formData.templateId}
                      onValueChange={(value) => setFormData({ ...formData, templateId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a template..." />
                      </SelectTrigger>
                      <SelectContent>
                        {templates.map((template) => (
                          <SelectItem key={template.id} value={template.id.toString()}>
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              {template.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Email Subject</Label>
                    <Input
                      id="subject"
                      value={formData.emailSubject}
                      onChange={(e) => setFormData({ ...formData, emailSubject: e.target.value })}
                      placeholder="Please sign your agreement"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="body">Email Message (Optional)</Label>
                    <Textarea
                      id="body"
                      value={formData.emailBody}
                      onChange={(e) => setFormData({ ...formData, emailBody: e.target.value })}
                      placeholder="Enter a custom message for the email..."
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Additional Notes (Optional)</Label>
                    <Input
                      id="notes"
                      value={formData.additionalNotes}
                      onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                      placeholder="Any additional notes..."
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowPreview(!showPreview)}
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      {showPreview ? "Hide Preview" : "Show Preview"}
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSending || !formData.clientId || !formData.templateId}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600"
                    >
                      {isSending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Send Agreement
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Preview */}
        {(showPreview || previewContent) && (
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent>
              {previewContent ? (
                <div 
                  className="prose max-w-none border rounded-lg p-4 bg-gray-50"
                  dangerouslySetInnerHTML={{ __html: previewContent }}
                />
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <FileText className="w-12 h-12 mx-auto mb-4" />
                  <p>Select a client and template to see preview</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
