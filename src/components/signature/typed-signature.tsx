"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

interface TypedSignatureProps {
  onChange: (signatureData: { text: string; font: string; size: number } | null) => void;
  defaultName?: string;
  className?: string;
}

const SIGNATURE_FONTS = [
  { id: "dancing-script", name: "Elegant Script", family: "'Dancing Script', cursive" },
  { id: "great-vibes", name: "Great Vibes", family: "'Great Vibes', cursive" },
  { id: "sacramento", name: "Sacramento", family: "'Sacramento', cursive" },
  { id: "alex-brush", name: "Alex Brush", family: "'Alex Brush', cursive" },
  { id: "allura", name: "Allura", family: "'Allura', cursive" },
  { id: "pinyon-script", name: "Pinyon Script", family: "'Pinyon Script', cursive" },
];

export function TypedSignature({
  onChange,
  defaultName = "",
  className,
}: TypedSignatureProps) {
  const [name, setName] = useState(defaultName);
  const [selectedFont, setSelectedFont] = useState(SIGNATURE_FONTS[0].id);
  const [fontSize, setFontSize] = useState(48);

  const currentFont = SIGNATURE_FONTS.find((f) => f.id === selectedFont);

  useEffect(() => {
    if (name.trim()) {
      onChange({
        text: name,
        font: selectedFont,
        size: fontSize,
      });
    } else {
      onChange(null);
    }
  }, [name, selectedFont, fontSize, onChange]);

  return (
    <div className={className}>
      {/* Name Input */}
      <div className="mb-4">
        <Label htmlFor="signature-name" className="text-sm text-gray-600">
          Type Your Full Name
        </Label>
        <Input
          id="signature-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your full name"
          className="mt-1"
        />
      </div>

      {/* Font Selection */}
      <div className="mb-4">
        <Label className="text-sm text-gray-600">Signature Style</Label>
        <Select value={selectedFont} onValueChange={setSelectedFont}>
          <SelectTrigger className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SIGNATURE_FONTS.map((font) => (
              <SelectItem key={font.id} value={font.id}>
                <span style={{ fontFamily: font.family }}>{font.name}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Font Size */}
      <div className="mb-6">
        <Label className="text-sm text-gray-600">Size</Label>
        <div className="flex items-center gap-4 mt-1">
          <Slider
            value={[fontSize]}
            onValueChange={(value) => setFontSize(value[0])}
            min={24}
            max={72}
            step={4}
            className="flex-1"
          />
          <span className="text-sm text-gray-500 w-12">{fontSize}px</span>
        </div>
      </div>

      {/* Preview */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 bg-white">
        <p className="text-xs text-gray-400 mb-2 uppercase tracking-wide">
          Preview
        </p>
        <div className="min-h-[80px] flex items-center justify-center">
          {name.trim() ? (
            <span
              style={{
                fontFamily: currentFont?.family || "cursive",
                fontSize: `${fontSize}px`,
                color: "#000000",
              }}
            >
              {name}
            </span>
          ) : (
            <span className="text-gray-400 italic">
              Your signature will appear here
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
