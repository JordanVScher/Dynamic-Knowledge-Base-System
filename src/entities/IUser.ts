import type { UserRole } from "./enum/user-role.enum";

export interface IUser {
	id: string;
	name: string;
	email: string;
	role: UserRole;
	createdAt: Date;
}
