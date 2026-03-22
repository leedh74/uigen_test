"use client";

import { Loader2, FileCode, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolInvocation {
  toolName: string;
  state: string;
  args?: Record<string, any>;
  result?: any;
}

interface ToolInvocationDisplayProps {
  tool: ToolInvocation;
}

function getFileOperationMessage(
  toolName: string,
  args?: Record<string, any>
): string {
  if (toolName === "str_replace_editor" && args) {
    const command = args.command;
    const path = args.path;
    const fileName = path ? path.split("/").pop() : "file";

    switch (command) {
      case "create":
        return `Creating file: ${fileName}`;
      case "str_replace":
        return `Editing file: ${fileName}`;
      case "insert":
        return `Inserting into: ${fileName}`;
      case "view":
        return `Viewing file: ${fileName}`;
      default:
        return toolName;
    }
  }

  if (toolName === "file_manager" && args) {
    const command = args.command;
    const path = args.path;
    const fileName = path ? path.split("/").pop() : "file";

    switch (command) {
      case "rename":
        return `Renaming: ${fileName}`;
      case "delete":
        return `Deleting: ${fileName}`;
      default:
        return toolName;
    }
  }

  return toolName;
}

export function ToolInvocationDisplay({
  tool,
}: ToolInvocationDisplayProps) {
  const message = getFileOperationMessage(tool.toolName, tool.args);
  const isComplete = tool.state === "result" && tool.result;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 mt-2 px-3 py-1.5 rounded-lg text-xs font-medium border",
        isComplete
          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
          : "bg-blue-50 border-blue-200 text-blue-700"
      )}
    >
      {isComplete ? (
        <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
      ) : (
        <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
      )}
      <FileCode className="w-3 h-3 flex-shrink-0 opacity-70" />
      <span>{message}</span>
    </div>
  );
}
