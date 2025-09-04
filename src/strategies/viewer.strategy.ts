import type { IPermissionStrategy } from "./permission.strategy";

export class ViewerStrategy implements IPermissionStrategy {
	canView() {
		return true;
	}
	canCreate() {
		return false;
	}
	canEdit() {
		return false;
	}
	canDelete() {
		return false;
	}
}
