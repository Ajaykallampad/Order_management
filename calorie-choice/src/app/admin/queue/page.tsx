import QueueClient from "./queue-client";

export default function AdminQueuePage() {
  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-heading font-bold">Live Order Queue</h2>
      </div>
      
      <div className="flex-1 min-h-0">
        <QueueClient />
      </div>
    </div>
  );
}
