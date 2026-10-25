import { DefaultSession } from "next-auth";
import { UserRole } from "./index";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      shopId?: string;
      courierId?: string;
      branchIds?: string[];
      customRoleId?: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: UserRole;
    shopId?: string;
    courierId?: string;
    branchIds?: string[];
    customRoleId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    shopId?: string;
    courierId?: string;
    branchIds?: string[];
    customRoleId?: string;
  }
}
