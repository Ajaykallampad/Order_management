"use client";

import { Button } from "@/components/ui/button";

export default function InvoiceDownloadButton({ orderId }: { orderId: string }) {
  return (
    <Button 
      className="w-full bg-primary hover:bg-primary/90 text-white"
      onClick={() => {
        window.open(`/api/invoice/${orderId}`, '_blank');
      }}
    >
      Download Invoice (PDF)
    </Button>
  );
}
