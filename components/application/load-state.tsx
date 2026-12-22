import { Button } from "@/components/ui/button";

// ระหว่างโหลดข้อมูลหรือโหลดไม่สำเร็จ โครงสีเทาขึ้นช้านิดหนึ่ง ถ้าโหลดเร็วจะไม่เห็นกะพริบ
export function LoadState({
  error,
  retry,
}: {
  error?: string;
  retry: () => void;
}) {
  if (error) {
    return (
      <div role="alert" className="enter space-y-4">
        <p>{error}</p>
        <Button variant="outline" onClick={retry}>
          ลองใหม่
        </Button>
      </div>
    );
  }
  return (
    <div role="status" className="enter-late space-y-4">
      <span className="sr-only">กำลังโหลด</span>
      {[1, 2, 3, 4].map((n) => (
        <div
          key={n}
          className="h-12 rounded-lg bg-muted motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}
