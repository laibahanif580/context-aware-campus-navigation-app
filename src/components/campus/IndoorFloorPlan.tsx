import { ArrowUpDown, DoorOpen, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CAMPUS_BUILDING_PLANS } from "@/lib/campus-data";

interface IndoorFloorPlanProps {
  buildingId: string;
  floorIndex: number;
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string) => void;
}

export function IndoorFloorPlan({
  buildingId,
  floorIndex,
  selectedRoomId,
  onSelectRoom,
}: IndoorFloorPlanProps) {
  const building = CAMPUS_BUILDING_PLANS.find((plan) => plan.id === buildingId);
  const floor = building?.floors[floorIndex];

  if (!building || !floor) {
    return (
      <div className="grid min-h-96 place-items-center border border-dashed border-border bg-muted/40 p-8 text-center">
        <div>
          <MapPin className="mx-auto size-7 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 font-medium">Floor plan unavailable</p>
          <p className="mt-1 text-sm text-muted-foreground">Choose a building with a sample floor plan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-foreground">{building.name}</p>
          <p className="text-xs text-muted-foreground">{floor.label} · illustrative plan</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <DoorOpen className="size-3.5" aria-hidden="true" /> Rooms & facilities
        </span>
      </div>
      <div className="indoor-plan-surface relative min-h-[420px] overflow-hidden p-4">
        <div className="indoor-plan-room room-north" aria-hidden="true" />
        <div className="indoor-plan-room room-east" aria-hidden="true" />
        <div className="indoor-plan-room room-south" aria-hidden="true" />
        <div className="indoor-plan-corridor" aria-hidden="true" />
        {floor.rooms.map((room) => (
          <div
            key={room.id}
            className="indoor-room-position"
            style={{
              left: `${room.x}%`,
              top: `${room.y}%`,
            }}
          >
            <Button
              variant={selectedRoomId === room.id ? "default" : "outline"}
              size="sm"
              className="h-auto min-h-10 max-w-36 whitespace-normal px-2 py-1 text-xs"
              aria-pressed={selectedRoomId === room.id}
              onClick={() => onSelectRoom(room.id)}
            >
              {room.category === "Lift" ? <ArrowUpDown aria-hidden="true" /> : <MapPin aria-hidden="true" />}
              {room.name}
            </Button>
          </div>
        ))}
        <div className="absolute bottom-3 right-3 rounded-sm border border-border bg-card/90 px-2 py-1 text-[10px] uppercase text-muted-foreground">
          Not to scale
        </div>
      </div>
      <div className="flex flex-wrap gap-4 border-t border-border px-4 py-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" /> Selected room</span>
        <span className="inline-flex items-center gap-1.5"><ArrowUpDown className="size-3.5" /> Lift marker</span>
        <span>Room positions are illustrative</span>
      </div>
    </div>
  );
}