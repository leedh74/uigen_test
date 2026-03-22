import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ToolInvocationDisplay } from "../ToolInvocationDisplay";

describe("ToolInvocationDisplay", () => {
  describe("str_replace_editor tool", () => {
    it("should display 'Creating file' message for create command", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "pending",
        args: {
          command: "create",
          path: "/src/components/Button.tsx",
        },
      };

      render(<ToolInvocationDisplay tool={tool} />);
      expect(screen.getByText("Creating file: Button.tsx")).toBeTruthy();
    });

    it("should display 'Editing file' message for str_replace command", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "pending",
        args: {
          command: "str_replace",
          path: "/App.jsx",
        },
      };

      render(<ToolInvocationDisplay tool={tool} />);
      expect(screen.getByText("Editing file: App.jsx")).toBeTruthy();
    });

    it("should display 'Inserting into' message for insert command", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "pending",
        args: {
          command: "insert",
          path: "/config/settings.json",
        },
      };

      render(<ToolInvocationDisplay tool={tool} />);
      expect(screen.getByText("Inserting into: settings.json")).toBeTruthy();
    });

    it("should display 'Viewing file' message for view command", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "pending",
        args: {
          command: "view",
          path: "/README.md",
        },
      };

      render(<ToolInvocationDisplay tool={tool} />);
      expect(screen.getByText("Viewing file: README.md")).toBeTruthy();
    });

    it("should extract filename from nested path", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "pending",
        args: {
          command: "create",
          path: "/src/components/cards/ProductCard.jsx",
        },
      };

      render(<ToolInvocationDisplay tool={tool} />);
      expect(screen.getByText("Creating file: ProductCard.jsx")).toBeTruthy();
    });
  });

  describe("file_manager tool", () => {
    it("should display 'Renaming' message for rename command", () => {
      const tool = {
        toolName: "file_manager",
        state: "pending",
        args: {
          command: "rename",
          path: "/old-name.tsx",
        },
      };

      render(<ToolInvocationDisplay tool={tool} />);
      expect(screen.getByText("Renaming: old-name.tsx")).toBeTruthy();
    });

    it("should display 'Deleting' message for delete command", () => {
      const tool = {
        toolName: "file_manager",
        state: "pending",
        args: {
          command: "delete",
          path: "/to-delete.tsx",
        },
      };

      render(<ToolInvocationDisplay tool={tool} />);
      expect(screen.getByText("Deleting: to-delete.tsx")).toBeTruthy();
    });
  });

  describe("visual states", () => {
    it("should show loading state with spinner when tool is pending", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "pending",
        args: {
          command: "create",
          path: "/file.tsx",
        },
      };

      const { container } = render(<ToolInvocationDisplay tool={tool} />);
      const spinner = container.querySelector(".animate-spin");
      expect(spinner).toBeTruthy();
    });

    it("should show success state with checkmark when tool is complete", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "result",
        result: { success: true },
        args: {
          command: "create",
          path: "/file.tsx",
        },
      };

      const { container } = render(<ToolInvocationDisplay tool={tool} />);
      const checkCircle = container.querySelector('[data-lucide="check-circle-2"]');
      // Check for the success state styling
      const wrapper = container.querySelector(".bg-emerald-50");
      expect(wrapper).toBeTruthy();
    });

    it("should apply blue styling for pending state", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "pending",
        args: {
          command: "create",
          path: "/file.tsx",
        },
      };

      const { container } = render(<ToolInvocationDisplay tool={tool} />);
      const wrapper = container.querySelector(".bg-blue-50");
      expect(wrapper).toBeTruthy();
    });

    it("should apply green styling for completed state", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "result",
        result: { success: true },
        args: {
          command: "create",
          path: "/file.tsx",
        },
      };

      const { container } = render(<ToolInvocationDisplay tool={tool} />);
      const wrapper = container.querySelector(".bg-emerald-50");
      expect(wrapper).toBeTruthy();
    });
  });

  describe("edge cases", () => {
    it("should handle missing args gracefully", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "pending",
      };

      render(<ToolInvocationDisplay tool={tool as any} />);
      expect(screen.getByText("str_replace_editor")).toBeTruthy();
    });

    it("should display tool name for unknown tool", () => {
      const tool = {
        toolName: "unknown_tool",
        state: "pending",
        args: {},
      };

      render(<ToolInvocationDisplay tool={tool} />);
      expect(screen.getByText("unknown_tool")).toBeTruthy();
    });

    it("should handle missing path in args", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "pending",
        args: {
          command: "create",
        },
      };

      render(<ToolInvocationDisplay tool={tool} />);
      expect(screen.getByText("Creating file: file")).toBeTruthy();
    });

    it("should handle incomplete result object", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "result",
        result: null,
        args: {
          command: "create",
          path: "/file.tsx",
        },
      };

      const { container } = render(<ToolInvocationDisplay tool={tool} />);
      const spinner = container.querySelector(".animate-spin");
      // Should still show pending state if result is null
      expect(spinner).toBeTruthy();
    });
  });

  describe("icons", () => {
    it("should render file code and loader icon", () => {
      const tool = {
        toolName: "str_replace_editor",
        state: "pending",
        args: {
          command: "create",
          path: "/file.tsx",
        },
      };

      const { container } = render(<ToolInvocationDisplay tool={tool} />);
      // Check that icons are present in the component
      const icons = container.querySelectorAll("svg");
      expect(icons.length >= 2).toBeTruthy(); // At least spinner and file icon
    });
  });
});
