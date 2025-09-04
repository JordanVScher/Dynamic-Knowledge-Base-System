import type { UserRole } from "./enum/UserRole";

export interface IUser {
	id: string;
	name: string;
	email: string;
	role: UserRole;
	createdAt: Date;
}
