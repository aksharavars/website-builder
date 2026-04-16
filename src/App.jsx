import React, { useEffect, useState } from "react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableBlock({ block, updateBlock, deleteBlock }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-2xl border border-slate-700 bg-slate-800/60 p-4 shadow-md"
      >
      <div
        className="mb-2 cursor-move text-sm text-slate-400"
        {...attributes}
        {...listeners}
      >
        Drag Handle
      </div>

      {block.type === "text" && (
        <textarea
          value={block.content}
          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
          placeholder="Write your text here..."
          className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 outline-none focus:ring-2 focus:ring-blue-500"
          rows={4}
        />
      )}

      {block.type === "image" && (
        <input
          type="text"
          value={block.url}
          onChange={(e) => updateBlock(block.id, { url: e.target.value })}
          placeholder="Paste image URL"
          className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 outline-none focus:ring-2 focus:ring-emerald-500"
        />
      )}

      {block.type === "header" && (
        <input
          type="text"
          value={block.text}
          onChange={(e) => updateBlock(block.id, { text: e.target.value })}
          placeholder="Enter heading"
          className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 outline-none focus:ring-2 focus:ring-purple-500"
        />
      )}

      <button
        onClick={() => deleteBlock(block.id)}
        className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm hover:bg-red-500"
      >
        Delete
      </button>
    </div>
  );
  }

export default function App() {
  const [blocks, setBlocks] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("blocks");
    if (saved) setBlocks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("blocks", JSON.stringify(blocks));
  }, [blocks]);

  const addBlock = (type) => {
    setBlocks([
      ...blocks,
      {
        id: Date.now().toString(),
        type,
        content: "",
        url: "",
        text: "New Header",
      },
    ]);
    };

  const updateBlock = (id, data) => {
    setBlocks(blocks.map((b) => (b.id === id ? { ...b, ...data } : b)));
  };

  const deleteBlock = (id) => {
    setBlocks(blocks.filter((b) => b.id !== id));
  };

  const exportHTML = () => {
    const html = blocks
      .map((block) => {
        if (block.type === "text") return `<p>${block.content}</p>`;
        if (block.type === "image" && block.url)
          return `<img src="${block.url}" alt="image" />`;
        if (block.type === "header") return `<h1>${block.text}</h1>`;
        return "";
      })
      .join("");

    const fullHTML = `<!DOCTYPE html><html><head><title>My Website</title></head><body>${html}</body></html>`;
    const blob = new Blob([fullHTML], { type: "text/html" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "website.html";
    link.click();
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);

    setBlocks(arrayMove(blocks, oldIndex, newIndex));
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      <aside className="w-72 border-r border-slate-800 bg-slate-900/60 p-6">
        <h1 className="mb-6 text-2xl font-bold">Website Builder</h1>
        <p className="mb-6 text-sm text-slate-400">
          Add blocks and build your page visually.
        </p>

        <div className="space-y-3">
          <button
            onClick={() => addBlock("text")}
            className="w-full rounded-2xl bg-blue-600 p-3 font-medium shadow-lg transition hover:bg-blue-500"
          >
            + Text Block
          </button>
          <button
            onClick={() => addBlock("image")}
            className="w-full rounded-2xl bg-emerald-600 p-3 font-medium shadow-lg transition hover:bg-emerald-500"
          >
            + Image Block
          </button>
          <button
            onClick={() => addBlock("header")}
            className="w-full rounded-2xl bg-purple-600 p-3 font-medium shadow-lg transition hover:bg-purple-500"
          >
            + Header Block
          </button>
        </div>
      </aside>
      <main className="grid flex-1 grid-cols-2 gap-6 p-6">
        <section className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 shadow-2xl">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Editor</h2>
            <button
              onClick={exportHTML}
              className="rounded-xl bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700"
            >
              Download HTML
            </button>
          </div>

          <DndContext
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={blocks.map((b) => b.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-4">
                {blocks.map((block) => (
                  <SortableBlock
                    key={block.id}
                    block={block}
                    updateBlock={updateBlock}
                    deleteBlock={deleteBlock}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </section>

        <section className="overflow-auto rounded-3xl border border-slate-800 bg-white p-6 text-slate-900 shadow-2xl">
          <h2 className="mb-4 text-xl font-semibold">Live Preview</h2>
          <div className="space-y-4">
            {blocks.map((block) => {
              if (block.type === "text") {
                return <p key={block.id}>{block.content}</p>;
              }
              if (block.type === "image") {
                return block.url ? (
                  <img
                    key={block.id}
                    src={block.url}
                    alt="preview"
                    className="max-h-64 rounded-xl"
                  />
                  ) : null;
              }
              if (block.type === "header") {
                return (
                  <h1 key={block.id} className="text-3xl font-bold">
                    {block.text}
                  </h1>
                );
              }
              return null;
            })}
          </div>
        </section>
      </main>
    </div>
  );
}