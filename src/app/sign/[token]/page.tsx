"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SignatureCanvas } from "@/components/signature/signature-canvas";
import { TypedSignature } from "@/components/signature/typed-signature";
import { SignatureUpload } from "@/components/signature/signature-upload";
import {
  FileSignature,
  Download,
  CheckCircle,
  Calendar,
  User,
  Building2,
  FileText,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { AgreementWithRelations } from "@/types";
import { formatDate } from "@/lib/utils";

export default function SignPage() {
  const params = useParams();
  const token = params.token as string;

  const [agreement, setAgreement] = useState<AgreementWithRelations | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigned, setIsSigned] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [signatureType, setSignatureType] = useState<"drawn" | "typed" | "uploaded">("drawn");
  const [signatureFont, setSignatureFont] = useState<string | undefined>();
  const [signDate, setSignDate] = useState(new Date().toISOString().split("T")[0]);
  const [signTitle, setSignTitle] = useState("");

  useEffect(() => {
    fetchAgreement();
  }, [token]);

  const fetchAgreement = async () => {
    try {
      const response = await fetch(`/api/agreements/${token}`);
      if (response.ok) {
        const data = await response.json();
        setAgreement(data);
        if (data.status === "signed") {
          setIsSigned(true);
        }
      } else {
        toast.error("Agreement not found or has expired");
      }
    } catch (error) {
      toast.error("Failed to load agreement");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignatureChange = (data: string | null) => {
    setSignatureData(data);
  };

  const handleTypedSignatureChange = (data: { text: string; font: string; size: number } | null) => {
    if (data) {
      setSignatureData(data.text);
      setSignatureFont(data.font);
    } else {
      setSignatureData(null);
    }
  };

  const handleSubmit = async () => {
    if (!signatureData) {
      toast.error("Please provide your signature");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/agreements/${token}/sign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          signatureData,
          signatureType,
          signatureFont,
          date: signDate,
          title: signTitle,
        }),
      });

      if (response.ok) {
        toast.success("Agreement signed successfully!");
        setIsSigned(true);
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to sign agreement");
      }
    } catch (error) {
      toast.error("Failed to sign agreement");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!agreement) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-8">
            <AlertCircle className="w-16 h-16 mx-auto text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Agreement Not Found
            </h1>
            <p className="text-gray-500">
              The agreement you are looking for does not exist or has expired.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSigned) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <Card className="text-center">
            <CardContent className="pt-12 pb-12">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-emerald-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Agreement Signed Successfully!
              </h1>
              <p className="text-gray-600 mb-2">
                Thank you, <strong>{agreement.client?.name}</strong>.
              </p>
              <p className="text-gray-500 mb-8">
                Your agreement has been signed on{" "}
                {formatDate(agreement.signedDate || new Date())}.
              </p>
              {agreement.signedPdfUrl && (
                <Button asChild className="bg-gradient-to-r from-emerald-500 to-teal-600">
                  <a href={agreement.signedPdfUrl} download>
                    <Download className="w-4 h-4 mr-2" />
                    Download Signed PDF
                  </a>
                </Button>
              )}
              <p className="text-sm text-gray-400 mt-6">
                A confirmation email has been sent to {agreement.client?.email}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <FileSignature className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-gray-900">SignFlow</h1>
                <p className="text-xs text-gray-500">Secure E-Signature Platform</p>
              </div>
            </div>
            <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">
              Pending Signature
            </Badge>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Agreement Info */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle className="text-2xl">{agreement.template?.name}</CardTitle>
                <p className="text-gray-500 mt-1">Agreement ID: {agreement.uniqueToken.slice(0, 8).toUpperCase()}</p>
              </div>
              <div className="text-sm text-gray-500">
                <p>Sent on {formatDate(agreement.sentDate)}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-6 text-sm">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">{agreement.client?.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">
                  {agreement.client?.company || "No company"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">{agreement.client?.email}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Agreement Content */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Agreement Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  className="prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: agreement.agreementContent }}
                />
              </CardContent>
            </Card>
          </div>

          {/* Signature Section */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Sign Agreement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Tabs 
                  defaultValue="draw" 
                  onValueChange={(value) => setSignatureType(value as "drawn" | "typed" | "uploaded")}
                >
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="draw">Draw</TabsTrigger>
                    <TabsTrigger value="type">Type</TabsTrigger>
                    <TabsTrigger value="upload">Upload</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="draw" className="mt-4">
                    <SignatureCanvas
                      onChange={handleSignatureChange}
                      width={280}
                      height={150}
                    />
                  </TabsContent>
                  
                  <TabsContent value="type" className="mt-4">
                    <TypedSignature
                      onChange={handleTypedSignatureChange}
                      defaultName={agreement.client?.name}
                    />
                  </TabsContent>
                  
                  <TabsContent value="upload" className="mt-4">
                    <SignatureUpload onChange={handleSignatureChange} />
                  </TabsContent>
                </Tabs>

                <Separator />

                {/* Additional Fields */}
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="sign-date">Date</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <Input
                        id="sign-date"
                        type="date"
                        value={signDate}
                        onChange={(e) => setSignDate(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="sign-title">Title/Position (Optional)</Label>
                    <Input
                      id="sign-title"
                      placeholder="e.g., CEO, Manager"
                      value={signTitle}
                      onChange={(e) => setSignTitle(e.target.value)}
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={!signatureData || isSubmitting}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  size="lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Signing...
                    </>
                  ) : (
                    <>
                      <FileSignature className="w-4 h-4 mr-2" />
                      Sign Agreement
                    </>
                  )}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  By clicking "Sign Agreement", you agree to the terms and conditions outlined above.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
