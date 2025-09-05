import type { UserRole } from "./enum/user-role.enum";
import type { IUser } from "./IUser";

export class User implements IUser {
	public readonly id: string;
	public name: string;
	public email: string;
	public role: UserRole;
	public readonly createdAt: Date;

	constructor(params: {
		id: string;
		name: string;
		email: string;
		role: UserRole;
		createdAt?: Date;
	}) {
		this.id = params.id;
		this.name = params.name;
		this.email = params.email;
		this.role = params.role;
		this.createdAt = params.createdAt ?? new Date();
	}
}
