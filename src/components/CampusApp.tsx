import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  CircleAlert,
  Clock3,
  Compass,
  DoorOpen,
  Info,
  Map,
  MapPin,
  Menu,
  Navigation,
  QrCode,
  Route as RouteIcon,
  Search,
  ShieldCheck,
  UserRound,
  X,
  School,
  Coffee,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { CampusMap } from "@/components/campus/CampusMap";
import { IndoorFloorPlan } from "@/components/campus/IndoorFloorPlan";
import { QrLocationScanner } from "@/components/campus/QrLocationScanner";
import {
  CAMPUS_BUILDING_PLANS,
  CAMPUS_LOCATIONS,
  CAMPUS_NAME,
  CAMPUS_PATHWAYS,
  LOCATION_FACILITIES,
  SAMPLE_SCHEDULE,
  type CampusLocation,
  type RouteMode,
} from "@/lib/campus-data";
import { calculateCampusRoute, getCampusLocation, searchCampusLocations } from "@/lib/campus-routing";
import { calculateIndoorRoute } from "@/lib/indoor-routing";

type ViewId =
  | "home"
  | "map"
  | "search"
  | "search-results"
  | "location-details"
  | "start-point"
  | "route-preferences"
  | "route-display"
  | "directions"
  | "step-free"
  | "indoor"
  | "qr-location"
  | "closures"
  | "schedule"
  | "no-route"
  | "help";

type ProfileId = "student" | "visitor" | "stepfree";
type IndoorSelectionTarget = "start" | "destination";
type SearchCategory = "All locations" | "Buildings" | "Classrooms" | "Departments" | "Offices" | "Facilities";

const PAGE_TITLES: Record<ViewId, { title: string; description: string }> = {
  home: { title: "Home", description: "Find a campus place or plan your next walk." },
  map: { title: "Campus Map", description: "Explore sample locations and pathway connections." },
  search: { title: "Find a Location", description: "Search buildings, rooms, departments, offices, and facilities." },
  "search-results": { title: "Search Results", description: "Locations matching your search." },
  "location-details": { title: "Location Details", description: "A sample directory entry for this campus location." },
  "start-point": { title: "Select Starting Point", description: "Choose where your route begins." },
  "route-preferences": { title: "Route Preferences", description: "Choose a route style and review your endpoints." },
  "route-display": { title: "Route Overview", description: "A calculated sample route and its key details." },
  directions: { title: "Turn-by-Turn Directions", description: "Follow this simulated route one instruction at a time." },
  "step-free": { title: "Step-Free Navigation", description: "Routes exclude pathways marked as stairs in the demo data." },
  indoor: { title: "Indoor Navigation", description: "Explore illustrative room locations and floor connections." },
  "qr-location": { title: "QR Location Checkpoint", description: "Identify a known demo location at scan time." },
  closures: { title: "Pathway Status", description: "Change sample pathway availability and recalculate routes." },
  schedule: { title: "My Schedule", description: "Sample classes and routes to their campus locations." },
  "no-route": { title: "No Route Available", description: "Adjust an endpoint or route preference and try again." },
  help: { title: "Help & About", description: "How CampusNav works and what this demonstration does not claim." },
};

const ROUTE_OPTIONS: Array<{
  id: RouteMode;
  name: string;
  description: string;
  icon: typeof RouteIcon;
}> = [
  { id: "shortest", name: "Shortest route", description: "Minimises total path distance.", icon: RouteIcon },
  { id: "stepfree", name: "Step-free route", description: "Excludes links marked as stairs.", icon: Accessibility },
  { id: "covered", name: "Covered route", description: "Adds a 240 m penalty to uncovered links.", icon: ShieldCheck },
  { id: "quiet", name: "Quiet route", description: "Adds a 240 m penalty to busy links.", icon: BookOpen },
];

const PROFILE_OPTIONS: Array<{
  id: ProfileId;
  label: string;
  detail: string;
  icon: typeof UserRound;
}> = [
  { id: "student", label: "Student", detail: "Classes, study spaces, and next rooms.", icon: UserRound },
  { id: "visitor", label: "Campus Visitor", detail: "Straightforward directions to places and offices.", icon: Building2 },
  { id: "stepfree", label: "Wheelchair & Step-Free", detail: "Prioritise step-free demo pathways.", icon: Accessibility },
];

const MAIN_NAV: Array<{ id: ViewId; label: string; icon: typeof Map }> = [
  { id: "home", label: "Home", icon: Compass },
  { id: "map", label: "Campus Map", icon: Map },
  { id: "search", label: "Locations", icon: Search },
  { id: "indoor", label: "Indoor Navigation", icon: DoorOpen },
  { id: "schedule", label: "My Schedule", icon: CalendarDays },
  { id: "help", label: "Help", icon: CircleHelp },
];

const SEARCH_CATEGORIES: SearchCategory[] = [
  "All locations",
  "Buildings",
  "Classrooms",
  "Departments",
  "Offices",
  "Facilities",
];

const INDOOR_ROOM_LOCATION_IDS: Record<string, string> = {
  "science-entry": "science-block",
  "science-lobby": "science-block",
  "science-lift": "science-block",
  "science-lab-1": "science-block",
  "science-help": "science-block",
  "science-lift-2": "science-block",
  "study-room": "science-block",
  "cs-department": "computer-science",
  "cs-301": "computer-science",
  "seminar-204": "seminar-204",
  "admin-entry": "admin-office",
  "admin-lobby": "admin-office",
  "admin-102": "admin-office",
  "admin-104": "student-services",
  "admin-lift": "admin-office",
  "admin-meeting": "admin-office",
  "admin-records": "admin-office",
  "admin-lift-2": "admin-office",
};

function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        {eyebrow ? <p className="text-xs font-semibold uppercase text-accent-foreground">{eyebrow}</p> : null}
        <h1 className="mt-1 text-3xl font-semibold text-foreground sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}

function LocationList({
  locations,
  onChoose,
  showCategory = true,
}: {
  locations: CampusLocation[];
  onChoose: (location: CampusLocation) => void;
  showCategory?: boolean;
}) {
  if (locations.length === 0) {
    return (
      <div className="border border-dashed border-border px-6 py-10 text-center">
        <Search className="mx-auto size-6 text-muted-foreground" aria-hidden="true" />
        <h2 className="mt-3 font-semibold text-foreground">No locations found</h2>
        <p className="mt-1 text-sm text-muted-foreground">Try a building name, room number, department, or facility.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border border-y border-border">
      {locations.map((location) => (
        <Button
          key={location.id}
          variant="ghost"
          className="h-auto w-full justify-start rounded-none px-3 py-4 text-left hover:bg-accent/50"
          onClick={() => onChoose(location)}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-secondary text-secondary-foreground">
            <MapPin aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-foreground">{location.name}</span>
            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
              {location.building}{location.floor ? ` · ${location.floor}` : ""}
            </span>
          </span>
          {showCategory ? <span className="hidden text-xs text-muted-foreground sm:block">{location.category}</span> : null}
          <ChevronRight className="ml-2 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Button>
      ))}
    </div>
  );
}

export function CampusApp() {
  const [activeView, setActiveView] = useState<ViewId>("home");
  const [profile, setProfile] = useState<ProfileId>("student");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState<SearchCategory>("All locations");
  const [startLocationId, setStartLocationId] = useState("main-entrance");
  const [destinationLocationId, setDestinationLocationId] = useState("main-library");
  const [selectedLocationId, setSelectedLocationId] = useState("main-library");
  const [routeMode, setRouteMode] = useState<RouteMode>("shortest");
  const [closedPathwayIds, setClosedPathwayIds] = useState<string[]>([]);
  const [navigationStep, setNavigationStep] = useState(0);
  const [buildingId, setBuildingId] = useState("science-block");
  const [floorIndex, setFloorIndex] = useState(1);
  const [indoorStartRoomId, setIndoorStartRoomId] = useState("science-entry");
  const [indoorSelectionTarget, setIndoorSelectionTarget] = useState<IndoorSelectionTarget>("destination");
  const [selectedRoomId, setSelectedRoomId] = useState("cs-301");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("campusnav-closed-pathways");
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      if (!Array.isArray(parsed)) return;
      const validIds = parsed.filter(
        (id): id is string => typeof id === "string" && CAMPUS_PATHWAYS.some((pathway) => pathway.id === id),
      );
      setClosedPathwayIds(validIds);
    } catch {
      setClosedPathwayIds([]);
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("campusnav-closed-pathways", JSON.stringify(closedPathwayIds));
    } catch {
      // The demo remains usable if browser storage is disabled.
    }
  }, [closedPathwayIds]);

  const selectedLocation = getCampusLocation(selectedLocationId);
  const startLocation = getCampusLocation(startLocationId);
  const destinationLocation = getCampusLocation(destinationLocationId);
  const route = useMemo(
    () => calculateCampusRoute(startLocationId, destinationLocationId, routeMode, closedPathwayIds),
    [closedPathwayIds, destinationLocationId, routeMode, startLocationId],
  );

  const searchResults = useMemo(() => {
    const matches = searchCampusLocations(searchQuery);
    if (searchCategory === "All locations") return matches;
    const categoryMap: Record<Exclude<SearchCategory, "All locations">, string[]> = {
      Buildings: ["Academic building", "Library", "Lecture hall"],
      Classrooms: ["Classroom", "Lecture hall"],
      Departments: ["Department"],
      Offices: ["Office"],
      Facilities: ["Student services", "Food & drink", "Outdoor space", "Entrance", "Pathway"],
    };
    const categories = categoryMap[searchCategory];
    return matches.filter((location) => categories.includes(location.category));
  }, [searchCategory, searchQuery]);

  const navigateTo = useCallback((view: ViewId) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  }, []);

  const handleMapLocation = useCallback((location: CampusLocation) => {
    setSelectedLocationId(location.id);
    setDestinationLocationId(location.id);
  }, []);

  const handleQrLocation = useCallback((locationId: string) => {
    setStartLocationId(locationId);
    setSelectedLocationId(locationId);
  }, []);

  const openLocation = (location: CampusLocation) => {
    setSelectedLocationId(location.id);
    setDestinationLocationId(location.id);
    setActiveView("location-details");
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActiveView("search-results");
  };

  const generateRoute = (mode: RouteMode = routeMode) => {
    setRouteMode(mode);
    const nextRoute = calculateCampusRoute(startLocationId, destinationLocationId, mode, closedPathwayIds);
    setNavigationStep(0);
    setActiveView(nextRoute ? (mode === "stepfree" ? "step-free" : "route-display") : "no-route");
  };

  const togglePathway = (pathwayId: string) => {
    setClosedPathwayIds((current) =>
      current.includes(pathwayId)
        ? current.filter((id) => id !== pathwayId)
        : [...current, pathwayId],
    );
  };

  const chooseProfile = (profileId: ProfileId) => {
    setProfile(profileId);
    if (profileId === "stepfree") {
      setRouteMode("stepfree");
      setActiveView("step-free");
    }
  };

  const changeProfile = () => {
    const profiles: ProfileId[] = ["student", "visitor", "stepfree"];
    const currentIndex = profiles.indexOf(profile);
    const next = profiles[(currentIndex + 1) % profiles.length];
    if (next) chooseProfile(next);
  };

  const chooseStart = (locationId: string) => {
    setStartLocationId(locationId);
    setActiveView("route-preferences");
  };

  const selectIndoorRoom = (roomId: string) => {
    if (indoorSelectionTarget === "start") {
      setIndoorStartRoomId(roomId);
      return;
    }

    setSelectedRoomId(roomId);
    const locationId = INDOOR_ROOM_LOCATION_IDS[roomId];
    if (locationId) {
      setSelectedLocationId(locationId);
      setDestinationLocationId(locationId);
    }
  };

  const chooseIndoorBuilding = (nextBuildingId: string) => {
    const nextBuilding = CAMPUS_BUILDING_PLANS.find((building) => building.id === nextBuildingId);
    if (!nextBuilding) return;

    const firstFloor = nextBuilding.floors[0];
    const destinationFloorIndex = nextBuilding.floors.length - 1;
    const destinationFloor = nextBuilding.floors[destinationFloorIndex];
    const startRoom = firstFloor?.rooms.find((room) => room.category === "Entrance") ?? firstFloor?.rooms[0];
    const destinationRoom = destinationFloor?.rooms.find((room) => room.category !== "Lift") ?? destinationFloor?.rooms[0];

    setBuildingId(nextBuildingId);
    setFloorIndex(destinationFloorIndex);
    if (startRoom) setIndoorStartRoomId(startRoom.id);
    if (destinationRoom) {
      setSelectedRoomId(destinationRoom.id);
      const locationId = INDOOR_ROOM_LOCATION_IDS[destinationRoom.id];
      if (locationId) {
        setSelectedLocationId(locationId);
        setDestinationLocationId(locationId);
      }
    }
    setIndoorSelectionTarget("destination");
  };

  const profileName = PROFILE_OPTIONS.find((option) => option.id === profile)?.label ?? "Student";
  const profileFirstName = profile === "student" ? "Alex" : profile === "visitor" ? "Guest" : "Access";
  const pageInfo = PAGE_TITLES[activeView];
  const scheduleLocation = getCampusLocation(SAMPLE_SCHEDULE[0]?.locationId ?? "");

  const renderHome = () => (
    <>
      <section className="campus-hero">
        <div className="campus-hero-inner">
          <div className="campus-hero-copy">
            <span className="hero-kicker">Campus wayfinding, made simpler</span>
            <h1>Navigate your campus <span>with ease</span></h1>
            <p>Find buildings, rooms and facilities, then choose a route that works for you.</p>
            <form onSubmit={submitSearch} className="home-search-form" role="search">
              <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <Input
                aria-label="Search buildings, rooms, offices or facilities"
                className="border-0 bg-transparent shadow-none focus-visible:ring-0"
                placeholder="Search campus locations"
                style={{}}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              <Button type="submit" size="lg">Search</Button>
            </form>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-primary-foreground/75">
              <Button variant="link" className="h-auto p-0 text-primary-foreground hover:text-accent" onClick={() => navigateTo("map")}>
                <Map aria-hidden="true" /> Explore campus map
              </Button>
              <span className="text-xs">Illustrative sample campus information</span>
            </div>
          </div>
          <div className="campus-hero-map">
            <CampusMap
              selectedLocationId={destinationLocationId}
              startLocationId={startLocationId}
              route={null}
              closedPathwayIds={closedPathwayIds}
              onSelectLocation={(location) => {
                handleMapLocation(location);
                navigateTo("map");
              }}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:px-8">
        <p className="section-eyebrow">Personalise your journey</p>
        <h2 className="mt-2 text-xl font-medium text-foreground">How are you navigating today?</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {PROFILE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = profile === option.id;
            return (
              <Button
                key={option.id}
                variant="outline"
                className={`profile-choice ${active ? "profile-choice-active" : ""}`}
                onClick={() => chooseProfile(option.id)}
                aria-pressed={active}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-secondary text-secondary-foreground"><Icon aria-hidden="true" /></span>
                <span className="min-w-0 flex-1 text-left">
                  {active ? <span className="block text-[10px] font-semibold uppercase text-brand-secondary">Current profile</span> : null}
                  <span className="block font-medium text-foreground">{option.label}</span>
                  <span className="mt-1 block whitespace-normal text-xs font-normal leading-5 text-muted-foreground">{option.detail}</span>
                </span>
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </Button>
            );
          })}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_350px]">
          <div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="section-eyebrow">Explore campus</p>
                <h2 className="mt-2 text-xl font-medium text-foreground">Quick access</h2>
              </div>
              <Button variant="link" className="h-auto p-0 text-brand-secondary" onClick={() => navigateTo("search")}>
                View all locations <ArrowRight aria-hidden="true" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <QuickAccess icon={Building2} title="Academic buildings" detail="12 sample locations" onClick={() => { setSearchCategory("Buildings"); navigateTo("search"); }} />
              <QuickAccess icon={BookOpen} title="Libraries" detail="Main Library and study spaces" onClick={() => { setSearchQuery("library"); navigateTo("search-results"); }} />
              <QuickAccess icon={Accessibility} title="Step-free routes" detail="Filter pathways marked step-free" onClick={() => { setRouteMode("stepfree"); generateRoute("stepfree"); }} />
              <QuickAccess icon={Map} title="Campus map" detail="Browse the illustrative map" onClick={() => navigateTo("map")} />
              <QuickAccess icon={QrCode} title="QR checkpoint" detail="Set a known starting point" onClick={() => navigateTo("qr-location")} />
              <QuickAccess icon={ShieldCheck} title="Pathway status" detail="Try an alternative route" onClick={() => navigateTo("closures")} />
            </div>

            <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="section-eyebrow">Frequently visited</p>
                <h2 className="mt-2 text-xl font-medium text-foreground">Popular locations</h2>
              </div>
              <Button variant="link" className="h-auto p-0 text-brand-secondary" onClick={() => navigateTo("search")}>
                Browse directory <ArrowRight aria-hidden="true" />
              </Button>
            </div>
            <div className="mt-4">
              <LocationList
                locations={CAMPUS_LOCATIONS.filter((location) => ["main-library", "cafeteria", "computer-science", "admin-office"].includes(location.id))}
                onChoose={openLocation}
                showCategory={false}
              />
            </div>
          </div>

          <aside className="schedule-card">
            <div className="flex items-center justify-between gap-3">
              <span className="grid size-10 place-items-center rounded-sm bg-secondary text-secondary-foreground"><CalendarDays aria-hidden="true" /></span>
              <span className="sample-pill">Sample schedule</span>
            </div>
            <p className="mt-5 text-xs font-semibold uppercase text-brand-secondary">Today · {SAMPLE_SCHEDULE[0]?.time ?? ""}</p>
            <h2 className="mt-2 text-lg font-semibold text-foreground">{SAMPLE_SCHEDULE[0]?.course}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{scheduleLocation?.name ?? "Sample classroom"}</p>
            <Button className="mt-5 w-full" onClick={() => startScheduleRoute(0)}>
              Route to class <ArrowRight aria-hidden="true" />
            </Button>
            <Button variant="link" className="mt-2 w-full text-brand-secondary" onClick={() => navigateTo("schedule")}>
              View sample schedule
            </Button>
          </aside>
        </div>

        <div className="mt-10 border-t border-border pt-5 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Demo note:</span> locations, distances, route attributes, and class times are illustrative.
        </div>
      </section>
    </>
  );

  function startScheduleRoute(scheduleIndex: number) {
    const item = SAMPLE_SCHEDULE[scheduleIndex];
    if (!item) return;
    setDestinationLocationId(item.locationId);
    setSelectedLocationId(item.locationId);
    setRouteMode(profile === "stepfree" ? "stepfree" : routeMode);
    const nextMode = profile === "stepfree" ? "stepfree" : routeMode;
    const nextRoute = calculateCampusRoute(startLocationId, item.locationId, nextMode, closedPathwayIds);
    setNavigationStep(0);
    setActiveView(nextRoute ? (nextMode === "stepfree" ? "step-free" : "route-display") : "no-route");
  }

  const renderMapView = () => (
    <>
      <PageHeading title={pageInfo.title} description={pageInfo.description}>
        <Button variant="outline" onClick={() => navigateTo("route-preferences")}><RouteIcon aria-hidden="true" /> Plan a route</Button>
      </PageHeading>
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.8fr)]">
        <div className="h-[420px] sm:h-[540px]">
          <CampusMap
            selectedLocationId={selectedLocationId}
            startLocationId={startLocationId}
            route={route}
            closedPathwayIds={closedPathwayIds}
            onSelectLocation={handleMapLocation}
          />
        </div>
        <aside className="space-y-7">
          <section>
            <p className="section-eyebrow">Selected destination</p>
            <h2 className="mt-2 text-xl font-semibold">{selectedLocation?.name ?? "Choose a map pin"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{selectedLocation ? `${selectedLocation.building}${selectedLocation.floor ? ` · ${selectedLocation.floor}` : ""}` : "Select a location marker to view details."}</p>
            {selectedLocation ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={() => { setDestinationLocationId(selectedLocation.id); navigateTo("location-details"); }}>View details</Button>
                <Button variant="outline" onClick={() => { setDestinationLocationId(selectedLocation.id); navigateTo("route-preferences"); }}>Use as destination</Button>
              </div>
            ) : null}
          </section>
          <section className="border-t border-border pt-5">
            <h2 className="font-semibold">Map key</h2>
            <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><span className="map-key-dot" /> Sample location</li>
              <li className="flex items-center gap-2"><span className="map-key-line" /> Calculated route</li>
              <li className="flex items-center gap-2"><span className="map-key-closed" /> Closed sample pathway</li>
            </ul>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">OpenStreetMap basemap · campus pins and graph are illustrative, not university-verified.</p>
          </section>
          <section className="border-t border-border pt-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-semibold">Nearby sample locations</h2>
              <Button variant="link" className="h-auto p-0 text-brand-secondary" onClick={() => navigateTo("search")}>Search</Button>
            </div>
            <LocationList locations={CAMPUS_LOCATIONS.slice(0, 5)} onChoose={handleMapLocation} />
          </section>
        </aside>
      </div>
    </>
  );

  const renderSearch = (showResults: boolean) => (
    <>
      <PageHeading
        title={showResults ? "Search Results" : "Find a Location"}
        description={showResults ? `Results for “${searchQuery || "all locations"}”.` : "Search campus locations by name, room number, department, or category."}
        {...(showResults ? { eyebrow: "Directory" } : {})}
      />
      <form onSubmit={submitSearch} className="mb-5 flex flex-col gap-2 sm:flex-row" role="search">
        <label className="sr-only" htmlFor="location-search">Search campus locations</label>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input id="location-search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Try ‘Science 204’ or ‘Registrar Office’" className="pl-10" />
        </div>
        <Button type="submit"><Search aria-hidden="true" /> Search</Button>
        {showResults ? <Button variant="outline" type="button" onClick={() => { setSearchQuery(""); setSearchCategory("All locations"); navigateTo("search"); }}>Clear</Button> : null}
      </form>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by location category">
        {SEARCH_CATEGORIES.map((category) => (
          <Button key={category} variant={searchCategory === category ? "default" : "outline"} size="sm" onClick={() => setSearchCategory(category)} aria-pressed={searchCategory === category}>
            {category}
          </Button>
        ))}
      </div>
      {showResults && searchResults.length === 0 ? (
        <div className="border border-dashed border-border px-6 py-12 text-center">
          <Search className="mx-auto size-7 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold">No results for “{searchQuery}”</h2>
          <p className="mt-1 text-sm text-muted-foreground">Check the spelling or search for a building, room, department, or facility.</p>
          <Button variant="outline" className="mt-5" onClick={() => { setSearchQuery(""); setSearchCategory("All locations"); }}>Show all sample locations</Button>
        </div>
      ) : (
        <LocationList locations={showResults ? searchResults : CAMPUS_LOCATIONS} onChoose={openLocation} />
      )}
      {!showResults ? (
        <div className="mt-8 border-t border-border pt-5">
          <p className="section-eyebrow">Popular searches</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["Science 204", "Registrar Office", "Library", "Cafeteria"].map((query) => (
              <Button key={query} variant="outline" size="sm" onClick={() => { setSearchQuery(query); setActiveView("search-results"); }}>{query}</Button>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );

  const renderLocationDetails = () => {
    if (!selectedLocation) return <EmptySelection onBack={() => navigateTo("search")} />;
    const facilities = LOCATION_FACILITIES[selectedLocation.id] ?? [];
    return (
      <>
        <PageHeading title={selectedLocation.name} description={selectedLocation.description}>
          <Button variant="outline" onClick={() => navigateTo("search")}><ArrowLeft aria-hidden="true" /> Back to locations</Button>
        </PageHeading>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div>
            <div className="grid gap-x-8 gap-y-5 border-y border-border py-5 sm:grid-cols-2">
              <DetailValue label="Building" value={selectedLocation.building} />
              <DetailValue label="Floor / room" value={selectedLocation.floor ?? "Outdoor location"} />
              <DetailValue label="Category" value={selectedLocation.category} />
              <DetailValue label="Campus" value={CAMPUS_NAME} />
            </div>
            {facilities.length ? (
              <section className="mt-8">
                <h2 className="text-lg font-semibold">Facilities</h2>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {facilities.map((facility) => <div key={facility} className="flex items-center gap-2 border border-border px-3 py-2 text-sm"><Check className="size-4 text-status-success" aria-hidden="true" />{facility}</div>)}
                </div>
              </section>
            ) : null}
            {selectedLocation.sampleAccess ? (
              <div className="mt-8 border-l-2 border-brand-secondary bg-secondary/60 px-4 py-3">
                <p className="text-sm font-semibold">Sample accessibility note</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{selectedLocation.sampleAccess}</p>
              </div>
            ) : null}
          </div>
          <aside className="space-y-3 border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
            <Button className="w-full" onClick={() => { setDestinationLocationId(selectedLocation.id); navigateTo("route-preferences"); }}><MapPin aria-hidden="true" /> Set as destination</Button>
            <Button variant="outline" className="w-full" onClick={() => { setStartLocationId(selectedLocation.id); navigateTo("route-preferences"); }}><Navigation aria-hidden="true" /> Set as starting point</Button>
            <Button variant="outline" className="w-full" onClick={() => { setDestinationLocationId(selectedLocation.id); navigateTo("map"); }}><Map aria-hidden="true" /> Show on map</Button>
            <p className="pt-2 text-xs leading-5 text-muted-foreground">Location details are sample directory content for a fictional campus.</p>
          </aside>
        </div>
      </>
    );
  };

  const renderStartPoint = () => (
    <>
      <PageHeading title={pageInfo.title} description={pageInfo.description}>
        <Button variant="outline" onClick={() => navigateTo("route-preferences")}><ArrowLeft aria-hidden="true" /> Back to route options</Button>
      </PageHeading>
      <div className="max-w-3xl">
        <p className="mb-3 text-sm text-muted-foreground">Current starting point: <span className="font-semibold text-foreground">{startLocation?.name ?? "Not selected"}</span></p>
        <LocationList locations={CAMPUS_LOCATIONS} onChoose={(location) => chooseStart(location.id)} />
      </div>
    </>
  );

  const renderRoutePreferences = () => (
    <>
      <PageHeading title={pageInfo.title} description={pageInfo.description}>
        <Button variant="outline" onClick={() => navigateTo("closures")}><ShieldCheck aria-hidden="true" /> Pathway status</Button>
      </PageHeading>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_330px]">
        <section>
          <div className="grid gap-4 sm:grid-cols-2">
            <EndpointPicker label="Starting point" location={startLocation} onClick={() => navigateTo("start-point")} />
            <EndpointPicker label="Destination" location={destinationLocation} onClick={() => navigateTo("search")} />
          </div>
          <div className="mt-8">
            <h2 className="text-lg font-semibold">Choose a route preference</h2>
            <p className="mt-1 text-sm text-muted-foreground">Covered and quiet routes add a consistent 240 m preference cost to non-matching pathways.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {ROUTE_OPTIONS.map((option) => {
                const Icon = option.icon;
                const selected = routeMode === option.id;
                return (
                  <Button key={option.id} variant="outline" className={`route-choice ${selected ? "route-choice-active" : ""}`} aria-pressed={selected} onClick={() => setRouteMode(option.id)}>
                    <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-secondary text-secondary-foreground"><Icon aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1 text-left">
                      <span className="block font-semibold text-foreground">{option.name}</span>
                      <span className="mt-1 block whitespace-normal text-xs font-normal leading-5 text-muted-foreground">{option.description}</span>
                    </span>
                    {selected ? <Check className="size-4 text-brand-secondary" aria-label="Selected" /> : null}
                  </Button>
                );
              })}
            </div>
          </div>
        </section>
        <aside className="border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 size-5 shrink-0 text-brand-secondary" aria-hidden="true" />
            <div>
              <h2 className="font-semibold">Sample route data</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Distances are illustrative. Step-free routes exclude sample links marked stairs-only. Covered and quiet routes prefer matching pathways when an alternative exists.</p>
            </div>
          </div>
          {closedPathwayIds.length ? (
            <div className="mt-5 border-l-2 border-status-warning bg-muted/50 px-3 py-2 text-sm">
              {closedPathwayIds.length} sample {closedPathwayIds.length === 1 ? "pathway is" : "pathways are"} marked closed. Routes will avoid them.
            </div>
          ) : null}
          <Button className="mt-7 w-full" onClick={() => generateRoute()}><RouteIcon aria-hidden="true" /> Generate route</Button>
          {routeMode === "stepfree" ? <Button variant="link" className="mt-2 w-full text-brand-secondary" onClick={() => navigateTo("step-free")}>Step-free information</Button> : null}
        </aside>
      </div>
    </>
  );

  const renderRoute = (stepFreeOnly = false) => {
    const currentRoute = calculateCampusRoute(
      startLocationId,
      destinationLocationId,
      stepFreeOnly ? "stepfree" : routeMode,
      closedPathwayIds,
    );
    const routeStart = getCampusLocation(startLocationId);
    const routeDestination = getCampusLocation(destinationLocationId);
    if (!currentRoute || !routeStart || !routeDestination) {
      return (
        <NoRouteContent
          start={routeStart?.name ?? "Unknown starting point"}
          destination={routeDestination?.name ?? "Unknown destination"}
          onPreferences={() => navigateTo("route-preferences")}
          onMap={() => navigateTo("map")}
        />
      );
    }

    return (
      <>
        <PageHeading title={stepFreeOnly ? "Step-Free Route" : "Route Overview"} description={`${routeStart.name} to ${routeDestination.name} · illustrative sample directions`}>
          <Button variant="outline" onClick={() => navigateTo("route-preferences")}><RouteIcon aria-hidden="true" /> Change preferences</Button>
          {stepFreeOnly ? <Button variant="outline" onClick={() => navigateTo("step-free")}><Accessibility aria-hidden="true" /> Step-free details</Button> : null}
        </PageHeading>
        {closedPathwayIds.length ? (
          <div className="mb-5 flex items-start gap-3 border-l-2 border-status-warning bg-muted/60 px-4 py-3 text-sm">
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-status-warning" aria-hidden="true" />
            <p><span className="font-semibold">Alternative route shown.</span> Closed sample pathways are excluded from this calculation.</p>
          </div>
        ) : null}
        {!currentRoute.preferenceMet && (routeMode === "covered" || routeMode === "quiet") ? (
          <div className="mb-5 flex items-start gap-3 border-l-2 border-status-warning bg-muted/60 px-4 py-3 text-sm">
            <Info className="mt-0.5 size-4 shrink-0 text-status-warning" aria-hidden="true" />
            <p>The preferred route could not be fully achieved, so the closest available match is shown.</p>
          </div>
        ) : null}
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)]">
          <div className="h-[420px] sm:h-[540px]">
            <CampusMap selectedLocationId={destinationLocationId} startLocationId={startLocationId} route={currentRoute} closedPathwayIds={closedPathwayIds} onSelectLocation={handleMapLocation} />
          </div>
          <aside>
            <div className="grid grid-cols-3 divide-x divide-border border-y border-border py-4">
              <Metric label="Distance" value={`${currentRoute.distanceMeters} m`} />
              <Metric label="Walking time" value={`~${currentRoute.estimatedMinutes} min`} />
              <Metric label="Route type" value={stepFreeOnly ? "Step-free" : ROUTE_OPTIONS.find((option) => option.id === routeMode)?.name.replace(" route", "") ?? "Shortest"} />
            </div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">Illustrative values use a simple walking-speed estimate and sample pathway lengths.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button onClick={() => { setNavigationStep(0); navigateTo("directions"); }}><Navigation aria-hidden="true" /> Start navigation</Button>
              <Button variant="outline" onClick={() => navigateTo("closures")}><ShieldCheck aria-hidden="true" /> Pathway status</Button>
            </div>
            <div className="mt-8 flex items-end justify-between gap-3">
              <div>
                <p className="section-eyebrow">Route steps</p>
                <h2 className="mt-1 text-lg font-semibold">Directions</h2>
              </div>
              <span className="text-xs text-muted-foreground">{currentRoute.pathways.length} sample links</span>
            </div>
            <ol className="mt-4 space-y-0">
              {currentRoute.pathways.map((pathway, index) => {
                const toId = currentRoute.locationIds[index + 1];
                const toLocation = toId ? getCampusLocation(toId) : null;
                return (
                  <li key={pathway.id} className="flex gap-3 border-l border-border py-3 pl-4">
                    <span className="-ml-[21px] grid size-6 shrink-0 place-items-center rounded-full border border-border bg-background text-[11px] font-semibold text-brand-secondary">{index + 1}</span>
                    <div>
                      <p className="text-sm font-medium">{pathway.instruction}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{pathway.name} · {pathway.distanceMeters} m{toLocation ? ` · toward ${toLocation.name}` : ""}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
        <p className="mt-7 border-t border-border pt-4 text-xs text-muted-foreground">Simulated navigation only · no live GPS, campus status, or verified accessibility information.</p>
      </>
    );
  };

  const renderDirections = () => {
    if (!route || route.pathways.length === 0) {
      return <NoRouteContent start={startLocation?.name ?? "Start"} destination={destinationLocation?.name ?? "Destination"} onPreferences={() => navigateTo("route-preferences")} onMap={() => navigateTo("map")} />;
    }
    const activePathway = route.pathways[navigationStep];
    const destinationName = destinationLocation?.name ?? "Destination";
    const progressValue = ((navigationStep + (activePathway ? 1 : 0)) / route.pathways.length) * 100;
    return (
      <>
        <PageHeading title={pageInfo.title} description={`${startLocation?.name ?? "Start"} to ${destinationName} · simulated directions`}>
          <Button variant="outline" onClick={() => navigateTo("route-display")}><ArrowLeft aria-hidden="true" /> Route overview</Button>
        </PageHeading>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="border-y border-border py-8">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-muted-foreground">Step {Math.min(navigationStep + 1, route.pathways.length)} of {route.pathways.length}</span>
              <span className="text-sm text-muted-foreground">{route.distanceMeters} m · ~{route.estimatedMinutes} min</span>
            </div>
            <Progress value={progressValue} className="mt-3 h-2" aria-label="Route progress" />
            {activePathway ? (
              <div className="mt-12 max-w-2xl">
                <span className="grid size-12 place-items-center rounded-sm bg-secondary text-secondary-foreground"><Navigation aria-hidden="true" /></span>
                <p className="mt-6 text-sm font-semibold uppercase text-brand-secondary">{activePathway.name}</p>
                <h2 className="mt-2 text-3xl font-semibold leading-tight text-foreground">{activePathway.instruction}</h2>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">Continue toward {getCampusLocation(route.locationIds[navigationStep + 1] ?? "")?.name ?? destinationName}. This is a fixed sample instruction, not a live position update.</p>
                <div className="mt-8 flex flex-wrap gap-2">
                  <Button variant="outline" disabled={navigationStep === 0} onClick={() => setNavigationStep((step) => Math.max(0, step - 1))}><ArrowLeft aria-hidden="true" /> Previous</Button>
                  <Button onClick={() => {
                    if (navigationStep >= route.pathways.length - 1) navigateTo("route-display");
                    else setNavigationStep((step) => Math.min(route.pathways.length - 1, step + 1));
                  }}>
                    {navigationStep >= route.pathways.length - 1 ? "Finish" : "Next instruction"}<ArrowRight aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-10 border-l-2 border-status-success bg-muted/50 px-4 py-4">
                <h2 className="font-semibold">You reached the sample destination</h2>
                <p className="mt-1 text-sm text-muted-foreground">This prototype does not confirm your physical location.</p>
              </div>
            )}
          </section>
          <aside className="space-y-4">
            <div className="h-72">
              <CampusMap selectedLocationId={destinationLocationId} startLocationId={startLocationId} route={route} closedPathwayIds={closedPathwayIds} onSelectLocation={handleMapLocation} />
            </div>
            <div className="flex items-start gap-3 text-sm text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-brand-secondary" aria-hidden="true" />
              <p>Progress is advanced manually. No GPS or continuous indoor positioning is used.</p>
            </div>
          </aside>
        </div>
      </>
    );
  };

  const renderStepFree = () => {
    const stepFreeRoute = calculateCampusRoute(startLocationId, destinationLocationId, "stepfree", closedPathwayIds);
    if (!stepFreeRoute) {
      return (
        <>
          <PageHeading title={pageInfo.title} description={pageInfo.description} />
          <NoRouteContent start={startLocation?.name ?? "Start"} destination={destinationLocation?.name ?? "Destination"} onPreferences={() => navigateTo("route-preferences")} onMap={() => navigateTo("map")} />
          <p className="mt-5 text-xs leading-5 text-muted-foreground">The sample graph cannot confirm real-world accessibility. Check with campus services before travelling.</p>
        </>
      );
    }
    return (
      <>
        <PageHeading title={pageInfo.title} description={pageInfo.description}>
          <Button variant="outline" onClick={() => navigateTo("route-preferences")}><RouteIcon aria-hidden="true" /> Change endpoints</Button>
          <Button variant="outline" onClick={() => navigateTo("qr-location")}><QrCode aria-hidden="true" /> Set checkpoint</Button>
        </PageHeading>
        <div className="mb-5 flex items-start gap-3 border-l-2 border-brand-secondary bg-secondary/60 px-4 py-3 text-sm">
          <Accessibility className="mt-0.5 size-4 shrink-0 text-brand-secondary" aria-hidden="true" />
          <p>This route excludes sample pathways marked as stairs. The demonstration data has not been verified on-site and does not guarantee wheelchair accessibility.</p>
        </div>
        {renderRoute(true)}
      </>
    );
  };

  const renderIndoor = () => {
    const selectedBuilding = CAMPUS_BUILDING_PLANS.find((building) => building.id === buildingId) ?? CAMPUS_BUILDING_PLANS[0];
    const selectedFloor = selectedBuilding?.floors[floorIndex];
    const allRooms = selectedBuilding?.floors.flatMap((floor) => floor.rooms) ?? [];
    const indoorStartRoom = allRooms.find((room) => room.id === indoorStartRoomId);
    const indoorDestinationRoom = allRooms.find((room) => room.id === selectedRoomId);
    const indoorRoute = calculateIndoorRoute(buildingId, indoorStartRoomId, selectedRoomId);
    return (
      <>
        <PageHeading title={pageInfo.title} description={pageInfo.description}>
          <Button variant="outline" onClick={() => navigateTo("qr-location")}><QrCode aria-hidden="true" /> Identify a checkpoint</Button>
        </PageHeading>
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-medium">Building</span>
          {CAMPUS_BUILDING_PLANS.map((building) => (
            <Button key={building.id} variant={building.id === buildingId ? "default" : "outline"} size="sm" onClick={() => chooseIndoorBuilding(building.id)} aria-pressed={building.id === buildingId}>{building.name}</Button>
          ))}
        </div>
        <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Choose which indoor route point to set">
          <span className="mr-1 text-sm font-medium">Set next room as</span>
          <Button variant={indoorSelectionTarget === "start" ? "default" : "outline"} size="sm" onClick={() => setIndoorSelectionTarget("start")} aria-pressed={indoorSelectionTarget === "start"}>Starting room</Button>
          <Button variant={indoorSelectionTarget === "destination" ? "default" : "outline"} size="sm" onClick={() => setIndoorSelectionTarget("destination")} aria-pressed={indoorSelectionTarget === "destination"}>Destination</Button>
        </div>
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-medium">Floor</span>
          {selectedBuilding?.floors.map((floor, index) => (
            <Button key={floor.label} variant={index === floorIndex ? "secondary" : "outline"} size="sm" onClick={() => setFloorIndex(index)} aria-pressed={index === floorIndex}>{floor.label}</Button>
          ))}
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <IndoorFloorPlan
            buildingId={buildingId}
            floorIndex={floorIndex}
            selectedRoomId={selectedRoomId}
            startRoomId={indoorStartRoomId}
            routeRoomIds={indoorRoute?.roomIds ?? []}
            onSelectRoom={selectIndoorRoom}
          />
          <aside className="border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <p className="section-eyebrow">Indoor route</p>
            <h2 className="mt-2 text-lg font-semibold">{indoorStartRoom?.name ?? "Choose a starting room"} to {indoorDestinationRoom?.name ?? "Choose a destination"}</h2>
            {indoorRoute ? (
              <div className="mt-4 space-y-3" aria-live="polite">
                <p className="text-sm"><span className="font-semibold">Sample distance:</span> {indoorRoute.distanceMeters} m</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  {indoorRoute.connections.some((connection) => connection.connector === "lift")
                    ? "This sample route uses a lift to connect floors."
                    : "This sample route follows indoor corridors on the selected floor."}
                </p>
                <ol className="space-y-2 border-l border-border pl-3">
                  {indoorRoute.connections.map((connection, index) => (
                    <li key={`${connection.fromRoomId}-${connection.toRoomId}`} className="text-xs leading-5 text-muted-foreground">
                      <span className="font-medium text-foreground">Step {index + 1}:</span> {connection.connector === "lift" ? "Take the sample lift" : "Follow the sample corridor"} · {connection.distanceMeters} m
                    </li>
                  ))}
                </ol>
              </div>
            ) : (
              <p className="mt-2 text-sm leading-6 text-muted-foreground" aria-live="polite">No sample indoor connection exists between these rooms. Choose another room or building.</p>
            )}
            <p className="mt-4 text-xs text-muted-foreground">{selectedFloor?.label ?? ""} · {selectedBuilding?.name ?? ""} · illustrative route data</p>
            <Button className="mt-5 w-full" disabled={!getCampusLocation(destinationLocationId)} onClick={() => generateRoute(routeMode)}><RouteIcon aria-hidden="true" /> Route to selected location</Button>
            <div className="mt-6 flex items-start gap-2 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p>Floor plans and room placements are illustrative. Indoor positioning is not live.</p>
            </div>
          </aside>
        </div>
      </>
    );
  };

  const renderClosures = () => (
    <>
      <PageHeading title={pageInfo.title} description={pageInfo.description}>
        <Button variant="outline" onClick={() => navigateTo("route-preferences")}><RouteIcon aria-hidden="true" /> Route planner</Button>
      </PageHeading>
      <div className="mb-5 flex items-start gap-3 border-l-2 border-status-warning bg-muted/60 px-4 py-3 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-status-warning" aria-hidden="true" />
        <p>These controls change the illustrative graph only. Closing a pathway removes it from future route calculations.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="divide-y divide-border border-y border-border">
          {CAMPUS_PATHWAYS.map((pathway) => {
            const closed = closedPathwayIds.includes(pathway.id);
            const from = getCampusLocation(pathway.from);
            const to = getCampusLocation(pathway.to);
            const switchId = `closure-${pathway.id}`;
            return (
              <div key={pathway.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{pathway.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{from?.name ?? "Location"} to {to?.name ?? "Location"} · {pathway.distanceMeters} m</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold ${closed ? "text-status-error" : "text-status-success"}`}>{closed ? "Closed" : "Open"}</span>
                  <Switch id={switchId} checked={closed} onCheckedChange={() => togglePathway(pathway.id)} aria-label={`${closed ? "Reopen" : "Close"} ${pathway.name}`} />
                </div>
              </div>
            );
          })}
        </div>
        <aside className="border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          <div className="h-72"><CampusMap selectedLocationId={destinationLocationId} startLocationId={startLocationId} route={route} closedPathwayIds={closedPathwayIds} onSelectLocation={handleMapLocation} /></div>
          <p className="mt-4 text-sm"><span className="font-semibold">{closedPathwayIds.length}</span> sample pathways marked closed.</p>
          <div className="mt-4 flex flex-col gap-2">
            <Button onClick={() => { setDestinationLocationId("main-library"); setSelectedLocationId("main-library"); setRouteMode("shortest"); generateRoute("shortest"); }}>Preview route to Main Library</Button>
            {closedPathwayIds.length ? <Button variant="outline" onClick={() => setClosedPathwayIds([])}>Reopen all sample pathways</Button> : null}
          </div>
        </aside>
      </div>
    </>
  );

  const renderSchedule = () => (
    <>
      <PageHeading title={pageInfo.title} description={pageInfo.description}>
        <span className="sample-pill">Illustrative timetable</span>
      </PageHeading>
      <div className="max-w-4xl divide-y divide-border border-y border-border">
        {SAMPLE_SCHEDULE.map((item, index) => {
          const location = getCampusLocation(item.locationId);
          return (
            <article key={item.course} className="grid gap-4 py-5 sm:grid-cols-[125px_minmax(0,1fr)_auto] sm:items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Clock3 className="size-4" aria-hidden="true" />{item.time}</div>
              <div>
                <h2 className="font-semibold text-foreground">{item.course}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{item.note}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => { if (location) openLocation(location); }}><MapPin aria-hidden="true" /> Details</Button>
                <Button size="sm" onClick={() => startScheduleRoute(index)}><RouteIcon aria-hidden="true" /> Route</Button>
              </div>
            </article>
          );
        })}
      </div>
      <div className="mt-7 flex items-start gap-3 border-l-2 border-brand-secondary bg-secondary/60 px-4 py-3 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-brand-secondary" aria-hidden="true" />
        <p>This schedule is stored in the demo and is not connected to a university timetable.</p>
      </div>
    </>
  );

  const renderQr = () => (
    <>
      <PageHeading title={pageInfo.title} description={pageInfo.description} />
      <div className="mb-5 flex items-start gap-3 border-l-2 border-brand-secondary bg-secondary/60 px-4 py-3 text-sm">
        <QrCode className="mt-0.5 size-4 shrink-0 text-brand-secondary" aria-hidden="true" />
        <p>QR recognition is a one-time checkpoint, not continuous tracking. Known demo codes identify Main Entrance, Library, Science Block B, or Admin Hall.</p>
      </div>
      {selectedLocation && selectedLocationId === startLocationId ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
          <p className="text-sm"><span className="font-medium">Starting point set:</span> {selectedLocation.name}</p>
          <Button size="sm" onClick={() => navigateTo("route-preferences")}>Plan from here <ArrowRight aria-hidden="true" /></Button>
        </div>
      ) : null}
      <QrLocationScanner onLocationFound={handleQrLocation} />
    </>
  );

  const renderHelp = () => (
    <>
      <PageHeading title={pageInfo.title} description={pageInfo.description} />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="divide-y divide-border border-y border-border">
          <HelpSection title="Search for a place" icon={Search}>
            Search by building name, room number, department, or facility. For example, “Science 204” opens the sample Seminar Room 204 listing.
          </HelpSection>
          <HelpSection title="Choose route preferences" icon={RouteIcon}>
            Shortest routes minimise distance. Step-free routes filter sample links marked stairs-only. Covered and quiet routes apply a 240 m preference cost to each non-matching link, then return the best available path.
          </HelpSection>
          <HelpSection title="Use indoor plans and QR checkpoints" icon={DoorOpen}>
            Floor plans show sample room markers, not your live indoor position. A recognised QR code sets a known starting point at the time you scan it.
          </HelpSection>
          <HelpSection title="Pathway closures" icon={ShieldCheck}>
            Use Pathway Status to mark a demo link closed. The route calculator excludes closed links and finds an alternative when one exists.
          </HelpSection>
        </div>
        <aside className="space-y-5 border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          <div>
            <p className="section-eyebrow">Project</p>
            <h2 className="mt-2 text-lg font-semibold">{CAMPUS_NAME}</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Context-aware campus wayfinding demonstration for students, visitors, and mobility-conscious journeys.</p>
          </div>
          <div className="border-t border-border pt-5">
            <h3 className="font-semibold">Demonstration limits</h3>
            <ul className="mt-3 space-y-2 text-sm leading-5 text-muted-foreground">
              <li>Sample locations and distances are fictional.</li>
              <li>No live GPS or indoor position tracking.</li>
              <li>Accessibility details are not verified on-site.</li>
              <li>Class schedule and closures are local demo data.</li>
            </ul>
          </div>
          <div className="border-t border-border pt-5">
            <h3 className="font-semibold">Campus support</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">For real route and accessibility information, contact your university’s campus services team.</p>
          </div>
        </aside>
      </div>
    </>
  );

  const renderNoRoute = () => (
    <NoRouteContent
      start={startLocation?.name ?? "Unknown starting point"}
      destination={destinationLocation?.name ?? "Unknown destination"}
      onPreferences={() => navigateTo("route-preferences")}
      onMap={() => navigateTo("map")}
    />
  );

  let pageBody: ReactNode;
  switch (activeView) {
    case "home":
      pageBody = renderHome();
      break;
    case "map":
      pageBody = renderMapView();
      break;
    case "search":
      pageBody = renderSearch(false);
      break;
    case "search-results":
      pageBody = renderSearch(true);
      break;
    case "location-details":
      pageBody = renderLocationDetails();
      break;
    case "start-point":
      pageBody = renderStartPoint();
      break;
    case "route-preferences":
      pageBody = renderRoutePreferences();
      break;
    case "route-display":
      pageBody = renderRoute(false);
      break;
    case "directions":
      pageBody = renderDirections();
      break;
    case "step-free":
      pageBody = renderStepFree();
      break;
    case "indoor":
      pageBody = renderIndoor();
      break;
    case "qr-location":
      pageBody = renderQr();
      break;
    case "closures":
      pageBody = renderClosures();
      break;
    case "schedule":
      pageBody = renderSchedule();
      break;
    case "no-route":
      pageBody = renderNoRoute();
      break;
    case "help":
      pageBody = renderHelp();
      break;
    default:
      pageBody = renderHome();
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="app-header">
        <div className="app-header-inner">
          <Button variant="ghost" className="brand-lockup" onClick={() => navigateTo("home")} aria-label="CampusNav home">
            <span className="brand-mark"><Compass aria-hidden="true" /></span>
            <span>Campus<span>Nav</span></span>
          </Button>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {MAIN_NAV.map((item) => {
              const Icon = item.icon;
              const activeGroup = item.id === activeView ||
                (item.id === "search" && ["search-results", "location-details"].includes(activeView)) ||
                (item.id === "map" && ["route-preferences", "route-display", "directions", "step-free", "start-point", "no-route", "closures", "qr-location"].includes(activeView));
              return (
                <Button key={item.id} variant="ghost" className={`nav-link ${activeGroup ? "nav-link-active" : ""}`} onClick={() => navigateTo(item.id)} aria-current={activeGroup ? "page" : undefined}>
                  <Icon className="lg:hidden" aria-hidden="true" />{item.label}
                </Button>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" className="profile-button" onClick={changeProfile} title="Change navigation profile">
              <span className="profile-avatar">{profileFirstName.slice(0, 1)}M</span>
              <span className="hidden min-w-0 text-left sm:block">
                <span className="block max-w-28 truncate text-xs font-semibold">{profileFirstName} Morgan</span>
                <span className="block text-[10px] text-muted-foreground">{profileName}</span>
              </span>
            </Button>
            <Button variant="outline" size="icon" className="lg:hidden" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"} title={mobileMenuOpen ? "Close menu" : "Open menu"}>
              {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
          </div>
        </div>
        {mobileMenuOpen ? (
          <nav className="grid gap-1 border-t border-border px-4 py-3 lg:hidden" aria-label="Mobile navigation">
            {MAIN_NAV.map((item) => {
              const Icon = item.icon;
              return <Button key={item.id} variant="ghost" className="justify-start" onClick={() => navigateTo(item.id)}><Icon aria-hidden="true" /> {item.label}</Button>;
            })}
            <Button variant="ghost" className="justify-start" onClick={() => navigateTo("closures")}><ShieldCheck aria-hidden="true" /> Pathway status</Button>
            <Button variant="ghost" className="justify-start" onClick={() => navigateTo("qr-location")}><QrCode aria-hidden="true" /> QR checkpoint</Button>
          </nav>
        ) : null}
      </header>

      {activeView === "home" ? pageBody : <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{pageBody}</main>}

      {activeView !== "home" ? (
        <footer className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-5 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <span>CampusNav · Illustrative sample campus</span>
          <div className="flex flex-wrap gap-4">
            <Button variant="link" className="h-auto p-0 text-xs text-muted-foreground" onClick={() => navigateTo("closures")}>Pathway status</Button>
            <Button variant="link" className="h-auto p-0 text-xs text-muted-foreground" onClick={() => navigateTo("qr-location")}>QR checkpoint</Button>
            <Button variant="link" className="h-auto p-0 text-xs text-muted-foreground" onClick={() => navigateTo("help")}>Help</Button>
          </div>
        </footer>
      ) : null}
    </div>
  );
}

function QuickAccess({
  icon: Icon,
  title,
  detail,
  onClick,
}: {
  icon: typeof Map;
  title: string;
  detail: string;
  onClick: () => void;
}) {
  return (
    <Button variant="outline" className="quick-access" onClick={onClick}>
      <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-secondary text-secondary-foreground"><Icon aria-hidden="true" /></span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block font-semibold text-foreground">{title}</span>
        <span className="mt-0.5 block whitespace-normal text-xs font-normal text-muted-foreground">{detail}</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-brand-secondary" aria-hidden="true" />
    </Button>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium text-foreground">{value}</p>
    </div>
  );
}

function EndpointPicker({ label, location, onClick }: { label: string; location: CampusLocation | null; onClick: () => void }) {
  return (
    <Button variant="outline" className="endpoint-picker" onClick={onClick}>
      <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-secondary text-secondary-foreground"><MapPin aria-hidden="true" /></span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-xs font-semibold uppercase text-muted-foreground">{label}</span>
        <span className="mt-1 block truncate font-semibold text-foreground">{location?.name ?? "Choose a location"}</span>
        <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">{location?.building ?? "Select from sample locations"}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Button>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 first:pl-0 last:pr-0">
      <p className="text-[10px] font-semibold uppercase text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

function EmptySelection({ onBack }: { onBack: () => void }) {
  return (
    <div className="grid min-h-80 place-items-center border border-dashed border-border px-6 text-center">
      <div>
        <MapPin className="mx-auto size-7 text-muted-foreground" aria-hidden="true" />
        <h1 className="mt-3 text-xl font-semibold">Choose a location first</h1>
        <p className="mt-1 text-sm text-muted-foreground">Return to the directory to select a sample location.</p>
        <Button className="mt-5" onClick={onBack}>Browse locations</Button>
      </div>
    </div>
  );
}

function NoRouteContent({
  start,
  destination,
  onPreferences,
  onMap,
}: {
  start: string;
  destination: string;
  onPreferences: () => void;
  onMap: () => void;
}) {
  return (
    <div className="max-w-3xl border-y border-border py-10">
      <span className="grid size-12 place-items-center rounded-sm bg-muted text-status-warning"><CircleAlert aria-hidden="true" /></span>
      <h1 className="mt-5 text-2xl font-semibold">No route is available</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
        CampusNav could not calculate a sample route from <span className="font-medium text-foreground">{start}</span> to <span className="font-medium text-foreground">{destination}</span>. The two selections may be the same, or the chosen preference and closed pathways leave no connected path.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button onClick={onPreferences}><RouteIcon aria-hidden="true" /> Change route options</Button>
        <Button variant="outline" onClick={onMap}><Map aria-hidden="true" /> Choose another location</Button>
      </div>
    </div>
  );
}

function HelpSection({ title, icon: Icon, children }: { title: string; icon: typeof Search; children: ReactNode }) {
  return (
    <section className="flex gap-4 py-5">
      <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-secondary text-secondary-foreground"><Icon aria-hidden="true" /></span>
      <div>
        <h2 className="font-semibold text-foreground">{title}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{children}</p>
      </div>
    </section>
  );
}