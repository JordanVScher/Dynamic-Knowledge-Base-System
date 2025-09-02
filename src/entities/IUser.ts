export type UserRole = "Admin" | "Editor" | "Viewer";

export interface IUser {
	id: string;
	name: string;
	email: string;
	role: UserRole;
	createdAt: Date;
}
