import { PDFDocument, PDFPage, StandardFonts, rgb, PDFImage } from "pdf-lib";
import { AgreementWithRelations } from "@/types";

export async function generateSignedPdf(
  agreement: AgreementWithRelations,
  signatureImageBase64?: string
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]); // US Letter size
  
  const { width, height } = page.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  let yPosition = height - 50;
  const margin = 50;
  const lineHeight = 20;
  
  // Helper function to add text
  const addText = (
    text: string,
    options: {
      size?: number;
      bold?: boolean;
      color?: ReturnType<typeof rgb>;
      x?: number;
      y?: number;
      maxWidth?: number;
    } = {}
  ) => {
    const {
      size = 12,
      bold = false,
      color = rgb(0, 0, 0),
      x = margin,
      y = yPosition,
      maxWidth = width - 2 * margin,
    } = options;
    
    const selectedFont = bold ? boldFont : font;
    
    // Simple word wrapping
    const words = text.split(" ");
    let line = "";
    const lines: string[] = [];
    
    for (const word of words) {
      const testLine = line + (line ? " " : "") + word;
      const testWidth = selectedFont.widthOfTextAtSize(testLine, size);
      
      if (testWidth > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = testLine;
      }
    }
    lines.push(line);
    
    for (const lineText of lines) {
      if (yPosition < margin + lineHeight) {
        // Add new page if needed
        const newPage = pdfDoc.addPage([612, 792]);
        yPosition = newPage.getSize().height - 50;
      }
      
      page.drawText(lineText, {
        x,
        y: yPosition,
        size,
        font: selectedFont,
        color,
      });
      
      yPosition -= lineHeight;
    }
    
    return yPosition;
  };
  
  // Add header
  addText(agreement.client?.company || "Agreement", { size: 24, bold: true });
  yPosition -= 20;
  
  // Add agreement metadata
  addText(`Agreement ID: ${agreement.uniqueToken}`, { size: 10, color: rgb(0.4, 0.4, 0.4) });
  addText(`Date: ${new Date(agreement.sentDate).toLocaleDateString()}`, { size: 10, color: rgb(0.4, 0.4, 0.4) });
  yPosition -= 30;
  
  // Add horizontal line
  page.drawLine({
    start: { x: margin, y: yPosition },
    end: { x: width - margin, y: yPosition },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.8),
  });
  yPosition -= 30;
  
  // Parse and add agreement content
  const content = agreement.agreementContent;
  
  // Simple HTML parsing (for basic formatting)
  const cleanContent = content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
  
  addText(cleanContent, { size: 11 });
  
  yPosition -= 40;
  
  // Add signature section
  if (agreement.status === "signed" && agreement.signatureData) {
    // Add horizontal line
    page.drawLine({
      start: { x: margin, y: yPosition },
      end: { x: width - margin, y: yPosition },
      thickness: 1,
      color: rgb(0.8, 0.8, 0.8),
    });
    yPosition -= 30;
    
    addText("SIGNATURE", { size: 14, bold: true });
    yPosition -= 20;
    
    // Add signature image if available
    if (signatureImageBase64) {
      try {
        const base64Data = signatureImageBase64.replace(/^data:image\/\w+;base64,/, "");
        const signatureImage = await pdfDoc.embedPng(Buffer.from(base64Data, "base64"));
        
        const imgWidth = 200;
        const imgHeight = (signatureImage.height / signatureImage.width) * imgWidth;
        
        page.drawImage(signatureImage, {
          x: margin,
          y: yPosition - imgHeight,
          width: imgWidth,
          height: imgHeight,
        });
        
        yPosition -= imgHeight + 20;
      } catch (error) {
        console.error("Error embedding signature image:", error);
        // Fallback to text signature
        addText(agreement.client?.name || "Signed", { size: 24, bold: true });
      }
    } else {
      // Text-based signature
      addText(agreement.client?.name || "Signed", { size: 24, bold: true });
    }
    
    yPosition -= 10;
    
    // Add signature details
    addText(`Signed by: ${agreement.client?.name}`, { size: 11 });
    addText(`Date: ${agreement.signedDate ? new Date(agreement.signedDate).toLocaleString() : "N/A"}`, { size: 11 });
    addText(`Signature Type: ${agreement.signatureType || "Unknown"}`, { size: 11 });
    
    if (agreement.signedIp) {
      addText(`IP Address: ${agreement.signedIp}`, { size: 9, color: rgb(0.5, 0.5, 0.5) });
    }
  }
  
  // Add footer on each page
  const pages = pdfDoc.getPages();
  for (let i = 0; i < pages.length; i++) {
    const currentPage = pages[i];
    const footerY = 30;
    
    currentPage.drawLine({
      start: { x: margin, y: footerY + 15 },
      end: { x: width - margin, y: footerY + 15 },
      thickness: 0.5,
      color: rgb(0.8, 0.8, 0.8),
    });
    
    currentPage.drawText(
      `Page ${i + 1} of ${pages.length} | Agreement ID: ${agreement.uniqueToken}`,
      {
        x: margin,
        y: footerY,
        size: 8,
        font,
        color: rgb(0.5, 0.5, 0.5),
      }
    );
    
    currentPage.drawText(
      "Generated by E-Signature Platform",
      {
        x: width - margin - 150,
        y: footerY,
        size: 8,
        font,
        color: rgb(0.5, 0.5, 0.5),
      }
    );
  }
  
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

export async function generateUnsignedPdf(
  content: string,
  title: string,
  clientName: string
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]);
  
  const { width, height } = page.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  let yPosition = height - 50;
  const margin = 50;
  const lineHeight = 20;
  
  // Add header
  page.drawText(title, {
    x: margin,
    y: yPosition,
    size: 24,
    font: boldFont,
    color: rgb(0, 0, 0),
  });
  yPosition -= 40;
  
  page.drawText(`Prepared for: ${clientName}`, {
    x: margin,
    y: yPosition,
    size: 12,
    font,
    color: rgb(0.4, 0.4, 0.4),
  });
  yPosition -= 40;
  
  // Add horizontal line
  page.drawLine({
    start: { x: margin, y: yPosition },
    end: { x: width - margin, y: yPosition },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.8),
  });
  yPosition -= 30;
  
  // Clean and add content
  const cleanContent = content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
  
  // Word wrap and add content
  const words = cleanContent.split(" ");
  let line = "";
  
  for (const word of words) {
    const testLine = line + (line ? " " : "") + word;
    const testWidth = font.widthOfTextAtSize(testLine, 11);
    
    if (testWidth > width - 2 * margin && line) {
      if (yPosition < margin + lineHeight) {
        const newPage = pdfDoc.addPage([612, 792]);
        yPosition = newPage.getSize().height - 50;
      }
      
      page.drawText(line, {
        x: margin,
        y: yPosition,
        size: 11,
        font,
        color: rgb(0, 0, 0),
      });
      
      yPosition -= lineHeight;
      line = word;
    } else {
      line = testLine;
    }
  }
  
  if (line) {
    page.drawText(line, {
      x: margin,
      y: yPosition,
      size: 11,
      font,
      color: rgb(0, 0, 0),
    });
  }
  
  // Add signature placeholder
  yPosition -= 60;
  
  if (yPosition < 150) {
    const newPage = pdfDoc.addPage([612, 792]);
    yPosition = newPage.getSize().height - 50;
  }
  
  page.drawLine({
    start: { x: margin, y: yPosition },
    end: { x: width - margin, y: yPosition },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.8),
  });
  yPosition -= 30;
  
  page.drawText("SIGNATURE REQUIRED", {
    x: margin,
    y: yPosition,
    size: 14,
    font: boldFont,
    color: rgb(0.8, 0.2, 0.2),
  });
  yPosition -= 30;
  
  page.drawText("Please sign this document electronically using the provided link.", {
    x: margin,
    y: yPosition,
    size: 11,
    font,
    color: rgb(0.4, 0.4, 0.4),
  });
  
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}
