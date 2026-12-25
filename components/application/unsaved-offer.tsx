"use client";

import { useRef } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Swap } from "@/components/motion/swap";
import { Button } from "@/components/ui/button";
import type { useUnsaved } from "@/lib/unsaved";

// ให้เลือกว่าจะเอาข้อมูลที่ค้างในเครื่องกลับมาไหม
export function UnsavedOffer({
  offer,
  isRestored,
  fields,
  note,
  onRestore,
  onDiscard,
}: Pick<ReturnType<typeof useUnsaved>, "offer" | "isRestored"> & {
  fields: string; // บอกว่ามีข้อมูลของช่องไหนบ้าง
  note?: string | false;
  onRestore: () => void;
  onDiscard: () => void;
}) {
  const regionRef = useRef<HTMLElement>(null);

  // ปุ่มที่กดจะหายไป จึงย้าย focus มาที่กรอบซึ่งอยู่ตลอด
  function choose(run: () => void) {
    run();
    regionRef.current?.focus();
  }

  return (
    <section
      ref={regionRef}
      tabIndex={-1}
      aria-label="ข้อมูลที่ยังไม่ได้บันทึก"
      className="outline-none"
    >
      <Reveal show={!!offer || isRestored}>
        <div className="pb-6">
          <div className="rounded-lg border p-4">
            <Swap id={offer ? "offer" : "restored"}>
              {offer ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h2 className="font-medium">
                      พบข้อมูลที่ยังไม่ได้บันทึกบนอุปกรณ์นี้
                    </h2>
                    <p className="text-sm text-muted-foreground">{fields}</p>
                    {offer.isServerNewer && (
                      <p className="text-sm">
                        ข้อมูลในระบบถูกแก้หลังจากนั้น ถ้ากู้คืน
                        ให้ตรวจอีกครั้งก่อนกดบันทึก
                      </p>
                    )}
                    {note && <p className="text-sm">{note}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" onClick={() => choose(onRestore)}>
                      กู้คืน
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => choose(onDiscard)}
                    >
                      ลบทิ้ง
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm">
                  กู้คืนแล้ว ตรวจให้เรียบร้อย แล้วอย่าลืมกดบันทึก
                </p>
              )}
            </Swap>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
