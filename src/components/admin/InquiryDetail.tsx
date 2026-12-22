"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { INQUIRY_STATUS } from "@/lib/admin/schema";
import { trashDocAction, updateInquiryAction } from "@/lib/admin/actions";
import { Field, FormErrorsProvider, SaveBar, Section, Spinner, useConfirm, useSaver } from "./ui";
import { AdminIcon } from "./icons";

export function InquiryDetail({ id, name, initial }: { id: string; name: string; initial: { status: string; notes: string } }) {
  const s = useSaver(initial);
  const confirm = useConfirm();
  const router = useRouter();
  const [trashing, setTrashing] = useState(false);
  const save = () => s.save((v) => updateInquiryAction(id, v)).then((r) => r.ok && router.refresh());
  return (
    <FormErrorsProvider errors={s.errors}>
      <Section title="Xử lý liên hệ" description="Cập nhật trạng thái để cả nhóm biết liên hệ này đã được phản hồi chưa.">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Trạng thái">
          {Object.entries(INQUIRY_STATUS).map(([k, v]) => (
            <button key={k} type="button" role="radio" aria-checked={s.value.status === k} onClick={() => s.setValue((p) => ({ ...p, status: k }))}
              className={`admin-btn ${s.value.status === k ? "admin-btn-primary" : "admin-btn-ghost"}`}>
              {s.value.status === k && "✓ "}{v.label}
            </button>
          ))}
        </div>
        <Field label="Ghi chú nội bộ" name="notes" hint="Chỉ người trong nhóm thấy, khách không thấy." htmlFor="notes">
          <textarea id="notes" className="admin-input" rows={4} value={s.value.notes} onChange={(e) => s.setValue((p) => ({ ...p, notes: e.target.value }))} placeholder="Ví dụ: Đã gọi lại lúc 10h, hẹn gửi báo giá thứ Hai." />
        </Field>
      </Section>
      <SaveBar pending={s.pending} dirty={s.dirty} status={s.status}>
        <button type="button" className="admin-btn admin-btn-primary min-w-36" onClick={save} disabled={s.pending || trashing}>
          {s.pending && <Spinner />}{s.pending ? "Đang lưu…" : "Lưu thay đổi"}
        </button>
        <button
          type="button"
          className="admin-btn admin-btn-danger sm:ml-auto"
          disabled={s.pending || trashing}
          onClick={async () => {
            if (!(await confirm({ title: "Chuyển vào thùng rác?", message: `Chuyển liên hệ của “${name}” vào thùng rác?\nCó thể khôi phục trong 30 ngày.`, confirm: "Chuyển vào thùng rác", danger: true }))) return;
            setTrashing(true);
            const r = await trashDocAction("lien-he", id);
            if (r.ok) router.push("/admin/lien-he?da-xoa=1");
            else { setTrashing(false); s.setStatus({ type: "error", text: r.error }); }
          }}
        >
          {trashing ? <><Spinner /> Đang xoá…</> : <><AdminIcon name="trash" className="size-4" /> Xoá</>}
        </button>
      </SaveBar>
    </FormErrorsProvider>
  );
}
