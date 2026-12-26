"use client";

import { useEditor, EditorContent, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { useRef, useState } from "react";
import { MIN_SIDE, SmallImageNote, isShort, uploadFile, type Img } from "./ImageField";
import { Spinner } from "./ui";

type Doc = Record<string, unknown> | null;

const Btn = ({ label, active, disabled, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    aria-pressed={active}
    disabled={disabled}
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-admin px-2 text-[14px] font-semibold transition-colors disabled:opacity-40 ${active ? "bg-admin-primary text-admin-on-primary" : "text-admin-text hover:bg-admin-bg"}`}
  >
    {children}
  </button>
);
const Sep = () => <span className="mx-1 h-6 w-px bg-admin-border" aria-hidden />;

export function RichEditor({ value, onChange, placeholderAlt }: { value: Doc; onChange: (v: Doc) => void; placeholderAlt: string }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef(false);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [smallPics, setSmallPics] = useState<Record<string, NonNullable<Img>>>({}); // small photos added in this session
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } }),
      Image.configure({ inline: false }),
    ],
    content: value ?? { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: { attributes: { class: "admin-prose min-h-72 px-4 py-4 sm:px-6", "aria-label": "Nội dung bài viết" } },
    // plain JSON — ProseMirror attrs are prototype-less objects (see admin-ui-design patterns)
    onUpdate: ({ editor }) => onChange(JSON.parse(JSON.stringify(editor.getJSON()))),
  });

  const s = useEditorState({
    editor,
    selector: ({ editor: e }: { editor: Editor | null }) => ({
      bold: !!e?.isActive("bold"), italic: !!e?.isActive("italic"), underline: !!e?.isActive("underline"),
      h2: !!e?.isActive("heading", { level: 2 }), h3: !!e?.isActive("heading", { level: 3 }), p: !!e?.isActive("paragraph"),
      ul: !!e?.isActive("bulletList"), ol: !!e?.isActive("orderedList"), quote: !!e?.isActive("blockquote"),
      link: !!e?.isActive("link"), image: !!e?.isActive("image"),
      caption: String(e?.getAttributes("image").title ?? ""),
      canUndo: !!e?.can().undo(), canRedo: !!e?.can().redo(),
      external: String(e?.getAttributes("image").src ?? "").startsWith("http"),
    }),
  });

  async function onPick(files: FileList | null) {
    const file = files?.[0];
    if (!file || !editor) return;
    setUploading(true);
    setErr(null);
    try {
      const img = await uploadFile(file, placeholderAlt);
      if (isShort(img)) setSmallPics((m) => ({ ...m, [img.url]: img }));
      if (replaceRef.current && editor.isActive("image")) {
        const { title, alt } = editor.getAttributes("image");
        editor.chain().updateAttributes("image", { src: img.url, title, alt }).run();
      } else {
        editor.chain().focus().setImage({ src: img.url, alt: placeholderAlt }).run();
        // select the new image so the caption can be typed right away
        const pos = editor.state.selection.from - 1;
        if (pos >= 0) editor.commands.setNodeSelection(pos);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Không tải được ảnh");
    } finally {
      setUploading(false);
      replaceRef.current = false;
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function applyLink() {
    if (!editor) return;
    const url = linkUrl.trim();
    if (!url) editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else {
      const href = /^(https?:\/\/|mailto:|tel:|\/)/i.test(url) ? url : `https://${url}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    }
    setLinkOpen(false);
  }

  const body = JSON.stringify(value ?? "");
  const small = Object.values(smallPics).filter((i) => body.includes(`"${i.url}"`));

  if (!editor) return <div className="admin-input min-h-72" />;

  return (
    <div className="overflow-hidden rounded-admin border border-admin-border bg-admin-surface focus-within:border-admin-primary">
      <div className="sticky top-14 z-10 flex flex-wrap items-center gap-0.5 border-b border-admin-border bg-admin-surface/95 p-1.5 backdrop-blur lg:top-0">
        <Btn label="Hoàn tác" disabled={!s?.canUndo} onClick={() => editor.chain().focus().undo().run()}>↶</Btn>
        <Btn label="Làm lại" disabled={!s?.canRedo} onClick={() => editor.chain().focus().redo().run()}>↷</Btn>
        <Sep />
        <Btn label="Đoạn văn" active={s?.p} onClick={() => editor.chain().focus().setParagraph().run()}>Đoạn</Btn>
        <Btn label="Tiêu đề lớn (H2)" active={s?.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</Btn>
        <Btn label="Tiêu đề nhỏ (H3)" active={s?.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</Btn>
        <Sep />
        <Btn label="In đậm" active={s?.bold} onClick={() => editor.chain().focus().toggleBold().run()}><b>B</b></Btn>
        <Btn label="In nghiêng" active={s?.italic} onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></Btn>
        <Btn label="Gạch chân" active={s?.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}><u>U</u></Btn>
        <Sep />
        <Btn label="Danh sách chấm" active={s?.ul} onClick={() => editor.chain().focus().toggleBulletList().run()}>• —</Btn>
        <Btn label="Danh sách số" active={s?.ol} onClick={() => editor.chain().focus().toggleOrderedList().run()}>1.</Btn>
        <Btn label="Trích dẫn" active={s?.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>❝</Btn>
        <Sep />
        <Btn label="Chèn link" active={s?.link || linkOpen} onClick={() => { setLinkUrl(String(editor.getAttributes("link").href ?? "")); setLinkOpen((v) => !v); }}>Link</Btn>
        <Btn label="Chèn ảnh" disabled={uploading} onClick={() => { replaceRef.current = false; fileRef.current?.click(); }}>{uploading ? <Spinner /> : "Ảnh"}</Btn>
        <Btn label="Xoá định dạng" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>Tx</Btn>
      </div>

      {linkOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-admin-border bg-admin-primary-soft p-2">
          <input className="admin-input max-w-md flex-1" placeholder="Ví dụ: https://noscova.com/news hoặc /vi/contact" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyLink())} aria-label="Địa chỉ link" autoFocus />
          <button type="button" className="admin-btn admin-btn-primary" onClick={applyLink}>Áp dụng</button>
          {s?.link && <button type="button" className="admin-btn admin-btn-danger" onClick={() => { setLinkUrl(""); editor.chain().focus().extendMarkRange("link").unsetLink().run(); setLinkOpen(false); }}>Bỏ link</button>}
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setLinkOpen(false)}>Đóng</button>
        </div>
      )}

      {s?.image && (
        <div className="flex flex-wrap items-center gap-2 border-b border-admin-border bg-admin-primary-soft p-2">
          <span className="text-[14px] font-semibold">Ảnh đang chọn:</span>
          <input
            className="admin-input max-w-md flex-1"
            placeholder="Chú thích ảnh (không bắt buộc)"
            aria-label="Chú thích ảnh"
            value={s.caption}
            onChange={(e) => editor.chain().updateAttributes("image", { title: e.target.value, alt: e.target.value || placeholderAlt }).run()}
          />
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => { replaceRef.current = true; fileRef.current?.click(); }}>Đổi ảnh</button>
          <button type="button" className="admin-btn admin-btn-danger" onClick={() => editor.chain().focus().deleteSelection().run()}>Xoá ảnh</button>
          {s.external && <span className="admin-error w-full">Ảnh này dán từ trang khác và sẽ không hiện trên website — bấm “Đổi ảnh” để tải ảnh lên.</span>}
        </div>
      )}

      {small.map((i) => (
        <div key={i.id} className="border-b border-admin-border p-2"><SmallImageNote img={i} need={`${MIN_SIDE} px (cạnh dài)`} /></div>
      ))}

      <EditorContent editor={editor} />
      <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => onPick(e.target.files)} aria-label="Chọn ảnh chèn vào bài" />
      {err && <p className="admin-error px-4 pb-3">{err}</p>}
    </div>
  );
}
