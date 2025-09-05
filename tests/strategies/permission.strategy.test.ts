import { UserRole } from "../../src/entities/enum/user-role.enum";
import { PermissionContext } from "../../src/strategies/permission-context";

describe("PermissionContext", () => {
	const baseUser = (role: UserRole) => ({
		id: "user-123",
		name: "Test User",
		email: "test@example.com",
		role,
		createdAt: new Date(),
	});

	it("should allow Viewer to view but not create/edit/delete", () => {
		const viewer = baseUser(UserRole.VIEWER);
		const permission = new PermissionContext(viewer);

		expect(permission.canView()).toBe(true);
		expect(permission.canCreate()).toBe(false);
		expect(permission.canEdit()).toBe(false);
		expect(permission.canDelete()).toBe(false);
	});

	it("should allow Editor to view, create, and edit but not delete", () => {
		const editor = baseUser(UserRole.EDITOR);
		const permission = new PermissionContext(editor);

		expect(permission.canView()).toBe(true);
		expect(permission.canCreate()).toBe(true);
		expect(permission.canEdit()).toBe(true);
		expect(permission.canDelete()).toBe(false);
	});

	it("should allow Admin to perform all actions", () => {
		const admin = baseUser(UserRole.ADMIN);
		const permission = new PermissionContext(admin);

		expect(permission.canView()).toBe(true);
		expect(permission.canCreate()).toBe(true);
		expect(permission.canEdit()).toBe(true);
		expect(permission.canDelete()).toBe(true);
	});
});
