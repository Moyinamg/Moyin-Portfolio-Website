export const rooms = [
  "Central hall",
  "Luxury gallery",
  "Nature reserve",
  "Grand gifts",
  "Made in Nigeria",
  "AMG showroom",
  "Delivery studio",
] as const;
// Name, room, reveal cue, personal detail, finish options
export const gifts = {
  bear: ["Teddy Bear", 1, "Send a hug", "Ribbon", ["Coral", "Lagoon", "Gold"]],
  crown: [
    "Crown",
    1,
    "Crown the moment",
    "Jewel",
    ["Ruby", "Emerald", "Sapphire"],
  ],
  butterfly: [
    "Golden Butterfly",
    2,
    "Let it fly",
    "Wing tips",
    ["Amber", "Lagoon", "Coral"],
  ],
  flowers: [
    "Flowers",
    1,
    "Unwrap the bouquet",
    "Roses",
    ["Blush", "Ivory", "Coral"],
  ],
  lion: ["Lion", 2, "Meet the king", "Mane", ["Chestnut", "Honey", "Espresso"]],
  island: [
    "Private Island",
    3,
    "Fly over the lagoon",
    "Parasols",
    ["Ivory", "Coral", "Lagoon"],
  ],
  necklace: [
    "Diamond Necklace",
    1,
    "Open the case",
    "Pendant",
    ["Diamond", "Emerald", "Ruby"],
  ],
  peacock: [
    "Peacock",
    2,
    "Unfurl the feathers",
    "Plumage",
    ["Jade", "Sapphire", "Lagoon"],
  ],
  house: [
    "Dream House",
    3,
    "Tour the villa",
    "Facade",
    ["Travertine", "Slate", "Ivory"],
  ],
  horse: [
    "White Horse",
    2,
    "Ride at dusk",
    "Saddle",
    ["Chestnut", "Espresso", "Coral"],
  ],
  amg: [
    "Mercedes-AMG GT 63 PRO",
    5,
    "Start the drive",
    "Exterior",
    ["Obsidian", "Pearl", "Racing red", "Lagoon", "Silver"],
  ],
  fireworks: [
    "Fireworks",
    3,
    "Light the sky",
    "Finale",
    ["Gold", "Coral", "Lagoon"],
  ],
  earth: [
    "The World",
    3,
    "Turn the globe",
    "Orbit",
    ["Gold", "Pearl", "Coral"],
  ],
  jet: ["Private Jet", 3, "Take off", "Livery", ["Navy", "Coral", "Jade"]],
  fish: ["Aquarium", 2, "Feed the fish", "School", ["Gold", "Coral", "Lagoon"]],
  garden: [
    "Flower Garden",
    2,
    "Watch it bloom",
    "Petals",
    ["Blush", "Coral", "Ivory"],
  ],
  garri: [
    "Garri",
    4,
    "Serve it chilled",
    "Serve with",
    ["Groundnuts", "Cold water", "Both"],
  ],
  broom: ["Broom", 4, "Sweep the floor", "Binding", ["Navy", "Coral", "Jade"]],
  keke: [
    "Keke Napep",
    4,
    "Catch a ride",
    "Body",
    ["Lagos yellow", "Jade", "Coral"],
  ],
  goat: ["Goat", 4, "Call the goat", "Coat", ["Ivory", "Chestnut", "Espresso"]],
  bag: [
    "Ghana Must Go",
    4,
    "Unzip the surprise",
    "Check",
    ["Racing red", "Navy", "Jade"],
  ],
  drum: [
    "Talking Drum",
    4,
    "Play the rhythm",
    "Lacing",
    ["Honey", "Ivory", "Coral"],
  ],
  can: [
    "Jerry Can",
    4,
    "Take the spotlight",
    "Finish",
    ["Lagos yellow", "Jade", "Racing red"],
  ],
  generator: [
    "Generator",
    4,
    "Bring back the lights",
    "Tank",
    ["Racing red", "Navy", "Gold"],
  ],
  fan: ["Hand Fan", 4, "Catch the breeze", "Silk", ["Jade", "Coral", "Ivory"]],
  slippers: [
    "Bathroom Slippers",
    4,
    "Step out in style",
    "Straps",
    ["Lagoon", "Coral", "Gold"],
  ],
} as const;
export type Kind = keyof typeof gifts;
export const kinds = Object.keys(gifts).filter((k) => k !== "bag") as Kind[];
export const shows = ["Golden hour", "Moonlight", "Confetti"] as const;
export type Parcel = {
  id: string;
  kind: Kind;
  finish: string;
  show: (typeof shows)[number];
  sender: string;
  anonymous: boolean;
  message: string;
  plate: string;
  rims: string;
  interior: string;
  name: string;
  ownerName?: string;
};
export type Received = Parcel & {
  created: string;
  opened: boolean;
  favorite: boolean;
  archived: boolean;
};
