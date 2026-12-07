export type RouteMode = "shortest" | "stepfree" | "covered" | "quiet";

export interface CampusLocation {
  id: string;
  name: string;
  building: string;
  floor: string | null;
  category: string;
  description: string;
  coordinates: [number, number];
  searchTerms: string[];
  sampleAccess: string | null;
}

export interface CampusPathway {
  id: string;
  from: string;
  to: string;
  name: string;
  distanceMeters: number;
  isOpen: boolean;
  isStepFree: boolean;
  isCovered: boolean;
  isQuiet: boolean;
  instruction: string;
}

export interface CampusFloorRoom {
  id: string;
  name: string;
  category: string;
  x: number;
  y: number;
}

export interface CampusFloor {
  label: string;
  rooms: CampusFloorRoom[];
}

export interface CampusBuildingPlan {
  id: string;
  name: string;
  floors: CampusFloor[];
  connections: CampusIndoorConnection[];
}

export interface CampusIndoorConnection {
  fromRoomId: string;
  toRoomId: string;
  distanceMeters: number;
  connector: "corridor" | "lift" | "stairs";
  isStepFree: boolean;
}

export const CAMPUS_NAME = "Northbridge University";

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  {
    id: "main-entrance",
    name: "Main Entrance",
    building: "West Campus Gate",
    floor: null,
    category: "Entrance",
    description: "The primary arrival point for the illustrative Northbridge campus.",
    coordinates: [37.42205, -122.08512],
    searchTerms: ["gate", "west gate", "entrance", "start"],
    sampleAccess: "A sample step-free approach is included in this demo graph.",
  },
  {
    id: "north-quad",
    name: "North Quad",
    building: "Outdoor pathway",
    floor: null,
    category: "Pathway",
    description: "An open campus square connecting the entrance to central buildings.",
    coordinates: [37.42272, -122.08466],
    searchTerms: ["quad", "courtyard", "plaza"],
    sampleAccess: null,
  },
  {
    id: "main-library",
    name: "Main Library",
    building: "Library Building",
    floor: "Ground floor",
    category: "Library",
    description: "Study areas, lending desk, and quiet reading rooms.",
    coordinates: [37.42311, -122.08538],
    searchTerms: ["library", "study", "books", "reading"],
    sampleAccess: "Demo data lists a level entrance; on-site conditions are not verified.",
  },
  {
    id: "covered-arcade",
    name: "Covered Arcade",
    building: "Central Walkway",
    floor: null,
    category: "Pathway",
    description: "A sheltered connector beside the library and student hub.",
    coordinates: [37.42247, -122.08573],
    searchTerms: ["arcade", "covered walk", "shelter"],
    sampleAccess: "The sample graph marks this connector step-free; this is not a site survey.",
  },
  {
    id: "admin-office",
    name: "Administration Office",
    building: "Admin Hall",
    floor: "Room 102",
    category: "Office",
    description: "A sample destination for admissions, records, and general enquiries.",
    coordinates: [37.42336, -122.08442],
    searchTerms: ["admin", "registrar", "admissions", "office", "room 102"],
    sampleAccess: "An accessible entrance is shown in the demo data, not verified on-site.",
  },
  {
    id: "accessible-entrance",
    name: "Accessible Entrance",
    building: "Admin Hall approach",
    floor: null,
    category: "Entrance",
    description: "A sample entrance node used to demonstrate step-free route planning.",
    coordinates: [37.42309, -122.08389],
    searchTerms: ["wheelchair entrance", "step-free gate", "ramp"],
    sampleAccess: "Illustrative accessible-entrance data only; conditions are not verified.",
  },
  {
    id: "student-hub",
    name: "Student Hub",
    building: "Student Hub",
    floor: "Ground floor",
    category: "Student services",
    description: "A sample campus centre for student support and shared services.",
    coordinates: [37.42281, -122.08373],
    searchTerms: ["hub", "student support", "services"],
    sampleAccess: "The sample plan shows a level entrance; this is not verified information.",
  },
  {
    id: "cafeteria",
    name: "Student Cafeteria",
    building: "Student Hub",
    floor: "Ground floor",
    category: "Food & drink",
    description: "A sample dining space on the ground floor of the Student Hub.",
    coordinates: [37.42297, -122.08349],
    searchTerms: ["cafe", "café", "food", "dining", "lunch"],
    sampleAccess: null,
  },
  {
    id: "science-block",
    name: "Science Block B",
    building: "Science Block B",
    floor: "Ground floor",
    category: "Academic building",
    description: "A sample teaching building with laboratories and computing rooms.",
    coordinates: [37.42306, -122.08293],
    searchTerms: ["science", "science block", "sci-b", "lab building"],
    sampleAccess: "A lift appears on the sample floor plan; its availability is not live or verified.",
  },
  {
    id: "lecture-hall",
    name: "Lecture Hall A",
    building: "Lecture Centre",
    floor: "Ground floor",
    category: "Lecture hall",
    description: "A sample teaching venue near the eastern campus walk.",
    coordinates: [37.42227, -122.08267],
    searchTerms: ["lecture", "hall a", "classroom", "class"],
    sampleAccess: "The sample graph marks a step-free approach; this is not a verified route.",
  },
  {
    id: "engineering-lab",
    name: "Engineering Lab 210",
    building: "Engineering Workshop",
    floor: "Floor 2",
    category: "Laboratory",
    description: "A sample second-floor engineering laboratory.",
    coordinates: [37.42337, -122.08296],
    searchTerms: ["engineering", "lab", "laboratory", "210"],
    sampleAccess: "The route data is illustrative and does not confirm lift or entrance status.",
  },
  {
    id: "computer-science",
    name: "Computer Science Department",
    building: "Science Block B",
    floor: "Floor 2",
    category: "Department",
    description: "A sample department directory entry in Science Block B.",
    coordinates: [37.42329, -122.08277],
    searchTerms: ["computer science", "cs", "department", "software engineering"],
    sampleAccess: "The sample floor plan includes a lift; accessibility has not been verified.",
  },
  {
    id: "seminar-204",
    name: "Seminar Room 204",
    building: "Science Block B",
    floor: "Floor 2",
    category: "Classroom",
    description: "A sample classroom reached by an internal stairway in this demo graph.",
    coordinates: [37.42349, -122.08276],
    searchTerms: ["204", "room 204", "science 204", "seminar"],
    sampleAccess: "Demo graph marks the final connection as stairs-only; no step-free route is modelled.",
  },
  {
    id: "student-services",
    name: "Student Services Desk",
    building: "Admin Hall",
    floor: "Room 104",
    category: "Student services",
    description: "A sample help point for student support and campus information.",
    coordinates: [37.42354, -122.08427],
    searchTerms: ["support", "help desk", "student services", "room 104"],
    sampleAccess: "A level approach is included in the demo data, not verified on-site.",
  },
  {
    id: "campus-garden",
    name: "Campus Garden",
    building: "Outdoor space",
    floor: null,
    category: "Outdoor space",
    description: "A sample quiet outdoor area beside the library and lecture walk.",
    coordinates: [37.42346, -122.08563],
    searchTerms: ["garden", "green space", "outdoors", "quiet"],
    sampleAccess: null,
  },
];

export const CAMPUS_PATHWAYS: CampusPathway[] = [
  {
    id: "main-quad-path",
    from: "main-entrance",
    to: "north-quad",
    name: "Main Quad Path",
    distanceMeters: 150,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: true,
    instruction: "Continue along the main walk to North Quad.",
  },
  {
    id: "main-library-route",
    from: "main-entrance",
    to: "main-library",
    name: "West Library Walk",
    distanceMeters: 125,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: true,
    instruction: "Follow the west walk to the Library entrance.",
  },
  {
    id: "main-arcade-link",
    from: "main-entrance",
    to: "covered-arcade",
    name: "Entrance Arcade",
    distanceMeters: 85,
    isOpen: true,
    isStepFree: true,
    isCovered: true,
    isQuiet: true,
    instruction: "Enter the covered arcade from the west gate.",
  },
  {
    id: "arcade-library-link",
    from: "covered-arcade",
    to: "main-library",
    name: "Library Arcade",
    distanceMeters: 105,
    isOpen: true,
    isStepFree: true,
    isCovered: true,
    isQuiet: true,
    instruction: "Continue under the arcade to the Library entrance.",
  },
  {
    id: "quad-library-walk",
    from: "north-quad",
    to: "main-library",
    name: "Quad to Library Walk",
    distanceMeters: 105,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: true,
    instruction: "Cross North Quad toward the Library.",
  },
  {
    id: "quad-admin-walk",
    from: "north-quad",
    to: "admin-office",
    name: "Administration Walk",
    distanceMeters: 175,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: true,
    instruction: "Follow the north path to Admin Hall.",
  },
  {
    id: "accessible-entry-link",
    from: "main-entrance",
    to: "accessible-entrance",
    name: "Accessible Entrance Approach",
    distanceMeters: 95,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: true,
    instruction: "Follow the marked sample approach to the accessible entrance.",
  },
  {
    id: "accessible-admin-link",
    from: "accessible-entrance",
    to: "admin-office",
    name: "Admin Hall Entry Walk",
    distanceMeters: 55,
    isOpen: true,
    isStepFree: true,
    isCovered: true,
    isQuiet: true,
    instruction: "Enter Admin Hall from the sample accessible entrance.",
  },
  {
    id: "quad-hub-walk",
    from: "north-quad",
    to: "student-hub",
    name: "Student Hub Walk",
    distanceMeters: 115,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: false,
    instruction: "Continue through the central student plaza toward Student Hub.",
  },
  {
    id: "hub-cafeteria-link",
    from: "student-hub",
    to: "cafeteria",
    name: "Hub Dining Corridor",
    distanceMeters: 35,
    isOpen: true,
    isStepFree: true,
    isCovered: true,
    isQuiet: false,
    instruction: "Enter the covered dining corridor to reach the Cafeteria.",
  },
  {
    id: "hub-science-link",
    from: "student-hub",
    to: "science-block",
    name: "Student Hub Connector",
    distanceMeters: 180,
    isOpen: true,
    isStepFree: true,
    isCovered: true,
    isQuiet: false,
    instruction: "Take the covered connector toward Science Block B.",
  },
  {
    id: "library-science-walk",
    from: "main-library",
    to: "science-block",
    name: "Library Science Walk",
    distanceMeters: 225,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: true,
    instruction: "Follow the east path from the Library to Science Block B.",
  },
  {
    id: "quad-science-cut",
    from: "north-quad",
    to: "science-block",
    name: "Central Plaza Cut-through",
    distanceMeters: 80,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: false,
    instruction: "Cross the busy central plaza toward Science Block B.",
  },
  {
    id: "quad-lecture-walk",
    from: "north-quad",
    to: "lecture-hall",
    name: "East Lecture Walk",
    distanceMeters: 150,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: true,
    instruction: "Continue east from North Quad to Lecture Hall A.",
  },
  {
    id: "science-lecture-link",
    from: "science-block",
    to: "lecture-hall",
    name: "Lecture Centre Connector",
    distanceMeters: 95,
    isOpen: true,
    isStepFree: true,
    isCovered: true,
    isQuiet: true,
    instruction: "Use the covered connector to reach Lecture Hall A.",
  },
  {
    id: "science-engineering-link",
    from: "science-block",
    to: "engineering-lab",
    name: "Engineering Connector",
    distanceMeters: 120,
    isOpen: true,
    isStepFree: true,
    isCovered: true,
    isQuiet: false,
    instruction: "Follow the covered east connector to Engineering Workshop.",
  },
  {
    id: "science-computing-link",
    from: "science-block",
    to: "computer-science",
    name: "Science Block Corridor",
    distanceMeters: 30,
    isOpen: true,
    isStepFree: true,
    isCovered: true,
    isQuiet: true,
    instruction: "Enter the Science Block corridor for the Computer Science Department.",
  },
  {
    id: "science-seminar-stairs",
    from: "computer-science",
    to: "seminar-204",
    name: "East Staircase to Room 204",
    distanceMeters: 65,
    isOpen: true,
    isStepFree: false,
    isCovered: true,
    isQuiet: true,
    instruction: "Use the internal staircase to reach Seminar Room 204 on Floor 2.",
  },
  {
    id: "admin-services-link",
    from: "admin-office",
    to: "student-services",
    name: "Admin Hall Corridor",
    distanceMeters: 45,
    isOpen: true,
    isStepFree: true,
    isCovered: true,
    isQuiet: true,
    instruction: "Continue through Admin Hall to the Student Services Desk.",
  },
  {
    id: "library-garden-walk",
    from: "main-library",
    to: "campus-garden",
    name: "Library Garden Walk",
    distanceMeters: 70,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: true,
    instruction: "Follow the quiet path beside the Library to Campus Garden.",
  },
  {
    id: "garden-lecture-walk",
    from: "campus-garden",
    to: "lecture-hall",
    name: "Garden East Walk",
    distanceMeters: 125,
    isOpen: true,
    isStepFree: true,
    isCovered: false,
    isQuiet: true,
    instruction: "Continue along the garden path toward Lecture Hall A.",
  },
];

export const CAMPUS_BUILDING_PLANS: CampusBuildingPlan[] = [
  {
    id: "science-block",
    name: "Science Block B",
    floors: [
      {
        label: "Ground floor",
        rooms: [
          { id: "science-entry", name: "Main entrance", category: "Entrance", x: 14, y: 58 },
          { id: "science-lobby", name: "Lobby", category: "Shared space", x: 36, y: 58 },
          { id: "science-lift", name: "Lift", category: "Lift", x: 58, y: 34 },
          { id: "science-lab-1", name: "Lab 108", category: "Laboratory", x: 78, y: 36 },
          { id: "science-help", name: "Help desk", category: "Service", x: 78, y: 72 },
        ],
      },
      {
        label: "Floor 2",
        rooms: [
          { id: "cs-department", name: "Computer Science", category: "Department", x: 20, y: 35 },
          { id: "cs-301", name: "CS 301", category: "Classroom", x: 48, y: 35 },
          { id: "seminar-204", name: "Seminar 204", category: "Classroom", x: 78, y: 35 },
          { id: "science-lift-2", name: "Lift", category: "Lift", x: 20, y: 71 },
          { id: "study-room", name: "Study room", category: "Study space", x: 55, y: 71 },
        ],
      },
    ],
    connections: [
      { fromRoomId: "science-entry", toRoomId: "science-lobby", distanceMeters: 25, connector: "corridor", isStepFree: true },
      { fromRoomId: "science-lobby", toRoomId: "science-lift", distanceMeters: 28, connector: "corridor", isStepFree: true },
      { fromRoomId: "science-lift", toRoomId: "science-lab-1", distanceMeters: 25, connector: "corridor", isStepFree: true },
      { fromRoomId: "science-lobby", toRoomId: "science-help", distanceMeters: 38, connector: "corridor", isStepFree: true },
      { fromRoomId: "science-lift-2", toRoomId: "cs-department", distanceMeters: 30, connector: "corridor", isStepFree: true },
      { fromRoomId: "science-lift-2", toRoomId: "study-room", distanceMeters: 35, connector: "corridor", isStepFree: true },
      { fromRoomId: "cs-department", toRoomId: "cs-301", distanceMeters: 30, connector: "corridor", isStepFree: true },
      { fromRoomId: "study-room", toRoomId: "cs-301", distanceMeters: 24, connector: "corridor", isStepFree: true },
      { fromRoomId: "cs-301", toRoomId: "seminar-204", distanceMeters: 22, connector: "corridor", isStepFree: true },
      { fromRoomId: "science-lift", toRoomId: "science-lift-2", distanceMeters: 42, connector: "lift", isStepFree: true },
    ],
  },
  {
    id: "admin-office",
    name: "Admin Hall",
    floors: [
      {
        label: "Ground floor",
        rooms: [
          { id: "admin-entry", name: "Main entrance", category: "Entrance", x: 14, y: 58 },
          { id: "admin-102", name: "Office 102", category: "Office", x: 38, y: 36 },
          { id: "admin-lobby", name: "Reception", category: "Service", x: 46, y: 66 },
          { id: "admin-104", name: "Student Services 104", category: "Service", x: 77, y: 36 },
          { id: "admin-lift", name: "Lift", category: "Lift", x: 77, y: 70 },
        ],
      },
      {
        label: "Floor 2",
        rooms: [
          { id: "admin-meeting", name: "Meeting room", category: "Office", x: 21, y: 36 },
          { id: "admin-records", name: "Records office", category: "Office", x: 50, y: 36 },
          { id: "admin-lift-2", name: "Lift", category: "Lift", x: 78, y: 36 },
        ],
      },
    ],
    connections: [
      { fromRoomId: "admin-entry", toRoomId: "admin-lobby", distanceMeters: 25, connector: "corridor", isStepFree: true },
      { fromRoomId: "admin-lobby", toRoomId: "admin-102", distanceMeters: 30, connector: "corridor", isStepFree: true },
      { fromRoomId: "admin-lobby", toRoomId: "admin-104", distanceMeters: 42, connector: "corridor", isStepFree: true },
      { fromRoomId: "admin-lobby", toRoomId: "admin-lift", distanceMeters: 24, connector: "corridor", isStepFree: true },
      { fromRoomId: "admin-lift-2", toRoomId: "admin-meeting", distanceMeters: 30, connector: "corridor", isStepFree: true },
      { fromRoomId: "admin-lift-2", toRoomId: "admin-records", distanceMeters: 34, connector: "corridor", isStepFree: true },
      { fromRoomId: "admin-meeting", toRoomId: "admin-records", distanceMeters: 25, connector: "corridor", isStepFree: true },
      { fromRoomId: "admin-lift", toRoomId: "admin-lift-2", distanceMeters: 40, connector: "lift", isStepFree: true },
    ],
  },
];

export const SAMPLE_SCHEDULE = [
  {
    time: "10:00–11:00",
    course: "CS 301 · Software Engineering",
    locationId: "seminar-204",
    note: "Science Block B · Room 204",
  },
  {
    time: "12:15–13:15",
    course: "HCI Laboratory",
    locationId: "engineering-lab",
    note: "Engineering Workshop · Floor 2",
  },
  {
    time: "14:30–15:30",
    course: "Systems Design",
    locationId: "lecture-hall",
    note: "Lecture Hall A",
  },
];

export const LOCATION_FACILITIES: Record<string, string[]> = {
  "main-entrance": ["Campus information board", "Drop-off point"],
  "north-quad": ["Seating", "Wayfinding signs"],
  "main-library": ["Study desks", "Lending desk", "Quiet reading room", "Printing"],
  "covered-arcade": ["Sheltered walkway", "Seating"],
  "admin-office": ["Admissions enquiries", "Records", "Reception"],
  "accessible-entrance": ["Level approach (sample data)", "Automatic door (sample data)"],
  "student-hub": ["Student support", "Lockers", "Common room"],
  cafeteria: ["Hot food", "Drinking water", "Seating"],
  "science-block": ["Laboratories", "Computer rooms", "Lift (sample floor plan)"],
  "lecture-hall": ["Tiered seating", "Projector", "Hearing loop (sample data)"],
  "engineering-lab": ["Workbenches", "Safety station"],
  "computer-science": ["Department office", "Staff rooms", "Notice board"],
  "seminar-204": ["Seminar seating", "Whiteboard"],
  "student-services": ["Help desk", "ID cards", "Campus information"],
  "campus-garden": ["Benches", "Quiet green space"],
};

export const SAMPLE_QR_CODES: Record<string, string> = {
  "CAMPUSNAV:main-entrance": "main-entrance",
  "CAMPUSNAV:library": "main-library",
  "CAMPUSNAV:science-block": "science-block",
  "CAMPUSNAV:admin-hall": "admin-office",
};