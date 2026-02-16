import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { UploadResult } from "@/types";

// R2 Client Configuration
const r2Client = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT || "",
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || "";
const PUBLIC_URL = process.env.R2_PUBLIC_URL || "";

export async function uploadFile(
  file: Buffer,
  key: string,
  contentType: string
): Promise<UploadResult> {
  try {
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: file,
      ContentType: contentType,
    });

    await r2Client.send(command);

    const url = PUBLIC_URL ? `${PUBLIC_URL}/${key}` : `${process.env.R2_ENDPOINT}/${BUCKET_NAME}/${key}`;

    return {
      url,
      key,
      size: file.length,
      contentType,
    };
  } catch (error) {
    console.error("Upload error:", error);
    throw new Error("Failed to upload file");
  }
}

export async function getSignedDownloadUrl(key: string, expiresIn: number = 3600): Promise<string> {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    return await getSignedUrl(r2Client, command, { expiresIn });
  } catch (error) {
    console.error("Get signed URL error:", error);
    throw new Error("Failed to generate download URL");
  }
}

export async function deleteFile(key: string): Promise<void> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    await r2Client.send(command);
  } catch (error) {
    console.error("Delete error:", error);
    throw new Error("Failed to delete file");
  }
}

export function generateFileKey(
  type: "signature" | "pdf" | "logo" | "document",
  id: string,
  extension: string
): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  
  switch (type) {
    case "signature":
      return `signatures/${id}/${timestamp}-${random}.${extension}`;
    case "pdf":
      return `pdfs/${id}/${timestamp}-${random}.${extension}`;
    case "logo":
      return `logos/${timestamp}-${random}.${extension}`;
    case "document":
      return `documents/${id}/${timestamp}-${random}.${extension}`;
    default:
      return `misc/${timestamp}-${random}.${extension}`;
  }
}

export async function uploadSignatureImage(
  base64Data: string,
  agreementId: string
): Promise<UploadResult> {
  // Remove data URL prefix if present
  const base64Image = base64Data.replace(/^data:image\/\w+;base64,/, "");
  const buffer = Buffer.from(base64Image, "base64");
  
  const key = generateFileKey("signature", agreementId, "png");
  
  return uploadFile(buffer, key, "image/png");
}

export async function uploadPdf(
  pdfBuffer: Buffer,
  agreementId: string,
  filename: string
): Promise<UploadResult> {
  const key = generateFileKey("pdf", agreementId, "pdf");
  
  return uploadFile(pdfBuffer, key, "application/pdf");
}

export async function uploadLogo(
  file: Buffer,
  filename: string
): Promise<UploadResult> {
  const extension = filename.split(".").pop() || "png";
  const key = generateFileKey("logo", "company", extension);
  
  return uploadFile(file, key, `image/${extension}`);
}
