"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { findCollection, GLOBALS, type FieldDef, type SectionDef } from "@/lib/admin/schema";
import { saveDocAction, saveSettingsAction, trashDocAction, unpublishAction } from "@/lib/admin/actions";
import { Counter, Field, FormErrorsProvider, SaveBar, Section, Spinner, Toggle, useConfirm, useSaver } from "./ui";
import { ImageField, type Img } from "./ImageField";
import { GalleryField } from "./GalleryField";
import { RichEditor } from "./RichEditor";
import { AdminIcon } from "./icons";

type Lang = "vi" | "en";
type Value = Record<string, unknown>;
type Opt = { value: string; label: string; slug?: string };
const LANG_LABEL: Record<Lang, string> = { vi: "Tiếng Việt", en: "English" };

const isEmptyVal = (f: FieldDef, v: unknown) =>
  f.type === "richtext" ? !v || !JSON.stringify(v).match(/"text"|"image"/) : v === null || v === undefined || (typeof v === "string" && !v.trim());

/** Languages that still have empty localized fields (shown as a dot on the tab). */
function missingLangs(sections: SectionDef[], value: Value): Lang[] {
  const miss = new Set<Lang>();
  const scan = (f: FieldDef, v: unknown) => {
    if (f.type === "repeater") return (Array.isArray(v) ? v : []).forEach((row: Value) => (f.fields ?? []).forEach((sf) => scan(sf, row[sf.name])));
    if (!f.localized || f.type === "image") return;
    const l = (v ?? {}) as Record<Lang, unknown>;
    const enE = isEmptyVal(f, l.en), viE = isEmptyVal(f, l.vi);
    if (enE !== viE) miss.add(enE ? "en" : "vi");
  };
  sections.forEach((s) => s.fields.forEach((f) => scan(f, value[f.name])));
  return [...miss];
}

/* ───────── single field ───────── */
function FieldInput({ f, value, onChange, lang, path, options, altText }: {
  f: FieldDef; value: unknown; onChange: (v: unknown) => void; lang: Lang; path: string; options: Record<string, Opt[]>; altText: string;
}) {
  const id = `f-${path.replace(/\./g, "-")}`;
  const v = f.localized && f.type !== "repeater" ? (value as Record<Lang, unknown> | undefined)?.[lang] : value;
  const set = (nv: unknown) => onChange(f.localized ? { ...((value as object) ?? {}), [lang]: nv } : nv);
  const langNote = f.localized ? <span className="ml-1 font-normal text-admin-muted">({LANG_LABEL[lang]})</span> : null;
  const hintWithCount = (f.maxLength && typeof v === "string") ? <>{f.hint ? <>{f.hint} · </> : null}<Counter value={v} max={f.maxLength} /></> : f.hint;

  switch (f.type) {
    case "toggle":
      return <Toggle checked={!!value} onChange={(nv) => onChange(nv)} label={f.label} description={f.hint} />;
    case "image":
      return (
        <Field label={f.label + (f.localized ? ` (${LANG_LABEL[lang]})` : "")} name={path} required={f.required}>
          <ImageField value={(v as Img) ?? null} onChange={set} name={path} aspect={f.aspect} aspectLabel={f.aspectLabel} idealPx={f.idealPx} minPx={f.minPx} removable={!f.required} alt={altText} />
          {f.hint && <span className="admin-hint">{f.hint}</span>}
        </Field>
      );
    case "gallery":
      return (
        <Field label={f.label} name={path} hint={f.hint}>
          <GalleryField value={(Array.isArray(v) ? v : []) as NonNullable<Img>[]} onChange={set} alt={altText} />
        </Field>
      );
    case "richtext":
      return (
        <Field label={f.label + ` (${LANG_LABEL[lang]})`} name={path} hint="Dán chữ từ Word được; ảnh nên tải lên bằng nút “Ảnh”.">
          <RichEditor key={lang} value={(v as Record<string, unknown>) ?? null} onChange={set} placeholderAlt={altText} />
        </Field>
      );
    case "textarea":
      return (
        <Field label={f.label} name={path} required={f.required} hint={hintWithCount} htmlFor={id}>
          <span className="sr-only">{langNote}</span>
          <textarea id={id} className="admin-input" rows={f.maxLength && f.maxLength <= 220 ? 3 : 6} placeholder={f.placeholder} value={String(v ?? "")} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case "select":
    case "relation": {
      const opts = f.type === "relation" ? options[f.relationTo ?? ""] ?? [] : f.options ?? [];
      return (
        <Field label={f.label} name={path} required={f.required} hint={f.hint} htmlFor={id}>
          <select id={id} className="admin-input" value={String(v ?? "")} onChange={(e) => set(e.target.value)}>
            <option value="">{f.emptyLabel ?? `— Chọn ${f.label.toLowerCase()} —`}</option>
            {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>
      );
    }
    case "color": {
      const hex = String(v ?? "");
      return (
        <Field label={f.label} name={path} required={f.required} hint={f.hint} htmlFor={id}>
          <div className="flex gap-2">
            <input type="color" aria-label={`Chọn ${f.label.toLowerCase()}`} className="h-12 w-14 shrink-0 cursor-pointer rounded-admin border border-admin-border bg-admin-surface p-1"
              value={/^#[0-9a-f]{6}$/i.test(hex) ? hex : "#000000"} onChange={(e) => set(e.target.value.toUpperCase())} />
            <input id={id} className="admin-input min-w-0" type="text" spellCheck={false} maxLength={7} placeholder="#F2EFE9" value={hex} onChange={(e) => set(e.target.value.trim())} />
          </div>
        </Field>
      );
    }
    default: {
      const type = f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "email" ? "email" : "text";
      return (
        <Field label={f.label} name={path} required={f.required} hint={hintWithCount} htmlFor={id}>
          <span className="sr-only">{langNote}</span>
          <input
            id={id}
            className="admin-input"
            type={type}
            inputMode={f.type === "number" ? "numeric" : undefined}
            placeholder={f.placeholder}
            value={String(v ?? "")}
            onChange={(e) => set(f.type === "slug" ? e.target.value.toLowerCase().replace(/\s+/g, "-") : e.target.value)}
          />
        </Field>
      );
    }
  }
}

/* ───────── repeater ───────── */
function Repeater({ f, value, onChange, lang, path, options, altText }: {
  f: FieldDef; value: unknown; onChange: (v: unknown) => void; lang: Lang; path: string; options: Record<string, Opt[]>; altText: string;
}) {
  const rows = (Array.isArray(value) ? value : []) as Value[];
  const confirm = useConfirm();
  const move = (i: number, d: number) => { const n = [...rows]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); };
  const blank = (): Value => Object.fromEntries((f.fields ?? []).map((sf) => [sf.name, sf.localized && sf.type !== "image" ? { en: "", vi: "" } : sf.type === "image" ? null : sf.type === "toggle" ? false : sf.type === "color" ? "#000000" : ""]));
  return (
    <div className="flex flex-col gap-3" data-error={undefined}>
      {rows.length === 0 && <p className="rounded-admin border border-dashed border-admin-border p-4 text-center text-admin-muted">Chưa có {f.itemLabel}. Bấm “Thêm {f.itemLabel}” bên dưới.</p>}
      {rows.map((row, i) => (
        <div key={String(row.id ?? `new-${i}`)} className="rounded-admin border border-admin-border bg-admin-bg/50 p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[14px] font-semibold capitalize">{f.itemLabel} {i + 1}</span>
            <div className="flex gap-2">
              <button type="button" className="admin-btn admin-btn-ghost !min-h-10 !px-3" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Đưa ${f.itemLabel} ${i + 1} lên`}><AdminIcon name="up" className="size-4" /></button>
              <button type="button" className="admin-btn admin-btn-ghost !min-h-10 !px-3" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Đưa ${f.itemLabel} ${i + 1} xuống`}><AdminIcon name="down" className="size-4" /></button>
              <button
                type="button"
                className="admin-btn admin-btn-danger !min-h-10"
                onClick={async () => { if (await confirm({ title: `Xoá ${f.itemLabel} ${i + 1}?`, message: "Dòng này sẽ bị bỏ khi bạn bấm Lưu.", confirm: "Xoá dòng", danger: true })) onChange(rows.filter((_, k) => k !== i)); }}
              >Xoá</button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {(f.fields ?? []).map((sf) => (
              <div key={sf.name} className={sf.half ? "" : "sm:col-span-2"}>
                <FieldInput f={sf} value={row[sf.name]} lang={lang} path={`${path}.${i}.${sf.name}`} options={options} altText={altText}
                  onChange={(nv) => onChange(rows.map((r, k) => (k === i ? { ...r, [sf.name]: nv } : r)))} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <button type="button" className="admin-btn admin-btn-ghost w-fit" onClick={() => onChange([...rows, blank()])}>
        <AdminIcon name="plus" className="size-4" /> Thêm {f.itemLabel}
      </button>
    </div>
  );
}

/* ───────── the form ───────── */
const NO_SECTIONS: SectionDef[] = [];

export function DocForm({
  collectionKey, id, initial, initialStatus, slug, options = {}, mode = "doc", globalSlug = "site-settings",
}: {
  collectionKey?: string; id?: string | null; initial: Value; initialStatus?: string; slug?: string; options?: Record<string, Opt[]>; mode?: "doc" | "settings";
  /** settings mode: key of GLOBALS (site-settings, about, legal, trang/…) */
  globalSlug?: string;
}) {
  const def = collectionKey ? findCollection(collectionKey) : undefined;
  const allSections = (mode === "settings" ? GLOBALS[globalSlug]?.sections : def?.sections) ?? NO_SECTIONS;
  const router = useRouter();
  const confirm = useConfirm();
  const s = useSaver<Value>(initial);
  const businessSlug = options.businesses?.find((o) => o.value === String(s.value.business ?? ""))?.slug;
  const sections = useMemo(
    () => allSections.filter((sec) => !sec.onlyBusiness || sec.onlyBusiness === businessSlug || sec.fields.some((f) => Array.isArray(s.value[f.name]) && (s.value[f.name] as unknown[]).length > 0)),
    [allSections, businessSlug, s.value],
  );
  const [lang, setLang] = useState<Lang>("vi");
  const [status, setStatus] = useState(initialStatus);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const missing = useMemo(() => missingLangs(sections, s.value), [sections, s.value]);
  const hasLocalized = sections.some((sec) => sec.fields.some((f) => f.localized || (f.fields ?? []).some((x) => x.localized)));
  const titleVal = def ? s.value[def.titleField] : "";
  const altText = typeof titleVal === "string" ? titleVal : String((titleVal as Record<Lang, string>)?.vi || (titleVal as Record<Lang, string>)?.en || "NOSCOVA");

  async function run(kind: "save" | "draft" | "publish") {
    if (mode === "settings") return s.save((v) => saveSettingsAction(v, globalSlug));
    const res = await s.save((v) => saveDocAction(collectionKey!, id ?? null, v, kind));
    if (res.ok && res.data) {
      const data = res.data as { id: string; status?: string };
      if (data.status) setStatus(data.status);
      if (!id) router.replace(`/admin/${collectionKey}/${data.id}?moi=1`);
      else router.refresh();
    }
  }

  async function unpublish() {
    if (!def || !id) return;
    if (!(await confirm({ title: `Gỡ ${def.noun} về nháp?`, message: `“${altText}” sẽ không còn hiện trên website cho đến khi bạn đăng lại.`, confirm: "Gỡ về nháp", danger: true }))) return;
    setBusyAction("unpublish");
    const res = await unpublishAction(def.key, id);
    setBusyAction(null);
    s.setStatus(res.ok ? { type: "ok", text: res.message ?? "Đã gỡ" } : { type: "error", text: res.error });
    if (res.ok) setStatus("draft");
  }

  async function trash() {
    if (!def || !id) return;
    if (!(await confirm({ title: `Chuyển vào thùng rác?`, message: `Chuyển “${altText}” vào thùng rác?\nCó thể khôi phục trong 30 ngày.`, confirm: "Chuyển vào thùng rác", danger: true }))) return;
    setBusyAction("trash");
    const res = await trashDocAction(def.key, id);
    setBusyAction(null);
    if (res.ok) router.push(`/admin/${def.key}?da-xoa=1`);
    else s.setStatus({ type: "error", text: res.error });
  }

  const isNew = mode !== "settings" && !id;
  const published = status === "published";
  const pagePath = mode === "settings" ? GLOBALS[globalSlug]?.previewPath : undefined;
  const previewHref = pagePath !== undefined ? `/vi${pagePath}` : def?.previewPath && slug && published ? `/vi${def.previewPath}/${slug}` : null;
  const lock = s.pending || !!busyAction;

  return (
    <FormErrorsProvider errors={s.errors}>
      {hasLocalized && (
        <div className="-mx-4 mb-5 border-b border-admin-border bg-admin-bg/95 px-4 py-2 backdrop-blur sm:-mx-8 sm:px-8 lg:sticky lg:top-0 lg:z-20">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Ngôn ngữ nội dung">
            <span className="mr-1 hidden text-[14px] font-semibold text-admin-muted sm:inline">Đang nhập nội dung:</span>
            {(["vi", "en"] as Lang[]).map((l) => (
              <button key={l} type="button" role="tab" aria-selected={lang === l} onClick={() => setLang(l)}
                className={`relative min-h-11 rounded-admin px-4 text-[15px] font-semibold transition-colors ${lang === l ? "bg-admin-primary text-admin-on-primary" : "border border-admin-border bg-admin-surface hover:border-admin-primary"}`}>
                {l === "vi" ? "🇻🇳 " : "🇬🇧 "}{LANG_LABEL[l]}
                {missing.includes(l) && <span className="ml-2 rounded-full bg-admin-warning-soft px-2 py-0.5 text-[11px] text-admin-warning">chưa nhập đủ</span>}
              </button>
            ))}
            <span className="admin-hint basis-full text-[12px] sm:basis-auto sm:text-[13px]">Bỏ trống ở một ngôn ngữ thì website dùng tạm ngôn ngữ còn lại.</span>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {sections.map((sec) => (
          <Section key={sec.title} title={sec.title} description={sec.description}>
            <div className="grid gap-5 sm:grid-cols-2">
              {sec.fields.map((f) => (
                <div key={f.name} className={f.half ? "" : "sm:col-span-2"}>
                  {f.type === "repeater" ? (
                    <Repeater f={f} value={s.value[f.name]} onChange={(nv) => s.setValue((p) => ({ ...p, [f.name]: nv }))} lang={lang} path={f.name} options={options} altText={altText} />
                  ) : (
                    <FieldInput f={f} value={s.value[f.name]} onChange={(nv) => s.setValue((p) => ({ ...p, [f.name]: nv }))} lang={lang} path={f.name} options={options} altText={altText} />
                  )}
                </div>
              ))}
            </div>
          </Section>
        ))}
      </div>

      {def && !isNew && (
        <section className="mt-5 rounded-admin-card border border-admin-danger-border bg-admin-surface p-4 sm:p-6">
          <h2 className="text-[16px] font-semibold">Gỡ hoặc xoá {def.noun}</h2>
          <p className="admin-hint mt-1">{def.drafts ? "“Gỡ về nháp” ẩn khỏi website nhưng giữ nội dung. " : ""}“Xoá” chuyển vào Thùng rác, khôi phục được trong 30 ngày.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {def.drafts && published && (
              <button type="button" className="admin-btn admin-btn-danger" disabled={lock} onClick={unpublish}>{busyAction === "unpublish" ? <><Spinner /> Đang gỡ…</> : "Gỡ về nháp"}</button>
            )}
            <button type="button" className="admin-btn admin-btn-danger" disabled={lock} onClick={trash}>
              {busyAction === "trash" ? <><Spinner /> Đang xoá…</> : <><AdminIcon name="trash" className="size-4" /> Xoá {def.noun}</>}
            </button>
          </div>
        </section>
      )}

      <SaveBar pending={s.pending} dirty={s.dirty} status={s.status}>
        {def?.drafts ? (
          <>
            <button type="button" className="admin-btn admin-btn-primary min-w-40" disabled={lock} onClick={() => run("publish")} aria-busy={s.pending}>
              {s.pending && <Spinner />}{s.pending ? "Đang lưu…" : published ? "Cập nhật website" : "Đăng lên website"}
            </button>
            <button type="button" className="admin-btn admin-btn-ghost" disabled={lock} onClick={() => run("draft")}>Lưu nháp</button>
          </>
        ) : (
          <button type="button" className="admin-btn admin-btn-primary min-w-40" disabled={lock} onClick={() => run("save")} aria-busy={s.pending}>
            {s.pending && <Spinner />}{s.pending ? "Đang lưu…" : isNew ? `Thêm ${def?.noun ?? ""}` : "Lưu thay đổi"}
          </button>
        )}
        {previewHref && (
          <a className="admin-btn admin-btn-ghost" href={previewHref} target="_blank" rel="noreferrer">
            <AdminIcon name="external" className="size-4" /> <span className="hidden sm:inline">Xem trên web</span><span className="sm:hidden">Xem</span>
          </a>
        )}
      </SaveBar>
    </FormErrorsProvider>
  );
}
