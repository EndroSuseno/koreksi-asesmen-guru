import { Room } from "../types";

export const SAMPLE_ROOMS: Room[] = [
  {
    id: "sample-office",
    name: "Chaotic Creative Office",
    roomType: "Home Office",
    imageUrl: "https://images.unsplash.com/photo-1508873696983-2df519f0397e?auto=format&fit=crop&q=80&w=600",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    analysis: {
      organizationScore: 4,
      cleanlinessStatus: "Moderately Messy",
      detectedItems: [
        "tangled computer cables",
        "stacks of loose documents",
        "multiple half-empty coffee cups",
        "overflowing wastebasket",
        "scattered sticky notes on monitor",
        "unorganized desk drawers"
      ],
      mainIssues: [
        {
          title: "Surface Congestion",
          description: "Over 70% of the desktop workspace is occupied by unfiled paperwork, electronics accessories, and miscellaneous cups, reducing productive area."
        },
        {
          title: "Tangled Cable Forest",
          description: "Cables under and behind the desk are knotted together, creating a visual eyesore, collecting massive dust, and posing a potential trip hazard."
        },
        {
          title: "Lack of Category Boundaries",
          description: "No dedicated sorting exists. Professional records, personal items, and scrap materials are completely commingled on open shelving."
        }
      ],
      actionPlan: [
        {
          id: 1,
          task: "Clear and wash all drinkware and recycle the wastebasket contents.",
          duration: "10 mins",
          priority: "High",
          completed: false
        },
        {
          id: 2,
          task: "Gather all loose documents into a single stack for a simple 'keep, file, shred' sorting run.",
          duration: "25 mins",
          priority: "High",
          completed: false
        },
        {
          id: 3,
          task: "Use zip ties or cord sleeves to group computer, monitor, and charger cables under the desk.",
          duration: "15 mins",
          priority: "Medium",
          completed: false
        },
        {
          id: 4,
          task: "Assign drawer tray dividers specifically for office supplies, separating them from personal tech gear.",
          duration: "20 mins",
          priority: "Low",
          completed: false
        }
      ],
      storageSuggestions: [
        {
          item: "Mesh Cable Management Tray",
          purpose: "Suspends power strips and cables off the floor beneath the desk surface.",
          placement: "Mounted to the back underside of the wooden desk."
        },
        {
          item: "Desktop Letter Trays (Set of 3)",
          purpose: "Creates immediate visual categories for 'Incoming', 'Action Required', and 'To File'.",
          placement: "Right corner of the main desktop surface."
        },
        {
          item: "Opaque Drawer Divider Trays",
          purpose: "Keeps small items like paperclips, thumb-drives, and sticky notes from rolling around.",
          placement: "Inside the primary desk drawer."
        }
      ],
      zenVibe: "Your creative energy is clearly flowing here, but the physical space is telling a story of visual overwhelm! Stacks of papers in your direct eye line are micro-distractions. By reclaiming your desktop surfaces, you will immediately feel a sense of clarity and mental room to breathe. The bones of a beautiful workspace are here—let's let them shine!"
    },
    chatHistory: [
      {
        id: "chat-1",
        role: "model",
        text: "Welcome to your Creative Office! I'm Zen Coach, your organizing companion. I can see some surface clutter and a cable layout that is sapping your focus. Where would you like to start organizing today?",
        createdAt: new Date().toISOString()
      }
    ]
  },
  {
    id: "sample-closet",
    name: "The Overflowing Wardrobe",
    roomType: "Closet",
    imageUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=600",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    analysis: {
      organizationScore: 3,
      cleanlinessStatus: "Highly Cluttered",
      detectedItems: [
        "wire hangers mixed with plastic hangers",
        "shoes piled in a jumble on the floor",
        "folded sweaters slipping off top shelves",
        "clothes hanging in no clear order",
        "unmatched laundry on hangers"
      ],
      mainIssues: [
        {
          title: "Shoe Jumble Floor Avalanche",
          description: "Shoes are thrown on the floor in a loose heap, making it impossible to find pairs quickly and taking up critical standing space."
        },
        {
          title: "Top-Shelf Slippage",
          description: "Sweaters and heavy jeans are folded in tall, unsupported stacks on the top shelf, causing them to lean and spill over when accessed."
        },
        {
          title: "Hanger Anarchy",
          description: "A mixture of mismatched wire, plastic, and velvet hangers causes garments to sit at uneven heights, look messy, and snag easily."
        }
      ],
      actionPlan: [
        {
          id: 1,
          task: "Empty the floor entirely, group shoes into matching pairs, and discard any worn-out items.",
          duration: "20 mins",
          priority: "High",
          completed: false
        },
        {
          id: 2,
          task: "Remove all empty hangers, and group remaining hanging clothes by category (e.g. Shirts, Pants, Dresses).",
          duration: "30 mins",
          priority: "Medium",
          completed: false
        },
        {
          id: 3,
          task: "Re-fold sweaters and jeans on the top shelf into maximum stacks of 3 items, or file-fold them vertically.",
          duration: "15 mins",
          priority: "Medium",
          completed: false
        },
        {
          id: 4,
          task: "Introduce rigid shelf dividers to prevent sweater stacks from leaning or falling over.",
          duration: "10 mins",
          priority: "Low",
          completed: false
        }
      ],
      storageSuggestions: [
        {
          item: "Stackable Wooden Shoe Racks",
          purpose: "Elevates shoe collection vertically and groups them neatly in pairs for visual visibility.",
          placement: "Lined along the floor of the closet."
        },
        {
          item: "Clear Acrylic Shelf Dividers",
          purpose: "Creates rigid, invisible boundaries so stacked clothing stays perfectly vertical without sliding.",
          placement: "Inserted onto the wooden top shelving, spaced 12 inches apart."
        },
        {
          item: "Unified Velvet Hangers (30-Pack)",
          purpose: "Provides a non-slip grip, creates uniform clothing heights, and instantly saves 30% closet bar space.",
          placement: "Hanging from the main closet clothes rail."
        }
      ],
      zenVibe: "A wardrobe should feel like a boutique of things that make you feel amazing. Right now, opening this closet door is starting your day with a tiny sigh of stress. Getting shoes off the floor and into clean vertical racks will instantly change the feeling when you step up to dress. Let's build a space that honors your style!"
    },
    chatHistory: [
      {
        id: "chat-1",
        role: "model",
        text: "Greetings! I'm Zen Coach. Your closet is full of treasures, but they're currently fighting for room to breathe. Let's turn this wardrobe into a calm, neat, easily selectable personal dressing space. What part of the closet would you like to sort first?",
        createdAt: new Date().toISOString()
      }
    ]
  }
];
