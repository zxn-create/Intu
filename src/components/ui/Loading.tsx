// D:\5G通信课程大作业\projects\src\components\ui\Loading.tsx
"use client";

import { Loader2 } from "lucide-react";

interface LoadingProps {
  size?: "sm" | "md" | "lg";
  text?: string;
}

export default function Loading({ size = "md", text = "加载中..." }: LoadingProps) {
  const sizeClass = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <Loader2 className={`${sizeClass[size]} text-purple-400 animate-spin`} />
      <p className="mt-3 text-purple-400 text-sm">{text}</p>
    </div>
  );
}