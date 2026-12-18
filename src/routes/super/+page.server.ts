import { fail, redirect } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';
import {
	SUPER_SESSION_COOKIE,
	SUPER_SESSION_MAX_AGE,
	decodeSuperSession,
	encodeSuperSession,
	type SuperSession
} from '$lib/server/superSession';
import type { Actions, PageServerLoad } from './$types';

interface LoginResponse {
	_id?: string;
	username?: string;
	fullname?: string;
	email?: string;
	avatar?: string;
	status?: number;
	message?: string;
}

export const load: PageServerLoad = async ({ cookies }) => {
	const token = cookies.get(SUPER_SESSION_COOKIE);
	const session = token ? decodeSuperSession(token) : null;

	if (session) {
		throw redirect(303, '/super/dashboard');
	}

	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const formData = await request.formData();
		const email = formData.get('email')?.toString().trim() ?? '';
		const password = formData.get('password')?.toString() ?? '';

		if (!email || !password) {
			return fail(400, { email, error: 'Email and password are required.' });
		}

		const backendHost = env.PRIVATE_MCDG_BE_HOST;
		const seal = env.PRIVATE_MCDG_SEAL;

		if (!backendHost || !seal) {
			console.error('Super login configuration is incomplete');
			return fail(500, { email, error: 'Login configuration is incomplete.' });
		}

		let data: LoginResponse | string;
		try {
			const response = await axios.post<LoginResponse | string>(
				`${backendHost.replace(/\/$/, '')}/api/login`,
				{ email, password },
				{
					headers: {
						Seal: seal,
						'Content-Type': 'application/json'
					},
					timeout: 30000,
					// The backend returns HTTP 444 even when the body reports success.
					validateStatus: () => true
				}
			);

			data = response.data;
		} catch (err) {
			console.error('Super login request failed:', err);
			return fail(502, {
				email,
				error: 'Unable to connect to the login server. Please try again.'
			});
		}

		const login = typeof data === 'string' ? null : data;

		if (!login?._id || login.status !== 201) {
			return fail(401, {
				email,
				error:
					(typeof data === 'string' ? data : data?.message) ||
					'Login failed. Please check your email and password.'
			});
		}

		const session: SuperSession = {
			id: login._id,
			username: login.username,
			fullname: login.fullname,
			email: login.email,
			avatar: login.avatar
		};

		cookies.set(SUPER_SESSION_COOKIE, encodeSuperSession(session), {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: process.env.NODE_ENV === 'production',
			maxAge: SUPER_SESSION_MAX_AGE
		});

		throw redirect(303, '/super/dashboard');
	}
};
