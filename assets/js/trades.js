/*
 * Trade presets: sample copy for the free-preview page and the outreach
 * builder. Everything here is placeholder copy for a MOCK-UP; the real site
 * is rewritten with each client's actual details, services and reviews.
 *
 * Add a trade: copy a block, give it a new key, and add the key to
 * JMI_TRADE_ORDER. {city} is replaced with the prospect's city.
 * Icon names come from /assets/icons.svg.
 */
(function () {
  "use strict";

  window.JMI_TRADES = {
    plumbing: {
      label: "Plumbing", noun: "plumber", accent: "#0369a1", icon: "droplet",
      headline: "Fast, reliable plumbing in {city}.",
      sub: "Leaks, clogs, water heaters and emergencies, fixed right the first time at a fair price.",
      chips: ["Same-day appointments", "Upfront pricing", "Clean, respectful crews"],
      services: [
        ["droplet", "Leak Detection & Repair", "Find and fix hidden leaks before they damage your home."],
        ["tool", "Drain Cleaning", "Clogged sinks, tubs and main lines cleared fast."],
        ["flame", "Water Heaters", "Repair and replacement for tank and tankless systems."],
        ["home", "Repiping & Remodels", "New lines and fixtures for kitchens, baths and additions."],
        ["alert", "Emergency Service", "Burst pipe or sewage backup? Call and we'll get to you quickly."],
        ["search", "Inspections & Maintenance", "Catch small problems early and skip the big repair bill."]
      ],
      faqs: [
        ["Do you offer emergency plumbing service?", "Yes. Call any time. We prioritize active leaks, backups and no-water situations."],
        ["How much will my repair cost?", "You'll get a clear, upfront quote before any work begins, so there are no surprises."],
        ["Do you handle both homes and businesses?", "We take residential and light commercial jobs in {city} and nearby communities."]
      ]
    },

    hvac: {
      label: "Heating & Air (HVAC)", noun: "heating and air company", accent: "#c2410c", icon: "thermometer",
      headline: "Stay comfortable all year in {city}.",
      sub: "Air conditioning and heating repair, installation and tune-ups from a team that shows up on time.",
      chips: ["Same-day repair", "Honest recommendations", "Free replacement estimates"],
      services: [
        ["snowflake", "AC Repair", "Fast diagnosis and repair when the heat is on."],
        ["flame", "Heating Repair", "Furnace and heat pump repair to keep you warm."],
        ["home", "System Replacement", "Right-sized new systems with clear, upfront pricing."],
        ["wind", "Duct & Airflow", "Cleaning, sealing and balancing for better airflow."],
        ["calendar", "Seasonal Tune-Ups", "Preventive maintenance that helps your system last longer."],
        ["thermometer", "Indoor Air Quality", "Filtration and humidity control for healthier air."]
      ],
      faqs: [
        ["Do you offer same-day AC repair?", "Whenever we can. Call early and we'll do our best to get a technician out the same day."],
        ["Should I repair or replace my system?", "We'll explain your options honestly, including cost, so you can make the right call for your home."],
        ["Do you offer maintenance plans?", "Yes. Regular tune-ups help prevent breakdowns and keep your system efficient."]
      ]
    },

    roofing: {
      label: "Roofing", noun: "roofer", accent: "#b91c1c", icon: "home",
      headline: "Roofing you can trust in {city}.",
      sub: "Repairs and full replacements, done right, with clear communication from the first quote to the final cleanup.",
      chips: ["Free inspections", "Clear written estimates", "Careful cleanup"],
      services: [
        ["home", "Roof Replacement", "Complete tear-off and replacement built to last."],
        ["tool", "Roof Repair", "Leaks, missing shingles and flashing fixed properly."],
        ["alert", "Storm Damage Repair", "Fast, careful repairs after wind, hail and falling debris."],
        ["search", "Roof Inspections", "A thorough look at your roof's condition before small issues grow."],
        ["layers", "Shingle, Metal & Flat", "Options to match your home, budget and climate."],
        ["droplet", "Gutters & Drainage", "Keep water moving away from your roof and foundation."]
      ],
      faqs: [
        ["Do you offer free roof inspections?", "Yes. We'll look at your roof, explain what we find and give you an honest recommendation."],
        ["Do you repair storm damage?", "Yes. We inspect the damage, repair it and give you a detailed written estimate first."],
        ["How long does a roof replacement take?", "Most homes take a few days, depending on size and weather. We'll give you a timeline up front."]
      ]
    },

    pest: {
      label: "Pest Control", noun: "pest control company", accent: "#15803d", icon: "bug",
      headline: "Pest-free homes in {city}.",
      sub: "Safe, effective treatments for ants, roaches, termites, rodents and more, with plans that keep them gone.",
      chips: ["Family- and pet-friendly options", "Free inspections", "Service plans available"],
      services: [
        ["bug", "General Pest Control", "Ants, roaches, spiders and everyday invaders handled."],
        ["search", "Termite Inspections", "Protect your biggest investment from hidden damage."],
        ["shield", "Rodent Control", "Exclusion and removal to keep rodents out for good."],
        ["sun", "Mosquito & Outdoor", "Make your yard comfortable again."],
        ["calendar", "Quarterly Plans", "Year-round protection on a simple schedule."],
        ["alert", "Bed Bugs & Fleas", "Targeted treatments for stubborn indoor infestations."]
      ],
      faqs: [
        ["Are your treatments safe for kids and pets?", "We use products and methods designed for residential use and walk you through any precautions."],
        ["How soon can you come out?", "Often within a day or two. Call or request a quote and we'll get you on the schedule."],
        ["Do I need a service plan?", "Not always. We'll recommend a one-time treatment or a recurring plan based on what we find."]
      ]
    },

    tree: {
      label: "Tree Service", noun: "tree service", accent: "#4d7c0f", icon: "tree",
      headline: "Safe, careful tree service in {city}.",
      sub: "Tree removal, trimming and storm cleanup from a crew that protects your property.",
      chips: ["Free estimates", "Fast storm response", "Full cleanup included"],
      services: [
        ["tree", "Tree Removal", "Safe removal of hazardous, dead or unwanted trees."],
        ["scissors", "Trimming & Pruning", "Healthier trees and better clearance for your home."],
        ["alert", "Storm Cleanup", "Fallen limbs and trees cleared quickly and safely."],
        ["tool", "Stump Grinding", "Remove stumps and reclaim your yard."],
        ["leaf", "Land Clearing", "Lot and brush clearing for building or maintenance."],
        ["search", "Tree Health Check", "Know which trees are healthy and which are a risk."]
      ],
      faqs: [
        ["Do you clean up after the job?", "Yes. We haul away debris and leave your yard tidy."],
        ["Can you remove a tree near my house or power lines?", "We assess every job for safety first and explain the safest approach before we start."],
        ["How fast can you respond after a storm?", "We prioritize emergency calls. Contact us and we'll get to you as quickly as we can."]
      ]
    },

    electrical: {
      label: "Electrical", noun: "electrician", accent: "#4338ca", icon: "zap",
      headline: "Safe, dependable electrical work in {city}.",
      sub: "From a flickering light to a full panel upgrade, electricians who explain the work before they do it.",
      chips: ["Upfront pricing", "Same-day service", "Tidy, respectful work"],
      services: [
        ["zap", "Repairs & Troubleshooting", "Outlets, switches, breakers and lights that won't cooperate."],
        ["layout", "Panel Upgrades", "Modern panels sized for today's power needs."],
        ["sun", "Lighting & Fans", "Indoor, outdoor and landscape lighting installed right."],
        ["power", "EV Chargers & Generators", "Home charging and backup power installation."],
        ["shield", "Safety Inspections", "Peace of mind for older homes and new purchases."],
        ["tool", "Remodels & New Builds", "Wiring for additions, kitchens and more."]
      ],
      faqs: [
        ["Do you offer emergency electrical service?", "Yes. If you have sparks, a burning smell or a total outage, call right away."],
        ["Can you give me a price before you start?", "Yes. You'll get a clear quote up front, and we'll tell you if anything changes."],
        ["Do you install EV chargers?", "Yes. We can assess your panel and install a home charger safely."]
      ]
    },

    landscaping: {
      label: "Landscaping & Lawn Care", noun: "landscaper", accent: "#0f766e", icon: "leaf",
      headline: "Beautiful lawns and landscapes in {city}.",
      sub: "Weekly lawn care, landscape design and seasonal cleanups from reliable crews, with results you can see.",
      chips: ["Free estimates", "Reliable weekly service", "Satisfaction promise"],
      services: [
        ["leaf", "Lawn Care", "Mowing, edging and fertilization on a schedule you choose."],
        ["layers", "Landscape Design", "Beds, plantings and hardscapes designed for your space."],
        ["scissors", "Trimming & Pruning", "Shrubs and trees kept healthy and sharp."],
        ["droplet", "Irrigation", "Sprinkler installation and repair that saves water."],
        ["sun", "Seasonal Cleanups", "Leaf removal, mulching and spring refreshes."],
        ["truck", "Sod & Hauling", "Fresh sod installation and debris removal."]
      ],
      faqs: [
        ["Do you offer weekly lawn service?", "Yes. Choose weekly or every-other-week visits and we'll keep to the schedule."],
        ["Can you design a landscape from scratch?", "Absolutely. We'll talk through your goals and budget, then plan the project."],
        ["Do you do one-time cleanups?", "Yes. We take one-time projects as well as ongoing service."]
      ]
    },

    cleaning: {
      label: "Cleaning Services", noun: "cleaning company", accent: "#7c3aed", icon: "sparkles",
      headline: "A spotless space in {city}, without lifting a finger.",
      sub: "Reliable recurring and deep cleaning for homes and offices, so you can get your time back.",
      chips: ["Flexible scheduling", "Supplies included", "Friendly, careful team"],
      services: [
        ["sparkles", "Recurring Cleaning", "Weekly, bi-weekly or monthly visits on your schedule."],
        ["home", "Deep Cleaning", "Top-to-bottom cleaning for a fresh start."],
        ["truck", "Move-In / Move-Out", "Hand over the keys spotless."],
        ["layout", "Office & Commercial", "Keep your workplace clean and welcoming."],
        ["sun", "Windows & Add-Ons", "Windows, appliances, cabinets and more."],
        ["check", "Post-Construction", "Dust and debris gone after renovations."]
      ],
      faqs: [
        ["Do I need to be home during the cleaning?", "No. Many clients give us access and come home to a clean house."],
        ["Do you bring your own supplies?", "Yes. We bring supplies and equipment, or use yours if you prefer."],
        ["How do I get an exact price?", "Request a quote with your home size and needs, and we'll send a clear estimate."]
      ]
    },

    solar: {
      label: "Solar", noun: "solar installer", accent: "#b45309", icon: "sun",
      headline: "Cut your power bill with solar in {city}.",
      sub: "Custom solar design and installation with straightforward quotes and no pressure.",
      chips: ["Free solar estimate", "No-pressure consultations", "Support after install"],
      services: [
        ["sun", "Residential Solar", "Custom systems sized to your home and usage."],
        ["grid", "Panel Installation", "Clean, professional installation from start to finish."],
        ["zap", "Battery Backup", "Keep the lights on when the grid goes down."],
        ["search", "Free Savings Estimate", "See what solar could save you before you commit."],
        ["tool", "Maintenance & Repair", "Service for existing systems that aren't performing."],
        ["dollar", "Financing Options", "Straight answers on payment options."]
      ],
      faqs: [
        ["How much could I save?", "It depends on your usage, roof and rates. We'll run the numbers for you and keep the estimate honest."],
        ["How long does installation take?", "Most residential installs take a few days once permits are approved."],
        ["What if my system stops performing?", "Reach out and we'll troubleshoot and repair it."]
      ]
    },

    painting: {
      label: "Painting", noun: "painter", accent: "#be185d", icon: "paint",
      headline: "Fresh, flawless paint in {city}.",
      sub: "Interior and exterior painting with careful prep, clean lines and a finish that lasts.",
      chips: ["Free estimates", "Careful prep & cleanup", "Color consultation"],
      services: [
        ["paint", "Interior Painting", "Walls, ceilings and trim with crisp, clean lines."],
        ["home", "Exterior Painting", "Protect and refresh your home's curb appeal."],
        ["layout", "Cabinets & Trim", "Give kitchens and baths a new look for less."],
        ["tool", "Repairs & Prep", "Drywall, caulking and surface prep done right."],
        ["sparkles", "Color Consultation", "Help choosing colors you'll love for years."],
        ["layers", "Deck & Fence Staining", "Protect outdoor wood from sun and weather."]
      ],
      faqs: [
        ["Do you move furniture and protect floors?", "Yes. We protect your space and clean up when we're done."],
        ["How long will my project take?", "It depends on size and prep. We'll give you a clear timeline with your estimate."],
        ["Can you help me choose colors?", "Of course. We can recommend colors and finishes that suit your home."]
      ]
    },

    other: {
      label: "Other local business", noun: "local business", accent: "#2563eb", icon: "star",
      headline: "Quality service you can count on in {city}.",
      sub: "Friendly, professional help from a local team that treats your business like our own.",
      chips: ["Free quotes", "Fast response", "Locally owned"],
      services: [
        ["check", "Free Consultation", "Tell us what you need and we'll recommend the best approach."],
        ["clock", "Fast Scheduling", "Quick turnaround and appointments that fit your day."],
        ["tool", "Quality Workmanship", "Careful, professional work from start to finish."],
        ["dollar", "Fair, Upfront Pricing", "Clear quotes with no surprises."],
        ["shield", "Satisfaction Promise", "We stand behind our work."],
        ["users", "Friendly Local Team", "Real people who answer the phone."]
      ],
      faqs: [
        ["How do I get a quote?", "Use the form on this page or give us a call. We'll respond quickly with a clear price."],
        ["What areas do you serve?", "We serve {city} and nearby communities."],
        ["How soon can you start?", "Often within days. Reach out and we'll find a time that works."]
      ]
    }
  };

  /* Order shown in dropdowns ("other" last). */
  window.JMI_TRADE_ORDER = [
    "plumbing", "hvac", "roofing", "pest", "tree",
    "electrical", "landscaping", "cleaning", "solar", "painting", "other"
  ];
})();
