// D:\5G通信课程大作业\projects\src\components\shop\Toast.tsx
"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";

interface ToastProps {
  message: string;
  duration?: number;
  onClose: () => void;
}

export default function Toast({ message, duration = 2000, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-green-500 text-white text-sm shadow-lg flex items-center gap-2 animate-bounce">
      <Check className="w-4 h-4" /> {message}
    </div>
  );
}