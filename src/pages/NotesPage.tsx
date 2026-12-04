import React, { useMemo, useState } from "react";
import { Download, Eye, Edit3, Pin, Plus, Search, Trash2 } from "lucide-react";
import { useApp } from "@/store/AppContext";
import { cn, downloadTextFile } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const CODE_KEYWORDS = new Set([
  "def",
  "class",
  "import",
  "from",
  "return",
  "if",
  "elif",
  "else",
  "for",
  "while",
  "try",
  "except",
  "with",
  "as",
  "async",
  "await",
  "SELECT",
  "FROM",
  "WHERE",
  "JOIN",
  "GROUP",
  "BY",
  "ORDER",
  "INSERT",
  "UPDATE",
  "DELETE",
  "CREATE",
  "TABLE",
  "docker",
  "kubectl",
  "systemctl",
  "terraform",
  "ansible",
]);

function highlightCodeLine(line: string): React.ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("#") || trimmed.startsWith("--") || trimmed.startsWith("//")) {
    return <span className="text-emerald-400/80 italic">{line}</span>;
  }
  const tokens = line.split(/(\s+|[(){}[\].,:;="'`])/);
  return tokens.map((tok, i) => {
    if (CODE_KEYWORDS.has(tok)) {
      return (
        <span key={i} className="text-violet-400 font-semibold">
          {tok}
        </span>
      );
    }
    if (/^['"`].*['"`]$/.test(tok)) {
      return (
        <span key={i} className="text-amber-300">
          {tok}
        </span>
      );
    }
    if (/^\d+$/.test(tok)) {
      return (
        <span key={i} className="text-sky-400">
          {tok}
        </span>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

const MarkdownPreview: React.FC<{ content: string }> = ({ content }) => {
  const blocks = useMemo(() => {
    const lines = content.split("\n");
    const out: Array<
      | { type: "code"; lang: string; lines: string[] }
      | { type: "h1" | "h2" | "h3" | "li" | "p"; text: string }
    > = [];

    let inCode = false;
    let codeLang = "";
    let codeBuf: string[] = [];

    for (const line of lines) {
      if (line.trimStart().startsWith("```")) {
        if (!inCode) {
          inCode = true;
          codeLang = line.trimStart().slice(3).trim();
          codeBuf = [];
        } else {
          out.push({ type: "code", lang: codeLang, lines: codeBuf });
          inCode = false;
          codeLang = "";
          codeBuf = [];
        }
        continue;
      }
      if (inCode) {
        codeBuf.push(line);
        continue;
      }
      if (line.startsWith("### ")) out.push({ type: "h3", text: line.slice(4) });
      else if (line.startsWith("## ")) out.push({ type: "h2", text: line.slice(3) });
      else if (line.startsWith("# ")) out.push({ type: "h1", text: line.slice(2) });
      else if (line.startsWith("- ") || line.startsWith("* "))
        out.push({ type: "li", text: line.slice(2) });
      else if (line.trim() !== "") out.push({ type: "p", text: line });
    }
    if (inCode && codeBuf.length > 0) {
      out.push({ type: "code", lang: codeLang, lines: codeBuf });
    }
    return out;
  }, [content]);

  if (!content.trim()) {
    return <p className="text-sm text-muted-foreground">Empty note.</p>;
  }

  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {blocks.map((b, idx) => {
        if (b.type === "code") {
          return (
            <div key={idx} className="overflow-x-auto rounded-lg border border-border bg-zinc-950 p-3">
              {b.lang && (
                <div className="mb-1.5 text-[10px] font-mono uppercase text-zinc-400">
                  {b.lang}
                </div>
              )}
              <pre className="font-mono text-xs text-zinc-100 leading-5">
                {b.lines.map((l, li) => (
                  <div key={li}>{highlightCodeLine(l)}</div>
                ))}
              </pre>
            </div>
          );
        }
        if (b.type === "h1") return <h1 key={idx} className="text-lg font-bold">{b.text}</h1>;
        if (b.type === "h2") return <h2 key={idx} className="text-base font-semibold">{b.text}</h2>;
        if (b.type === "h3") return <h3 key={idx} className="text-sm font-semibold">{b.text}</h3>;
        if (b.type === "li")
          return (
            <div key={idx} className="flex gap-2 pl-2">
              <span className="text-primary">•</span>
              <span>{b.text}</span>
            </div>
          );
        return <p key={idx}>{b.text}</p>;
      })}
    </div>
  );
};

export const NotesPage: React.FC = () => {
  const { state, addNote, updateNote, deleteNote } = useApp();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    () => state.notes[0]?.id ?? null
  );
  const [previewMode, setPreviewMode] = useState<"split" | "edit" | "preview">("split");

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.notes]
      .filter((n) =>
        q
          ? n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            n.category.toLowerCase().includes(q) ||
            n.tags.some((t) => t.toLowerCase().includes(q))
          : true
      )
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [state.notes, search]);

  const activeNote = useMemo(
    () => state.notes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? null,
    [state.notes, selectedId, filteredNotes]
  );

  const handleCreateNote = () => {
    addNote({
      title: "Untitled Study Note",
      content: "# Topic Summary\n\n- Key concept\n\n```python\ndef solve():\n    return True\n```",
      category: "Python",
      tags: ["study"],
      pinned: false,
    });
    setSelectedId(null);
  };

  const handleExportMd = () => {
    if (!activeNote) return;
    const slug = activeNote.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "note";
    downloadTextFile(`${slug}.md`, `# ${activeNote.title}\n\n${activeNote.content}`, "text/markdown");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left Note List */}
      <Card className="lg:col-span-4">
        <CardContent className="p-3.5 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes & tags..."
                className="pl-8"
              />
            </div>
            <Button size="sm" onClick={handleCreateNote}>
              <Plus className="h-4 w-4 mr-1" />
              New
            </Button>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              No notes yet. Click &quot;New&quot; to create a Markdown note with code snippets.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[65vh] overflow-y-auto">
              {filteredNotes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  className={cn(
                    "w-full rounded-lg border p-2.5 text-left transition-colors",
                    activeNote?.id === n.id
                      ? "border-primary bg-primary/10"
                      : "border-border/70 bg-background/50 hover:border-border"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">{n.title}</span>
                    {n.pinned && <Pin className="h-3 w-3 text-amber-400 shrink-0" />}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      {n.category}
                    </Badge>
                    <span className="truncate">{n.tags.join(", ")}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Right Editor / Preview */}
      <Card className="lg:col-span-8">
        <CardContent className="p-4">
          {!activeNote ? (
            <div className="p-12 text-center text-sm text-muted-foreground">
              Select a note or create a new one to start writing.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Input
                  value={activeNote.title}
                  onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                  className="text-base font-semibold flex-1 min-w-[200px]"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="sm"
                    variant={activeNote.pinned ? "default" : "outline"}
                    onClick={() => updateNote(activeNote.id, { pinned: !activeNote.pinned })}
                    title="Pin note"
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setPreviewMode((m) =>
                        m === "split" ? "edit" : m === "edit" ? "preview" : "split"
                      )
                    }
                  >
                    {previewMode === "preview" ? (
                      <>
                        <Edit3 className="h-3.5 w-3.5 mr-1" />
                        Preview
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5 mr-1" />
                        {previewMode === "split" ? "Split" : "Edit"}
                      </>
                    )}
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleExportMd}>
                    <Download className="h-3.5 w-3.5 mr-1" />
                    Export .md
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      deleteNote(activeNote.id);
                      setSelectedId(null);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Input
                  value={activeNote.category}
                  onChange={(e) => updateNote(activeNote.id, { category: e.target.value })}
                  placeholder="Category (Python, DevOps...)"
                />
                <Input
                  value={activeNote.tags.join(", ")}
                  onChange={(e) =>
                    updateNote(activeNote.id, {
                      tags: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Tags (comma-separated)"
                />
                <Select
                  value={activeNote.linkedTaskId ?? ""}
                  onChange={(e) =>
                    updateNote(activeNote.id, { linkedTaskId: e.target.value || undefined })
                  }
                >
                  <option value="">Link to task (optional)</option>
                  {state.tasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      D{t.day}: {t.title.slice(0, 40)}
                    </option>
                  ))}
                </Select>
              </div>

              <div
                className={cn(
                  "grid gap-3",
                  previewMode === "split" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                )}
              >
                {previewMode !== "preview" && (
                  <Textarea
                    rows={16}
                    value={activeNote.content}
                    onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                    className="font-mono text-xs leading-5"
                    placeholder="Write Markdown notes with ```python or ```bash code fences..."
                  />
                )}
                {previewMode !== "edit" && (
                  <div className="min-h-[340px] max-h-[420px] overflow-y-auto rounded-lg border border-border bg-background/50 p-3.5">
                    <MarkdownPreview content={activeNote.content} />
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
