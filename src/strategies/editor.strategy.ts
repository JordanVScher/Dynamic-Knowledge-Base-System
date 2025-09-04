import type { IPermissionStrategy } from "./permission.strategy";

export class EditorStrategy implements IPermissionStrategy {
	canView() {
		return true;
	}
	canCreate() {
		return true;
	}
	canEdit() {
		return true;
	}
	canDelete() {
		return false;
	}
}
