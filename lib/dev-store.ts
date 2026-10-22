// In-memory store for local development fallback if MongoDB Atlas is not reachable
export const devOtpStore = new Map<string, { code: string; hash: string; expiresAt: Date }>();

export interface DevDoc {
  id: string;
  documentType: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface DevApp {
  id: string;
  attemptNumber: number;
  status: string;
  rejectionReason?: string;
  rejectedAt?: string;
  submittedAt: string;
  documents: DevDoc[];
}

export interface DevShop {
  id: string;
  name: string;
  slug: string;
  description?: string;
  status: string;
  plan: string;
  ownerId: string;
  phone: string;
  email: string;
  tradeLicense?: string;
  rejectionReason?: string;
  rejectedAt?: string;
  attemptCount: number;
  createdAt: string;
  applications: DevApp[];
}

export const devShopsStore: DevShop[] = [
  {
    id: "shop_dev_1",
    name: "Bakaara Fresh Supermarket",
    slug: "bakaara-fresh-supermarket",
    description: "Leading fresh produce & grocery retailer in Bakaara Market Mogadishu",
    status: "Pending",
    plan: "Standard",
    ownerId: "user_dev_1",
    phone: "+252 61 511 2233",
    email: "vendor.somalia@example.com",
    tradeLicense: "TL-SOM-2026-8849",
    attemptCount: 1,
    createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
    applications: [
      {
        id: "app_dev_1",
        attemptNumber: 1,
        status: "Pending",
        submittedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
        documents: [
          {
            id: "doc_1",
            documentType: "TradeLicense",
            fileUrl: "/uploads/kyc/sample-license.pdf",
            fileName: "Bakaara_Trade_License_2026.pdf",
            fileSize: 1048576,
            mimeType: "application/pdf",
          },
          {
            id: "doc_2",
            documentType: "NationalId",
            fileUrl: "/uploads/kyc/sample-id.jpg",
            fileName: "National_Passport_Scan.jpg",
            fileSize: 524288,
            mimeType: "image/jpeg",
          },
        ],
      },
    ],
  },
  {
    id: "shop_dev_2",
    name: "Dalsan Organic Groceries",
    slug: "dalsan-organic-groceries",
    description: "Certified organic fruits, vegetables, and Somali farm dairy",
    status: "Approved",
    plan: "Premium",
    ownerId: "user_dev_2",
    phone: "+252 61 599 8877",
    email: "dalsan.groceries@example.com",
    tradeLicense: "TL-MOG-9921",
    attemptCount: 1,
    createdAt: new Date(Date.now() - 86400 * 1000 * 3).toISOString(),
    applications: [
      {
        id: "app_dev_2",
        attemptNumber: 1,
        status: "Approved",
        submittedAt: new Date(Date.now() - 86400 * 1000 * 3).toISOString(),
        documents: [],
      },
    ],
  },
];
