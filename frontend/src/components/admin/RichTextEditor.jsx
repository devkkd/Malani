"use client";

import { useRef, useEffect, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Pilcrow,
} from "lucide-react";

export default function RichTextEditor({
  value = "",
  onChange,
  placeholder = "Detailed product description...",
}) {
  const editorRef = useRef(null);
  const [activeFormats, setActiveFormats] = useState({});

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== (value || "")) {
      el.innerHTML = value || "";
    }
  }, [value]);

  const updateActiveFormats = () => {
    try {
      const block = (document.queryCommandValue("formatBlock") || "").toLowerCase();
      setActiveFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        ul: document.queryCommandState("insertUnorderedList"),
        ol: document.queryCommandState("insertOrderedList"),
        h1: block === "h1",
        h2: block === "h2",
        h3: block === "h3",
        p: block === "p" || block === "div" || block === "",
      });
    } catch {
      // Ignore browser selection query edge cases
    }
  };

  const exec = (command, arg = null) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, arg);
    if (onChange) {
      onChange(el.innerHTML);
    }
    updateActiveFormats();
  };

  const handleInput = () => {
    const el = editorRef.current;
    if (!el || !onChange) return;
    const html = el.innerHTML;
    const isEmpty = el.textContent.trim() === "" && !/<(img|ul|ol|h[1-6])/i.test(html);
    onChange(isEmpty ? "" : html);
    updateActiveFormats();
  };

  const btnClass = (active) =>
    `p-1.5 rounded border text-xs font-medium transition-colors flex items-center justify-center ${
      active
        ? "bg-[#666141] text-white border-[#666141]"
        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"
    }`;

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#666141] focus-within:border-transparent bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-gray-50 border-b border-gray-200">
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("bold");
          }}
          className={btnClass(activeFormats.bold)}
          title="Bold (Ctrl+B)"
        >
          <Bold size={15} />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("italic");
          }}
          className={btnClass(activeFormats.italic)}
          title="Italic (Ctrl+I)"
        >
          <Italic size={15} />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("underline");
          }}
          className={btnClass(activeFormats.underline)}
          title="Underline (Ctrl+U)"
        >
          <Underline size={15} />
        </button>

        <span className="h-5 w-px bg-gray-300 mx-1" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("formatBlock", "<h1>");
          }}
          className={btnClass(activeFormats.h1)}
          title="Heading 1"
        >
          <Heading1 size={15} />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("formatBlock", "<h2>");
          }}
          className={btnClass(activeFormats.h2)}
          title="Heading 2"
        >
          <Heading2 size={15} />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("formatBlock", "<h3>");
          }}
          className={btnClass(activeFormats.h3)}
          title="Heading 3"
        >
          <Heading3 size={15} />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("formatBlock", "<p>");
          }}
          className={btnClass(activeFormats.p)}
          title="Paragraph"
        >
          <Pilcrow size={15} />
        </button>

        <span className="h-5 w-px bg-gray-300 mx-1" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("insertUnorderedList");
          }}
          className={btnClass(activeFormats.ul)}
          title="Bullet List"
        >
          <List size={15} />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("insertOrderedList");
          }}
          className={btnClass(activeFormats.ol)}
          title="Numbered List"
        >
          <ListOrdered size={15} />
        </button>
      </div>

      {/* Editable Content Area */}
      <div className="relative">
        {!value && (
          <div className="pointer-events-none absolute top-3 left-4 text-gray-400 text-sm">
            {placeholder}
          </div>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          onKeyUp={updateActiveFormats}
          onMouseUp={updateActiveFormats}
          onFocus={updateActiveFormats}
          className="min-h-[160px] max-h-[400px] overflow-y-auto px-4 py-3 text-sm text-gray-800 outline-none leading-relaxed [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:my-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:my-2 [&_h3]:text-lg [&_h3]:font-medium [&_h3]:my-1.5 [&_p]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1.5"
        />
      </div>
    </div>
  );
}
