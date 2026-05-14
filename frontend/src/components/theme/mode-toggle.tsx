import { Moon, Sun, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "./theme-provider";

export function ModeToggle() {
  const { theme, setTheme } = useTheme();

  const themes = [
    { name: "light", icon: Sun, label: "Light" },
    { name: "dark", icon: Moon, label: "Dark" },
    { name: "system", icon: Monitor, label: "System" },
  ];

  return (
    <div className="flex items-center bg-muted/50 rounded-lg p-1 gap-1">
      {themes.map(({ name, icon: Icon }) => (
        <Button
          key={name}
          variant={theme === name ? "default" : "ghost"}
          size="sm"
          onClick={() => setTheme(name as "light" | "dark" | "system")}
          className={`h-8 px-3 text-xs transition-all ${
            theme === name ? "bg-background shadow-sm" : "hover:bg-muted/80"
          }`}
        >
          <Icon className="h-3.5 w-3.5 mr-1.5" />
        </Button>
      ))}
    </div>
  );
}
