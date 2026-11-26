export interface ContactLocation {
  id: string;
  name: string;
  tag: string;
  lat: number;
  lng: number;
  address: string;
  phone: string;
  email: string;
}

export const CONTACT_LOCATIONS: ContactLocation[] = [
  {
    id: "office",
    name: "Anzaloti Headquarters & Customer Care",
    tag: "Office",
    lat: 2.0371,
    lng: 45.3182,
    address: "KM4 Junction, Maka Al-Mukarama Rd, Suite 402, Wadajir, Mogadishu, Somalia",
    phone: "+252 61 500 0000",
    email: "contact@anzaloti.com",
  },
  {
    id: "studio",
    name: "Merchant Studio & Vendor Hub",
    tag: "Studio",
    lat: 9.5624,
    lng: 44.077,
    address: "Independence Avenue, 26 June District, Suite 210, Hargeisa, Somaliland",
    phone: "+252 63 400 0000",
    email: "vendors@anzaloti.com",
  },
  {
    id: "shop",
    name: "Anzaloti Shop & Logistics Depot",
    tag: "Shop",
    lat: 2.0489,
    lng: 45.3282,
    address: "Bakaara Central Market, Logistics Depot 12, Hawl-Wadag, Mogadishu, Somalia",
    phone: "+252 61 800 0000",
    email: "logistics@anzaloti.com",
  },
];
