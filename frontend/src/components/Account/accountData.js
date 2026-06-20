// data file for the Account feature.
// Replace MOCK_USER + MOCK_ADDRESSES with real API data once backend is ready.

export const MOCK_USER = {
  name: "Aarav Sharma",
  email: "aarav.sharma@example.com",
  phone: "+91 98765 43210",
  joined: "March 2025",
};

export const MOCK_ADDRESSES = [
  {
    id: "addr-1",
    label: "Home",
    name: "Aarav Sharma",
    line1: "14 Lake View Apartments",
    line2: "Park Street",
    city: "Kolkata",
    state: "West Bengal",
    pin: "700016",
    phone: "+91 98765 43210",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Office",
    name: "Aarav Sharma",
    line1: "3rd Floor, Tech Park",
    line2: "Sector 5",
    city: "Bankura",
    state: "West Bengal",
    pin: "722101",
    phone: "+91 98765 43210",
    isDefault: false,
  },
];
