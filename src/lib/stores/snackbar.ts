import { writable } from 'svelte/store';

export interface SnackbarMessage {
	id: string;
	message: string;
	type: 'success' | 'error' | 'info' | 'warning';
	duration?: number;
}

function createSnackbarStore() {
	const { subscribe, set, update } = writable<SnackbarMessage[]>([]);

	function show(message: string, type: SnackbarMessage['type'] = 'success', duration = 3000) {
		const id = Date.now().toString();
		const snackbar: SnackbarMessage = { id, message, type, duration };

		update((messages) => [...messages, snackbar]);

		// Auto remove after duration
		if (duration > 0) {
			setTimeout(() => {
				remove(id);
			}, duration);
		}

		return id;
	}

	function remove(id: string) {
		update((messages) => messages.filter((msg) => msg.id !== id));
	}

	function success(message: string, duration?: number) {
		return show(message, 'success', duration);
	}

	function error(message: string, duration?: number) {
		return show(message, 'error', duration);
	}

	function info(message: string, duration?: number) {
		return show(message, 'info', duration);
	}

	function warning(message: string, duration?: number) {
		return show(message, 'warning', duration);
	}

	function clear() {
		set([]);
	}

	return {
		subscribe,
		show,
		remove,
		success,
		error,
		info,
		warning,
		clear
	};
}

export const snackbar = createSnackbarStore();
